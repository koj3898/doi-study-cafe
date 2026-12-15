-- T113 과학 학습 준비: 과학 노드의 "창의 사고" 단계(creative)를 기록할 수 있게 한다
-- 수학 노드는 지금과 같다. 과학 노드만 추리(apply) 다음에 creative 단계를 거친다.

-- 1) attempts.stage 에 'creative' 추가 (영재 1~4층, 단원 도전 'challenge' 유지)
alter table public.attempts drop constraint if exists attempts_stage_check;
alter table public.attempts
  add constraint attempts_stage_check
  check (stage in ('concept', 'principle', 'reallife', 'apply', 'creative', 'deepen', 'gifted1', 'gifted2', 'gifted3', 'gifted4', 'challenge'));

-- 2) node_progress.current_stage 에 'creative' 추가
alter table public.node_progress drop constraint if exists node_progress_current_stage_check;
alter table public.node_progress
  add constraint node_progress_current_stage_check
  check (current_stage in ('concept', 'principle', 'reallife', 'apply', 'creative', 'deepen'));

-- 권한·RLS: 새 표·열 없음. 기존 정책을 그대로 따른다.
