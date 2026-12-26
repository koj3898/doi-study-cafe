import { ALL_STAGES, STAGE_ORDER, stagesOf, tierOfStage, type AttemptStage, type ConceptNode, type NodeKind, type Problem, type StageName, type Subject } from "@/lib/content/types";
import { GRADE_LABEL, sectionOf } from "@/lib/content/catalog";
import { findGiftedProblem, tierAccess } from "./gifted";
import { unlockPrerequisites, type NodeProgress } from "@/lib/engine/mastery";
import { hasStarted } from "./started";

/**
 * 단계 표시줄에서 누를 수 있는 단계 (T10 §1).
 * 저장된 진도의 현재 단계까지 + 이번 세션에서 연 단계까지. 심화는 응용을 한 번 통과했거나 익힌 노드일 때.
 * order 는 노드의 단계 순서 (T113, 기본 수학). session.stageIdx 도 이 순서의 번호다.
 */
export function reachableStages(
  progress: NodeProgress | undefined,
  session: { stageIdx: number; passed: StageName[] },
  order: readonly StageName[] = STAGE_ORDER,
): StageName[] {
  const idx = (s: StageName) => order.indexOf(s);
  const deepenAt = idx("deepen");
  const last = deepenAt > 0 ? deepenAt - 1 : order.length - 1;
  const saved = progress ? Math.max(0, idx(progress.currentStage)) : 0;
  const max = Math.max(saved, Math.min(session.stageIdx, last));
  const deepenOpen =
    (deepenAt >= 0 && session.stageIdx >= deepenAt) ||
    session.passed.includes("apply") ||
    (progress !== undefined && (progress.deepenDone || progress.consecutivePasses > 0 || progress.status === "mastered" || progress.status === "review"));
  return order.filter((s) => (s === "deepen" ? deepenOpen : idx(s) <= max));
}

/** 주소의 ?stage= 값을 안전하게 읽는다. 모르는 값이면 undefined. 노드에 없는 단계는 initSession 이 처음 단계로 돌린다 */
export function parseStage(raw: string | null | undefined): StageName | undefined {
  return ALL_STAGES.find((s) => s === raw);
}

/**
 * 주소에 ?stage= 가 없을 때 시작할 단계 (T254). 학습 중인 노드는 멈춘 단계부터 이어 한다.
 * 홈의 새 개념 카드·다른 개념 고르기·선수 개념 다시 보기처럼 단계를 붙이지 않은 링크로 들어와도 개념부터 다시 하지 않게 한다.
 * 익힌 노드(복습)와 처음 여는 노드는 처음(개념)부터. 앞 단계는 단계 표시줄에서 언제든 고를 수 있다.
 */
export function defaultStartStage(progress: NodeProgress | undefined): StageName | undefined {
  return progress?.status === "learning" && progress.currentStage !== "concept" ? progress.currentStage : undefined;
}

/**
 * 학습을 마친 화면에서 권할 영재 트랙 층 (T254). 없으면 null.
 * 응용을 이번에 통과했거나, 전에 통과했고 이번에 응용을 다시 풀지 않았으면 다음 층(통과한 층 + 1)을 권한다.
 * 3층부터는 개념 익힘·다른 개념 조건이 있어 여기서 권하지 않는다(홈 카드·나의 진도가 맡는다).
 */
export function giftedAfterNode(node: Pick<ConceptNode, "gifted">, progress: NodeProgress | undefined, session: { passed: StageName[]; triedApply: boolean }): 1 | 2 | null {
  const tiers = node.gifted?.tiers.length ?? 0;
  const before = progress !== undefined && (progress.consecutivePasses >= 1 || progress.status === "mastered" || progress.status === "review" || (progress.giftedTier ?? 0) >= 1);
  const applyOk = session.passed.includes("apply") || (!session.triedApply && before);
  if (!applyOk) return null;
  const next = (progress?.giftedTier ?? 0) + 1;
  return next <= Math.min(2, tiers) ? (next as 1 | 2) : null;
}

/** 홈 "이어 하기" 대상: 학습 중이고 개념보다 뒤 단계에 있는 노드 중 가장 최근 것 */
export function pickResume(progress: NodeProgress[]): NodeProgress | undefined {
  return progress
    .filter((p) => p.status === "learning" && p.currentStage !== "concept" && p.lastStudiedAt)
    .sort((a, b) => (b.lastStudiedAt ?? "").localeCompare(a.lastStudiedAt ?? ""))[0];
}

export type AttemptLite = { node_id: string; stage: AttemptStage; problem_id: string; result: string; created_at: string };

export type RetryItem = { nodeId: string; stage: AttemptStage; problemId: string };

/**
 * 다시 도전할 문제 (T10 §3): 틀린 적이 있고, 마지막으로 틀린 뒤 한 번도 맞히지 못한 문제.
 * attempts 는 아무 순서여도 된다. 콘텐츠에 없는 문제는 뺀다.
 */
