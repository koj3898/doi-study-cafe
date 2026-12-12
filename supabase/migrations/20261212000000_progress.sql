-- T05 숙달도·진도 저장 (v0.1)
-- 원칙: 아이의 실명·학교·사진은 저장하지 않는다. 별명만 저장한다.

-- 1) 사용자 프로필 ---------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 20),
  role text not null check (role in ('child', 'parent')),
  -- 아이 계정을 만든 보호자. 보호자 계정은 null
  guardian_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  check (role = 'child' or guardian_id is null)
);
create index profiles_guardian_idx on public.profiles (guardian_id);

-- 2) 문제 풀이 기록 ---------------------------------------------------------
create table public.attempts (
  id bigint generated always as identity primary key,
  child_id uuid not null references public.profiles (id) on delete cascade,
  node_id text not null,
  stage text not null check (stage in ('concept', 'principle', 'reallife', 'apply', 'deepen')),
  problem_id text not null,
  response jsonb not null,
  result text not null check (result in ('correct', 'wrong', 'invalid', 'self')),
  hint_level smallint not null default 0 check (hint_level between 0 and 5),
  duration_ms integer not null default 0 check (duration_ms >= 0),
  confidence smallint check (confidence between 1 and 5),
  created_at timestamptz not null default now()
);
create index attempts_child_node_idx on public.attempts (child_id, node_id, created_at);

-- 3) 노드별 진도 ------------------------------------------------------------
create table public.node_progress (
  child_id uuid not null references public.profiles (id) on delete cascade,
  node_id text not null,
  mastery smallint not null default 0 check (mastery between 0 and 100),
  status text not null default 'locked' check (status in ('locked', 'learning', 'mastered', 'review')),
  current_stage text not null default 'concept' check (current_stage in ('concept', 'principle', 'reallife', 'apply', 'deepen')),
  consecutive_passes smallint not null default 0 check (consecutive_passes >= 0),
  last_studied_at timestamptz,
  next_review_at timestamptz,
  -- 다음 복습이 1·3·7·21일 중 몇 번째 간격인지 (0부터)
  review_step smallint not null default 0 check (review_step between 0 and 3),
  -- 심화 단계를 한 번이라도 통과했는지 (오늘의 "도전" 추천에 사용)
  deepen_done boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (child_id, node_id)
);
create index node_progress_review_idx on public.node_progress (child_id, next_review_at);

-- 4) 행 수준 보안 (Row Level Security) --------------------------------------
-- 아이: 자기 행만. 보호자: 연결된 아이 행 읽기만.
create function public.is_guardian_of(child uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = child and p.guardian_id = (select auth.uid())
  );
$$;
revoke all on function public.is_guardian_of(uuid) from public;
grant execute on function public.is_guardian_of(uuid) to authenticated;

alter table public.profiles enable row level security;
alter table public.attempts enable row level security;
alter table public.node_progress enable row level security;

-- 로그인하지 않은 사용자는 아무것도 못 한다
revoke all on public.profiles, public.attempts, public.node_progress from anon;
revoke all on public.profiles, public.attempts, public.node_progress from authenticated;

-- profiles: 자기 프로필과 (보호자라면) 연결된 아이 프로필 읽기. 별명만 직접 바꿀 수 있다.
-- 아이 계정 생성·연결은 서버(service role)가 한다.
grant select on public.profiles to authenticated;
grant update (nickname) on public.profiles to authenticated;
create policy profiles_select on public.profiles for select to authenticated
  using (id = (select auth.uid()) or guardian_id = (select auth.uid()));
create policy profiles_update_self on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- attempts: 아이는 자기 기록 쓰기·읽기, 보호자는 읽기. 수정·삭제는 없다.
grant select, insert on public.attempts to authenticated;
create policy attempts_select on public.attempts for select to authenticated
  using (child_id = (select auth.uid()) or public.is_guardian_of(child_id));
create policy attempts_insert_self on public.attempts for insert to authenticated
  with check (child_id = (select auth.uid()));

-- node_progress: 아이는 자기 진도 쓰기·읽기, 보호자는 읽기.
grant select, insert, update on public.node_progress to authenticated;
create policy node_progress_select on public.node_progress for select to authenticated
  using (child_id = (select auth.uid()) or public.is_guardian_of(child_id));
create policy node_progress_insert_self on public.node_progress for insert to authenticated
  with check (child_id = (select auth.uid()));
create policy node_progress_update_self on public.node_progress for update to authenticated
  using (child_id = (select auth.uid())) with check (child_id = (select auth.uid()));

-- 노드를 마친 뒤 고른 자신감(1~5)만 자기 기록에 덧붙일 수 있다. 다른 열은 고칠 수 없다.
grant update (confidence) on public.attempts to authenticated;
create policy attempts_update_confidence on public.attempts for update to authenticated
  using (child_id = (select auth.uid())) with check (child_id = (select auth.uid()));
