-- T11 영재 심화 트랙: 층 진도와 트랙 문제 기록
-- 1) 노드별로 통과한 가장 높은 층 (0 = 아직 없음, 1~3)
alter table public.node_progress
  add column if not exists gifted_tier smallint not null default 0 check (gifted_tier between 0 and 3);

-- 2) attempts.stage 에 트랙 층 값 추가
alter table public.attempts drop constraint if exists attempts_stage_check;
alter table public.attempts
  add constraint attempts_stage_check
  check (stage in ('concept', 'principle', 'reallife', 'apply', 'deepen', 'gifted1', 'gifted2', 'gifted3'));

-- 권한: 새 표는 없음. 열 추가는 기존 표 권한(authenticated update, service_role 전체)을 그대로 따른다.
