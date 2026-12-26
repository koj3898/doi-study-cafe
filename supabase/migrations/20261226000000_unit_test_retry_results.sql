-- T453: 단원평가 오답 재도전 결과만 저장. 원 평가 점수/회차/보상 기록은 변경하지 않는다.
create table public.unit_test_retry_results (
  id bigint generated always as identity primary key,
  child_id uuid not null references public.profiles (id) on delete cascade,
  test_id text not null,
  round smallint not null check (round between 1 and 3),
  problem_id text not null,
  correct boolean not null,
  created_at timestamptz not null default now()
);
create index unit_test_retry_results_child_idx on public.unit_test_retry_results (child_id, test_id, round, problem_id, created_at);
alter table public.unit_test_retry_results enable row level security;
revoke all on public.unit_test_retry_results from anon, authenticated;
grant select on public.unit_test_retry_results to authenticated;
create policy unit_test_retry_results_select on public.unit_test_retry_results for select to authenticated
  using (child_id = (select auth.uid()) or public.is_guardian_of(child_id));
grant select, insert on public.unit_test_retry_results to service_role;
grant usage, select on sequence public.unit_test_retry_results_id_seq to service_role;
