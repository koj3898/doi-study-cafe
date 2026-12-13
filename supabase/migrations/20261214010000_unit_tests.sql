-- T64 단원 평가 (25문항 × 3회)
-- 채점·저장은 서버(service role)만 한다. 아이 본인과 연결된 보호자는 읽기만.

create table public.unit_test_results (
  id bigint generated always as identity primary key,
  child_id uuid not null references public.profiles (id) on delete cascade,
  test_id text not null,
  round smallint not null check (round between 1 and 3),
  score smallint not null check (score between 0 and 100),
  correct smallint not null check (correct between 0 and 25),
  -- 문제별 결과 [{ "id": "r1-01", "level": "basic", "correct": true, "response": {...} }]
  items jsonb not null default '[]',
  created_at timestamptz not null default now()
);
create index unit_test_results_child_idx on public.unit_test_results (child_id, test_id, round);

alter table public.unit_test_results enable row level security;
revoke all on public.unit_test_results from anon, authenticated;
grant select on public.unit_test_results to authenticated;
create policy unit_test_results_select on public.unit_test_results for select to authenticated
  using (child_id = (select auth.uid()) or public.is_guardian_of(child_id));