export function pickRetryProblems(attempts: AttemptLite[], nodes: ConceptNode[]): RetryItem[] {
  const sorted = [...attempts].sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
  const last = new Map<string, { item: RetryItem; open: boolean }>();
  for (const a of sorted) {
    const key = `${a.node_id}\u0000${a.stage}\u0000${a.problem_id}`;
    const right = a.result === "correct" || a.result === "self";
    if (a.result === "wrong") last.set(key, { item: { nodeId: a.node_id, stage: a.stage, problemId: a.problem_id }, open: true });
    else if (right && last.has(key)) last.set(key, { ...(last.get(key) as { item: RetryItem; open: boolean }), open: false });
  }
  return [...last.values()].filter((v) => v.open && findProblem(nodes, v.item) !== undefined).map((v) => v.item);
}

export function findProblem(nodes: ConceptNode[], item: RetryItem): Problem | undefined {
  const node = nodes.find((n) => n.id === item.nodeId);
  if (tierOfStage(item.stage) !== null) return findGiftedProblem(node, item.stage, item.problemId);
  return node?.stages[item.stage as StageName]?.problems.find((p) => p.id === item.problemId);
}

/** 오늘 복습할 노드: 익힌 노드 중 복습 시각이 지난 것, 오래된 순 */
export function dueReviews(progress: NodeProgress[], now: Date): NodeProgress[] {
  return progress
    .filter((p) => (p.status === "mastered" || p.status === "review") && p.nextReviewAt !== null && new Date(p.nextReviewAt) <= now)
    .sort((a, b) => (a.nextReviewAt ?? "").localeCompare(b.nextReviewAt ?? ""));
}

const KST_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
/** 한국 시간 기준 날짜 번호 (1970-01-01 = 0) */
const kstDay = (d: Date) => Math.floor((d.getTime() + KST_MS) / DAY_MS);

export type WeekSummary = {
  /** 이번 주 월~일, 공부한 날이면 true */
  days: boolean[];
  studiedDays: number;
  lastWeekDays: number;
  /** "지난주의 나"와 비교한 한 줄 */
  message: string;
};

/** 이번 주(월요일 시작, 한국 시간) 공부한 날과 지난주 비교 */
export function weekSummary(attemptTimes: string[], now: Date): WeekSummary {
  const today = kstDay(now);
  const weekday = (today + 3) % 7; // 1970-01-01 은 목요일 → 월요일 0
  const monday = today - weekday;
  const studied = new Set(attemptTimes.map((t) => kstDay(new Date(t))));
  const days = Array.from({ length: 7 }, (_, i) => studied.has(monday + i));
  const studiedDays = days.filter(Boolean).length;
  const lastWeekDays = Array.from({ length: 7 }, (_, i) => studied.has(monday - 7 + i)).filter(Boolean).length;
  const diff = studiedDays - lastWeekDays;
  const message =
    studiedDays === 0
      ? "이번 주 첫 공부를 시작해 볼까?"
      : diff > 0
        ? `지난주보다 ${diff}일 더 공부했어!`
        : diff === 0
          ? "지난주만큼 꾸준히 하고 있어!"
          : `이번 주 ${studiedDays}일 공부했어. 오늘도 해 볼까?`;
  return { days, studiedDays, lastWeekDays, message };
}

export const DOMAIN_LABEL: Record<ConceptNode["domain"], string> = {
  "number-operation": "수와 연산",
  "change-relation": "변화와 관계",
  "geometry-measurement": "도형과 측정",
  "data-probability": "자료와 가능성",
  "motion-energy": "운동과 에너지",
  matter: "물질",
  life: "생명",
  "earth-space": "지구와 우주",
  "science-society": "과학과 사회",
  "listen-speak": "듣기·말하기",
  reading: "읽기",
  writing: "쓰기",
  grammar: "문법",
  literature: "문학",
  media: "매체",
  listening: "듣기",
  speaking: "말하기",
  vocab: "단어",
  form: "문장 규칙",
};

export { GRADE_LABEL };

export type MapNode = {
  nodeId: string;
  title: string;
  summary: string;
  status: NodeProgress["status"];
  /** 열린 뒤 한 문제라도 풀어 봤는지 (T259). 배우는 중인데 false 면 화면에 "시작 전" */
  started: boolean;
  mastery: number;
  currentStage: StageName;
  /** 이 노드의 단계 순서 (T113: 수학 5단계, 과학 6단계) */
  stages: readonly StageName[];
  subject: Subject;
  /** 노드 종류 (T155 국어 생각 테마). 단계 이름표에 쓴다 */
  kind?: NodeKind;
  /** 지나온 단계 수 (0~stages.length) */
  stagesDone: number;
  /** 더 생각해 보기(deepen)를 통과했는지 (T254). 학습 중이어도 통과했으면 열리고 ✓ 표시 */
  deepenDone: boolean;
  due: boolean;
  /** 잠겨 있을 때 먼저 익힐 노드 이름 */
  needs: string[];
  /** 영재 트랙 층 수 (0이면 트랙 없음)와 통과한 가장 높은 층 (T11) */
  giftedTiers: number;
  giftedTier: number;
  /** 지금 열려 있는 가장 높은 층 (0 = 아직 안 열림) */
  giftedOpen: number;
};

