import { stagesOf, type ConceptNode } from "@/lib/content/types";
import type { NodeProgress } from "@/lib/engine/mastery";

/**
 * 열린 개념을 실제로 풀어 본 적이 있는지 (T257).
 * 선수 노드가 익힘이 되면 개념이 "배우는 중"(learning)으로 열리지만, 아직 한 문제도 풀지 않았으면
 * 화면에는 "시작 전"으로 보인다. 저장되는 상태(status)는 바꾸지 않는다.
 * 문제를 한 번이라도 채점했거나(lastStudiedAt), 숙달도·단계·더 생각해 보기·영재 층에 흔적이 있으면 시작한 것으로 본다.
 */
export function hasStarted(p: NodeProgress | undefined, node: Pick<ConceptNode, "subject">): boolean {
  if (!p) return false;
  if (p.status !== "learning") return true;
  return (
    p.lastStudiedAt !== null ||
    p.mastery > 0 ||
    p.currentStage !== stagesOf(node)[0] ||
    p.deepenDone ||
    (p.giftedTier ?? 0) > 0
  );
}
