-- T12 친구와 주간 도전 (노력 겨루기)
-- 원칙: 친구는 보호자끼리 맺는다. 친구에게 보이는 것은 별명과 "이번 주 노력" 지표뿐이다.
-- 친구의 attempts·node_progress 를 직접 읽는 권한은 주지 않는다. 모든 계산은 아래 서버 함수가 한다.

-- 1) 보호자가 끌 수 있는 스위치 ----------------------------------------------
alter table public.profiles add column challenge_enabled boolean not null default true;

-- 2) 친구 초대 코드 (8자리, 48시간, 한 번만) ---------------------------------
create table public.friend_invites (
  code text primary key check (code ~ '^[A-Z2-9]{8}$'),
  guardian_id uuid not null references public.profiles (id) on delete cascade,
  child_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '48 hours',
  used_at timestamptz,
  used_by_child uuid references public.profiles (id) on delete set null
);
create index friend_invites_guardian_idx on public.friend_invites (guardian_id, created_at);

-- 3) 친구 관계 (한 쌍에 한 줄: child_a < child_b) -----------------------------
create table public.friendships (
  child_a uuid not null references public.profiles (id) on delete cascade,
  child_b uuid not null references public.profiles (id) on delete cascade,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (child_a, child_b),
  check (child_a < child_b)
);
create index friendships_b_idx on public.friendships (child_b);

alter table public.friend_invites enable row level security;
alter table public.friendships enable row level security;
revoke all on public.friend_invites, public.friendships from anon, authenticated;

-- 읽기만: 초대 코드는 만든 보호자, 친구 관계는 양쪽 아이와 그 보호자. 쓰기는 아래 함수만 한다.
grant select on public.friend_invites, public.friendships to authenticated;
create policy friend_invites_select on public.friend_invites for select to authenticated
  using (guardian_id = (select auth.uid()));
create policy friendships_select on public.friendships for select to authenticated
  using (
    child_a = (select auth.uid()) or child_b = (select auth.uid())
    or public.is_guardian_of(child_a) or public.is_guardian_of(child_b)
  );

-- 서버 전용 클라이언트 권한 (2026-12-12 교훈: 새 표는 service_role 권한을 따로 준다)
grant select, insert, update, delete on public.friend_invites, public.friendships to service_role;

-- 4) 함수들 -------------------------------------------------------------------

-- 친구 목록에 쓰는 아이 id 들 (아이 한 명 기준)
create function public.friends_of(p_child uuid)
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select case when f.child_a = p_child then f.child_b else f.child_a end
  from public.friendships f
  where f.child_a = p_child or f.child_b = p_child;
$$;
revoke all on function public.friends_of(uuid) from public;

-- 보호자: 아이 한 명의 초대 코드 만들기. 코드는 서버가 안전한 난수로 만든다.
create function public.create_friend_invite(p_child uuid, p_code text)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_expires timestamptz;
begin
  if not public.is_guardian_of(p_child) then
    raise exception 'not_guardian';
  end if;
  if (select count(*) from public.friend_invites i
      where i.guardian_id = (select auth.uid()) and i.used_at is null and i.expires_at > now()) >= 5 then
    raise exception 'too_many_invites';
  end if;
  insert into public.friend_invites (code, guardian_id, child_id)
  values (p_code, (select auth.uid()), p_child)
  returning expires_at into v_expires;
  return v_expires;
end;
$$;
revoke all on function public.create_friend_invite(uuid, text) from public;
grant execute on function public.create_friend_invite(uuid, text) to authenticated;

