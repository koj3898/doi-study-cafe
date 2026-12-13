-- T60 올림피아드 4층: 영재 심화 트랙에 4층 추가
-- 1) node_progress.gifted_tier 허용 범위 0~3 → 0~4
alter table public.node_progress drop constraint if exists node_progress_gifted_tier_check;
alter table public.node_progress
  add constraint node_progress_gifted_tier_check check (gifted_tier between 0 and 4);

-- 2) attempts.stage 에 'gifted4' 추가 (단원 도전 'challenge' 유지)
alter table public.attempts drop constraint if exists attempts_stage_check;
alter table public.attempts
  add constraint attempts_stage_check
  check (stage in ('concept', 'principle', 'reallife', 'apply', 'deepen', 'gifted1', 'gifted2', 'gifted3', 'gifted4', 'challenge'));

-- 권한·RLS: 새 표·열 없음. 기존 정책(아이 본인 기록만 쓰기, 'challenge' 쓰기 금지)을 그대로 따른다.
