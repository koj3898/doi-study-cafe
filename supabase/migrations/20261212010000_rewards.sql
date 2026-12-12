-- T09 레벨·포인트·보상
-- 포인트와 배지는 서버(service role)만 쓴다. 아이 브라우저는 읽기만 한다.

create table public.point_events (
  id bigint generated always as identity primary key,
  child_id uuid not null references public.profiles (id) on delete cascade,
  key text not null,
  kind text not null,
  points integer not null check (points > 0),
  day date not null,
  node_id text,
  created_at timestamptz not null default now(),
  unique (child_id, key)
);
create index point_events_child_day_idx on public.point_events (child_id, day);

create table public.badges_earned (
  child_id uuid not null references public.profiles (id) on delete cascade,
  badge_id text not null,
  earned_at timestamptz not null default now(),
  primary key (child_id, badge_id)
);

create table public.rewards (
  id uuid primary key default gen_random_uuid(),
  guardian_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 40),
  emoji text not null default '🎁' check (char_length(emoji) between 1 and 8),
  cost integer not null check (cost between 1 and 100000),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.reward_requests (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.profiles (id) on delete cascade,
  reward_id uuid not null references public.rewards (id) on delete cascade,
  cost integer not null check (cost > 0),
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
create index reward_requests_child_idx on public.reward_requests (child_id, status);

-- 로그인한 아이의 보호자 id
create function public.my_guardian()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select p.guardian_id from public.profiles p where p.id = (select auth.uid());
$$;
revoke all on function public.my_guardian() from public;
grant execute on function public.my_guardian() to authenticated;

create function public.is_parent()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'parent');
$$;
revoke all on function public.is_parent() from public;
grant execute on function public.is_parent() to authenticated;

alter table public.point_events enable row level security;
alter table public.badges_earned enable row level security;
alter table public.rewards enable row level security;
alter table public.reward_requests enable row level security;

revoke all on public.point_events, public.badges_earned, public.rewards, public.reward_requests from anon, authenticated;

-- 포인트·배지: 읽기만 (아이 본인, 연결된 보호자)
grant select on public.point_events, public.badges_earned to authenticated;
create policy point_events_select on public.point_events for select to authenticated
  using (child_id = (select auth.uid()) or public.is_guardian_of(child_id));
create policy badges_select on public.badges_earned for select to authenticated
  using (child_id = (select auth.uid()) or public.is_guardian_of(child_id));

-- 보상 목록: 보호자가 만들고 고침, 연결된 아이는 켜진 보상만 읽기
grant select, insert, update on public.rewards to authenticated;
create policy rewards_select on public.rewards for select to authenticated
  using (guardian_id = (select auth.uid()) or (active and guardian_id = public.my_guardian()));
create policy rewards_insert on public.rewards for insert to authenticated
  with check (guardian_id = (select auth.uid()) and public.is_parent());
create policy rewards_update on public.rewards for update to authenticated
  using (guardian_id = (select auth.uid())) with check (guardian_id = (select auth.uid()));

-- 보상 신청: 읽기만 (쓰기는 잔액 확인을 하는 서버가 한다)
grant select on public.reward_requests to authenticated;
create policy reward_requests_select on public.reward_requests for select to authenticated
  using (child_id = (select auth.uid()) or public.is_guardian_of(child_id));