-- 보호자: 받은 코드로 내 아이와 친구 맺기. 결과는 상태 문자열로 돌려준다.
create function public.redeem_friend_invite(p_code text, p_child uuid)
returns table (status text, friend_nickname text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_inv public.friend_invites%rowtype;
  v_a uuid;
  v_b uuid;
begin
  if not public.is_guardian_of(p_child) then
    return query select 'not_guardian'::text, null::text; return;
  end if;
  select * into v_inv from public.friend_invites i where i.code = upper(trim(p_code)) for update;
  if not found then
    return query select 'invalid'::text, null::text; return;
  end if;
  if v_inv.used_at is not null then
    return query select 'used'::text, null::text; return;
  end if;
  if v_inv.expires_at <= now() then
    return query select 'expired'::text, null::text; return;
  end if;
  if v_inv.guardian_id = (select auth.uid()) or v_inv.child_id = p_child then
    return query select 'own'::text, null::text; return;
  end if;
  v_a := least(v_inv.child_id, p_child);
  v_b := greatest(v_inv.child_id, p_child);
  if exists (select 1 from public.friendships f where f.child_a = v_a and f.child_b = v_b) then
    return query select 'already'::text, null::text; return;
  end if;
  if (select count(*) from public.friends_of(p_child)) >= 10
     or (select count(*) from public.friends_of(v_inv.child_id)) >= 10 then
    return query select 'full'::text, null::text; return;
  end if;
  insert into public.friendships (child_a, child_b, created_by) values (v_a, v_b, (select auth.uid()));
  update public.friend_invites set used_at = now(), used_by_child = p_child where code = v_inv.code;
  return query select 'ok'::text, p.nickname from public.profiles p where p.id = v_inv.child_id;
end;
$$;
revoke all on function public.redeem_friend_invite(text, uuid) from public;
grant execute on function public.redeem_friend_invite(text, uuid) to authenticated;

-- 보호자(또는 아이 본인): 친구 목록 (별명만)
create function public.friend_list(p_child uuid)
returns table (friend_id uuid, nickname text, since timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.nickname, f.created_at
  from public.friendships f
  join public.profiles p on p.id = case when f.child_a = p_child then f.child_b else f.child_a end
  where (f.child_a = p_child or f.child_b = p_child)
    and (p_child = (select auth.uid()) or public.is_guardian_of(p_child))
  order by p.nickname;
$$;
revoke all on function public.friend_list(uuid) from public;
grant execute on function public.friend_list(uuid) to authenticated;

-- 보호자: 친구 끊기 (어느 쪽 보호자든 가능). 학습 기록은 그대로 둔다.
create function public.remove_friend(p_child uuid, p_friend uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_guardian_of(p_child) then
    return false;
  end if;
  delete from public.friendships f
  where f.child_a = least(p_child, p_friend) and f.child_b = greatest(p_child, p_friend);
  return found;
end;
$$;
revoke all on function public.remove_friend(uuid, uuid) from public;
grant execute on function public.remove_friend(uuid, uuid) to authenticated;

-- 보호자: 주간 도전 켜기/끄기
create function public.set_challenge_enabled(p_child uuid, p_on boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_guardian_of(p_child) then
    return false;
  end if;
  update public.profiles set challenge_enabled = p_on where id = p_child;
  return true;
end;
$$;
revoke all on function public.set_challenge_enabled(uuid, boolean) from public;
grant execute on function public.set_challenge_enabled(uuid, boolean) to authenticated;

-- 아이: 주간 도전에 함께하는 친구 수 (내가 껐거나 친구가 껐으면 세지 않음)
create function public.my_challenge_friend_count()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when not coalesce((select p.challenge_enabled from public.profiles p
                       where p.id = (select auth.uid()) and p.role = 'child'), false) then 0
    else (select count(*)::integer from public.friends_of((select auth.uid())) fid
          join public.profiles p on p.id = fid
          where p.challenge_enabled)
  end;
$$;
revoke all on function public.my_challenge_friend_count() from public;
grant execute on function public.my_challenge_friend_count() to authenticated;

-- 한국 시간 기준 이번 주 월요일
create function public.current_week_start()
returns date
language sql
stable
set search_path = ''
as $$
  select date_trunc('week', now() at time zone 'Asia/Seoul')::date;
$$;
grant execute on function public.current_week_start() to authenticated, service_role;

-- 아이: 이번 주(월~일, 한국 시간)의 친구별 노력 지표. 나와 주간 도전을 켠 친구만.
-- 이번 주가 아닌 날짜를 넣으면 빈 결과다 (지난 기록은 개인별로 보여 주지 않는다).
-- 레벨·포인트·정답률·숙달도·학습 시간 길이는 돌려주지 않는다.
create function public.weekly_team(p_week_start date)
returns table (
  child_id uuid,
  nickname text,
  is_me boolean,
  study_days integer[],
  nodes_done integer,
  retries integer,
  gifted_tries integer
)
language sql
stable
security definer
set search_path = ''
as $$
  with me as (
    select p.id from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'child' and p.challenge_enabled
      and p_week_start = public.current_week_start()
  ),
  team as (
    select id from me
    union
    select fid from me
    cross join lateral public.friends_of(me.id) fid
    join public.profiles p on p.id = fid
    where p.challenge_enabled
  ),
  wk as (
    select a.child_id, a.node_id, a.stage, a.problem_id, a.confidence,
           (a.created_at at time zone 'Asia/Seoul')::date as d
    from public.attempts a
    where a.child_id in (select id from team)
      and a.result <> 'invalid'
      and a.created_at >= (p_week_start::timestamp at time zone 'Asia/Seoul')
      and a.created_at < ((p_week_start + 7)::timestamp at time zone 'Asia/Seoul')
  )
  select
    t.id,
    p.nickname,
    t.id = (select auth.uid()),
    coalesce((select array_agg(distinct (w.d - p_week_start)) from wk w where w.child_id = t.id), '{}'::integer[]),
    (select count(distinct (w.node_id, w.d))::integer from wk w where w.child_id = t.id and w.confidence is not null),
    (select count(*)::integer from public.point_events e
      where e.child_id = t.id and e.kind = 'effort' and e.day >= p_week_start and e.day < p_week_start + 7),
    (select count(distinct (w.node_id, w.stage))::integer from wk w where w.child_id = t.id and w.stage like 'gifted%')
  from team t
  join public.profiles p on p.id = t.id
  order by p.nickname;
$$;
revoke all on function public.weekly_team(date) from public;
grant execute on function public.weekly_team(date) to authenticated;

-- 아이: 지난주 우리 팀 한 줄 요약 (인원·공부한 날 합계만, 개인별 값 없음).
-- 친구 구성은 지금 기준이다.
create function public.last_week_team_summary()
returns table (members integer, total_days integer)
language sql
stable
security definer
set search_path = ''
as $$
  with me as (
    select p.id from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'child' and p.challenge_enabled
  ),
  team as (
    select id from me
    union
    select fid from me
    cross join lateral public.friends_of(me.id) fid
    join public.profiles p on p.id = fid
    where p.challenge_enabled
  ),
  bounds as (select public.current_week_start() - 7 as s)
  select
    (select count(*)::integer from team),
    (select count(distinct (a.child_id, (a.created_at at time zone 'Asia/Seoul')::date))::integer
       from public.attempts a, bounds b
      where a.child_id in (select id from team)
        and a.result <> 'invalid'
        and a.created_at >= (b.s::timestamp at time zone 'Asia/Seoul')
        and a.created_at < ((b.s + 7)::timestamp at time zone 'Asia/Seoul'))
  where exists (select 1 from me);
$$;
revoke all on function public.last_week_team_summary() from public;
grant execute on function public.last_week_team_summary() to authenticated;

grant execute on function
  public.friends_of(uuid),
  public.create_friend_invite(uuid, text),
  public.redeem_friend_invite(text, uuid),
  public.friend_list(uuid),
  public.remove_friend(uuid, uuid),
  public.set_challenge_enabled(uuid, boolean),
  public.my_challenge_friend_count(),
  public.weekly_team(date),
  public.last_week_team_summary()
to service_role;
