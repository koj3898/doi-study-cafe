-- T12 §6 단원 도전 문제
-- 1) attempts.stage 에 'challenge' 추가 (node_id 자리에 단원 도전 id, 예: m.e5.ch.frac-simplify-common)
--    단원 도전 기록은 서버 액션이 채점한 뒤 서버 전용 클라이언트(service_role)로만 저장한다.
alter table public.attempts drop constraint if exists attempts_stage_check;
alter table public.attempts
  add constraint attempts_stage_check
  check (stage in ('concept', 'principle', 'reallife', 'apply', 'deepen', 'gifted1', 'gifted2', 'gifted3', 'challenge'));

-- 2) 아이 브라우저는 단원 도전 기록을 직접 쓸 수 없다 (80점짜리 채점 결과를 위조하지 못하게)
drop policy if exists attempts_insert_self on public.attempts;
create policy attempts_insert_self on public.attempts for insert to authenticated
  with check (child_id = (select auth.uid()) and stage <> 'challenge');

-- 3) 아이: 우리 팀(나 + 주간 도전을 켠 친구)의 단원 도전 합계.
--    누가 먼저·몇 번 만에 풀었는지는 돌려주지 않는다. 팀 인원, 팀이 함께 푼 문제 수,
--    문제를 하나 이상 푼 팀원 수(🤝 함께 정복 배지 판정용)만.
create function public.team_challenge(p_challenge text, p_problems text[])
returns table (members integer, solved integer, members_with_any integer)
language sql
stable
security definer
set search_path = ''
as $$
  with me as (
    select p.id, p.challenge_enabled from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'child'
  ),
  team as (
    select id from me
    union
    select fid from me
    cross join lateral public.friends_of(me.id) fid
    join public.profiles p on p.id = fid
    where me.challenge_enabled and p.challenge_enabled
  ),
  ok as (
    select distinct a.child_id, a.problem_id
    from public.attempts a
    where a.child_id in (select id from team)
      and a.stage = 'challenge'
      and a.node_id = p_challenge
      and a.result = 'correct'
      and a.problem_id = any (p_problems)
  )
  select
    (select count(*)::integer from team),
    (select count(distinct problem_id)::integer from ok),
    (select count(distinct child_id)::integer from ok)
  where exists (select 1 from me);
$$;
revoke all on function public.team_challenge(text, text[]) from public;
grant execute on function public.team_challenge(text, text[]) to authenticated, service_role;