/** section: 과목·학교급 제목 (T111, 예: "중등 수학"). 같은 section 의 묶음은 이어서 나온다 */
export type MapGroup = { key: string; label: string; section: { key: string; label: string }; nodes: MapNode[] };

/** 개념 지도: 교육과정 순서대로, 학년·영역별로 묶고 과목·학교급 제목을 단다 */
/** only: 보여 줄 개념 id (T112, 고른 학교급). 잠금·선수 이름은 전체 nodes 로 계산하되, 잠금에 쓰는 선수는 같은 학교급 안의 것만 (T337) */
export function buildConceptMap(progress: NodeProgress[], nodes: ConceptNode[], order: string[], now: Date, only?: Set<string>): MapGroup[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const prog = new Map(progress.map((p) => [p.nodeId, p]));
  const mastered = (id: string) => {
    const s = prog.get(id)?.status;
    return s === "mastered" || s === "review";
  };
  const titles = new Map(nodes.map((n) => [n.id, n.title]));
  const groups: MapGroup[] = [];
  for (const id of order) {
    const node = byId.get(id);
    if (!node || (only && !only.has(id))) continue;
    const p = prog.get(id);
    const gate = unlockPrerequisites(node, byId);
    const status = p?.status ?? (gate.every(mastered) ? "learning" : "locked");
    const currentStage = p?.currentStage ?? "concept";
    const stages = stagesOf(node);
    const stagesDone =
      status === "mastered" || status === "review"
        ? p?.deepenDone
          ? stages.length
          : stages.length - 1
        : status === "locked"
          ? 0
          : Math.max(0, stages.indexOf(currentStage));
    const item: MapNode = {
      nodeId: id,
      title: node.title,
      summary: node.summary,
      status,
      started: status !== "locked" && hasStarted(p, node),
      mastery: p?.mastery ?? 0,
      currentStage,
      stages,
      subject: node.subject,
      ...(node.kind ? { kind: node.kind } : {}),
      stagesDone,
      deepenDone: status !== "locked" && (p?.deepenDone ?? false),
      due: p !== undefined && dueReviews([p], now).length > 0,
      needs: status === "locked" ? gate.filter((r) => !mastered(r)).map((r) => byId.get(r)?.title ?? r) : [],
      giftedTiers: node.gifted?.tiers.length ?? 0,
      giftedTier: p?.giftedTier ?? 0,
      giftedOpen: ([4, 3, 2, 1] as const).find((t) => tierAccess(node, t, p, progress, titles).open) ?? 0,
    };
    const key = `${node.subject}:${node.grade}:${node.domain}`;
    let g = groups.find((x) => x.key === key);
    if (!g) {
      g = { key, label: `${GRADE_LABEL[node.grade]} · ${DOMAIN_LABEL[node.domain]}`, section: sectionOf(node.subject, node.grade), nodes: [] };
      groups.push(g);
    }
    g.nodes.push(item);
  }
  return groups;
}

/** 개념 지도에서 id 로 개념 칸을 찾는다. 고른 학교급이 바뀌어 없으면 null */
export function findMapNode(groups: MapGroup[], nodeId: string): MapNode | null {
  for (const g of groups) {
    const n = g.nodes.find((x) => x.nodeId === nodeId);
    if (n) return n;
  }
  return null;
}

/** 노드 시트의 큰 버튼: 상태에 따라 어디로 갈지 */
export function nodeAction(n: Pick<MapNode, "status" | "currentStage" | "due" | "nodeId">): { label: string; href: string } | null {
  if (n.status === "locked") return null;
  if (n.status === "mastered" || n.status === "review") return { label: n.due ? "복습하기" : "처음부터", href: `/learn/${n.nodeId}` };
  if (n.currentStage !== "concept") return { label: "이어 하기", href: `/learn/${n.nodeId}?stage=${n.currentStage}` };
  return { label: "시작하기", href: `/learn/${n.nodeId}` };
}

export type PracticeView = {
  reviews: { nodeId: string; title: string; summary: string }[];
  retry: RetryItem[];
  /** 노드별 다시 도전 문제 수 */
  retryByNode: { nodeId: string; title: string; count: number }[];
};

export function buildPracticeView(due: { nodeId: string }[], retry: RetryItem[], nodes: ConceptNode[]): PracticeView {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const reviews = due.flatMap((p) => {
    const n = byId.get(p.nodeId);
    return n ? [{ nodeId: n.id, title: n.title, summary: n.summary }] : [];
  });
  const counts = new Map<string, number>();
  for (const r of retry) counts.set(r.nodeId, (counts.get(r.nodeId) ?? 0) + 1);
  const retryByNode = [...counts].map(([nodeId, count]) => ({ nodeId, title: byId.get(nodeId)?.title ?? nodeId, count }));
  return { reviews, retry, retryByNode };
}
