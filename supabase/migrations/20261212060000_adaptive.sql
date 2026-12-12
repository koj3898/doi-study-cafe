-- T13 수준 평가 · 피드백 · 자동 조정
-- 판정은 앱 코드(src/lib/assess)가 한다. DB는 결과와 이유만 저장한다.

-- 1) 보호자 설정 --------------------------------------------------------------
alter table public.profiles
  add column if not exists auto_adjust boolean not null default true,
  -- 보호자가 직접 지정한 학습 레벨. 예: {"all": "L3"}. 비어 있으면 자동 판정
  add column if not exists level_override jsonb not null default '{}'::jsonb;

-- 2) 하루·영역당 학습 레벨 한 줄 (추이 그래프용) ------------------------------
create table public.level_snapshots (
  child_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  domain text not null check (domain in ('all', 'number-operation', 'change-relation', 'geometry-measurement', 'data-probability')),
  level text not null check (level in ('unknown', 'L1', 'L2', 'L3', 'L4', 'L5')),
  metrics jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (child_id, day, domain)
);

-- 3) 자동 조정 기록 (무엇을, 왜). 보호자가 되돌릴 수 있다 --------------------
create table public.adjustments (
  id bigint generated always as identity primary key,
  child_id uuid not null references public.profiles (id) on delete cascade,
  node_id text,
  kind text not null check (char_length(kind) between 1 and 40),
  reason text not null check (char_length(reason) between 1 and 200),
  created_at timestamptz not null default now(),
  reverted_at timestamptz
);
create index adjustments_child_idx on public.adjustments (child_id, created_at);

-- 4) RLS: 아이 본인과 그 보호자만 읽기, 쓰기는 서버(service_role)만 -----------
alter table public.level_snapshots enable row level security;
alter table public.adjustments enable row level security;
revoke all on public.level_snapshots, public.adjustments from anon, authenticated;
grant select on public.level_snapshots, public.adjustments to authenticated;
create policy level_snapshots_select on public.level_snapshots for select to authenticated
  using (child_id = (select auth.uid()) or public.is_guardian_of(child_id));
create policy adjustments_select on public.adjustments for select to authenticated
  using (child_id = (select auth.uid()) or public.is_guardian_of(child_id));

grant select, insert, update, delete on public.level_snapshots, public.adjustments to service_role;
grant usage, select on sequence public.adjustments_id_seq to service_role;

-- 5) 보호자 전용 설정 함수 ----------------------------------------------------
create function public.set_auto_adjust(p_child uuid, p_on boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_guardian_of(p_child) then
    return false;
  end if;
  update public.profiles set auto_adjust = p_on where id = p_child;
  return true;
end;
$$;
revoke all on function public.set_auto_adjust(uuid, boolean) from public;
grant execute on function public.set_auto_adjust(uuid, boolean) to authenticated, service_role;

-- p_level 이 null 이면 지정을 지우고 자동 판정으로 돌아간다
create function public.set_level_override(p_child uuid, p_level text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_guardian_of(p_child) then
    return false;
  end if;
  if p_level is not null and p_level not in ('L1', 'L2', 'L3', 'L4', 'L5') then
    raise exception 'invalid_level';
  end if;
  update public.profiles
    set level_override = case when p_level is null then level_override - 'all'
                              else level_override || jsonb_build_object('all', p_level) end
    where id = p_child;
  return true;
end;
$$;
revoke all on function public.set_level_override(uuid, text) from public;
grant execute on function public.set_level_override(uuid, text) to authenticated, service_role;

-- 보호자가 자동 조정 하나를 되돌린다 (기록은 지우지 않고 되돌린 시각만 남긴다)
create function public.revert_adjustment(p_id bigint)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_child uuid;
begin
  select child_id into v_child from public.adjustments where id = p_id and reverted_at is null;
  if v_child is null or not public.is_guardian_of(v_child) then
    return false;
  end if;
  update public.adjustments set reverted_at = now() where id = p_id;
  return true;
end;
$$;
revoke all on function public.revert_adjustment(bigint) from public;
grant execute on function public.revert_adjustment(bigint) to authenticated, service_role;
