-- T13-2 자동 조정
-- 1) 처음 익힘이 된 시각: 복습 유지율을 "익힌 뒤" 기록으로만 계산하려고 (예전 행은 null → 앱이 어림)
alter table public.node_progress add column if not exists mastered_at timestamptz;

-- 2) 조정을 되돌릴 때 필요한 값 (예: 레벨 변경 전 레벨)
alter table public.adjustments add column if not exists undo jsonb not null default '{}'::jsonb;

-- 3) 되돌리기에 실제 효과를 준다
--    test-out: 그 노드를 개념 단계부터 다시 (아직 실생활 단계에 머물러 있을 때만)
--    level: 바뀌기 전 레벨을 보호자 지정 레벨로 고정 (보호자 화면에서 "자동 판정"으로 다시 풀 수 있음)
create or replace function public.revert_adjustment(p_id bigint)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.adjustments%rowtype;
begin
  select * into v from public.adjustments where id = p_id and reverted_at is null;
  if v.id is null or not public.is_guardian_of(v.child_id) then
    return false;
  end if;
  if v.kind = 'test-out' and v.node_id is not null then
    update public.node_progress set current_stage = 'concept'
      where child_id = v.child_id and node_id = v.node_id and current_stage = 'reallife';
  elsif v.kind = 'level' and v.undo ->> 'level' in ('L1', 'L2', 'L3', 'L4', 'L5') then
    update public.profiles set level_override = level_override || jsonb_build_object('all', v.undo ->> 'level')
      where id = v.child_id;
  end if;
  update public.adjustments set reverted_at = now() where id = p_id;
  return true;
end;
$$;
revoke all on function public.revert_adjustment(bigint) from public;
grant execute on function public.revert_adjustment(bigint) to authenticated, service_role;
