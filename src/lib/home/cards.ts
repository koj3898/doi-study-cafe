import { MILEAGE_BADGES } from "@/lib/english/mileage";
import type { ConceptNode, NodeKind, StageName, Subject } from "@/lib/content/types";
import type { AdaptivePlan } from "@/lib/assess/adjust";
import type { NodeProgress, TodayPlan } from "@/lib/engine/mastery";
import { hasStarted } from "@/lib/learn/started";

export type CardKind = "resume" | "new" | "review" | "challenge" | "gifted";

/** subject: 단계 이름을 과목에 맞게 보이려고 둔다 (T113) */
export type HomeCard = { kind: CardKind; nodeId: string; title: string; summary: string; stage?: StageName; tier?: number; subject?: Subject; nodeKind?: NodeKind };

/** 카드를 눌렀을 때 갈 주소. 이어 하기는 멈춘 단계부터, 영재 트랙은 그 층으로 */
export function cardHref(card: HomeCard): string {
  if (card.kind === "gifted") return `/learn/${card.nodeId}/gifted?tier=${card.tier ?? 1}`;
  return card.stage && card.stage !== "concept" ? `/learn/${card.nodeId}?stage=${card.stage}` : `/learn/${card.nodeId}`;
}

/** "이어 하기" 카드를 맨 앞에 붙인다. 같은 노드의 다른 카드는 뺀다 (T10 §1) */
export function withResume(cards: HomeCard[], resume: NodeProgress | undefined, nodes: ConceptNode[]): HomeCard[] {
  const node = resume ? nodes.find((n) => n.id === resume.nodeId) : undefined;
  if (!resume || !node) return cards;
  const card: HomeCard = { kind: "resume", nodeId: node.id, title: node.title, summary: node.summary, stage: resume.currentStage, subject: node.subject, ...(node.kind ? { nodeKind: node.kind } : {}) };
  return [card, ...cards.filter((c) => c.nodeId !== node.id)];
}

/** started: 한 문제라도 풀어 봤는지 (T259). 배우는 중인데 false 면 "시작 전" 으로 보인다 */
export type NodeChoice = { nodeId: string; title: string; summary: string; status: "learning" | "mastered" | "review"; started: boolean };

export type HomeReward = { level: import("@/lib/rewards/level").LevelInfo; available: number };

export type HomeData = {
  nickname: string;
  /** 로그인한 아이만 */
  reward?: HomeReward;
  /** 학습 레벨이 올랐을 때 축하 문장 (T13). 내려간 것은 아이에게 알리지 않는다 */
  levelUp?: string;
  /** 학습 레벨이 내려갔을 때: 레벨 얘기 없이 기초 복습 추천 한 줄 */
  suggestion?: string;
  streak: number;
  /** 오늘 공부한 시간·문제 수와 목표 (T63) */
  today?: import("@/lib/rewards/points").DailyProgress;
  cards: HomeCard[];
  choices: NodeChoice[];
  /** 과목·학교급 탭 (T112). 없으면 탭을 그리지 않는다(점검용 화면) */
  scope?: import("@/lib/content/scope").ScopeTabs;
  /** 고른 학교급에 아직 열린 개념이 하나도 없으면 true (앞 학교급을 익히면 열린다) */
  scopeLocked?: boolean;
  /** 영어 탭: 소리·철자 진단·보충 카드 안내 (T243). 다 끝나면 없다 */
  englishCheck?: EnglishCheckCard;
  /** 영어 탭: 오늘의 영어 5분 (T242). 오늘 했거나 볼 단어가 없으면 없다 */
  englishDaily?: EnglishCheckCard;
  /** 영어 탭: 매일 3분 영어 이야기 (T249). 오늘 들었으면 없다 */
  englishStory?: EnglishCheckCard;
  /** 영어 탭: 읽은 단어 마일리지 (T250). 내 기록만 */
  englishMileage?: EnglishCheckCard;
  /** 영어 탭: 실제 사람과 연결하지 않는 가상 펜팔 (T251) */
  englishPenpal?: EnglishCheckCard;
  /** 영어 탭: 준비된 일상 상황 듣고 말하기 (T246) */
  englishDialogue?: EnglishCheckCard;
  /** 영어 탭: 저장하지 않는 한 줄 영어 일기 (T247) */
  englishDiary?: EnglishCheckCard;
  /** 영어 탭: 이미 배운 수학·과학 개념을 영어로 다시 만나기 (T248) */
  englishStem?: EnglishCheckCard;
  /** 국어 탭: 고전 서재로 가는 카드 (T197). 서재에 책이 없으면 없다 */
  koreanLibrary?: EnglishCheckCard;
  englishLibrary?: EnglishCheckCard;
  englishNews?: EnglishCheckCard;
  /** 국어 탭: 이달의 생각거리 카드 (T198). 생각거리가 없으면 없다 */
  koreanIssue?: EnglishCheckCard;
};

export type EnglishCheckCard = { href: string; icon: string; title: string; summary: string };

/** 국어 탭의 고전 서재 카드 (T197). 다 읽은 책 수를 함께 보여 준다 */
export function libraryCard(total: number, done: number): EnglishCheckCard | undefined {
  if (total === 0) return undefined;
  return { href: "/library", icon: "📚", title: "고전 서재", summary: done > 0 ? `세계와 우리 고전 ${total}편 가운데 ${done}편을 읽었어요. 다음 책을 골라 볼까?` : `세계와 우리 고전 ${total}편이 기다려요. 읽고 싶은 책을 골라 보자.` };
}

/** 영어 탭의 영어 서재 카드 (T244). 쉬운 영어로 다시 쓴 고전·동화 */
export function englishLibraryCard(total: number, done: number): EnglishCheckCard | undefined {
  if (total === 0) return undefined;
  return { href: "/library?subject=english", icon: "📗", title: "영어 서재", summary: done > 0 ? `쉬운 영어로 다시 쓴 이야기 ${total}편 가운데 ${done}편을 읽었어요. 다음 이야기를 골라 볼까?` : `쉬운 영어로 다시 쓴 이야기 ${total}편이 기다려요. 읽고 싶은 이야기를 골라 보자.` };
}

/** 국어 탭의 이달의 생각거리 카드 (T198). label: "2027년 1월" 같은 최신 묶음 달 */
export function issueCard(label: string | undefined): EnglishCheckCard | undefined {
  if (!label) return undefined;
  return { href: "/issues", icon: "🗞️", title: `이달의 생각거리 (${label})`, summary: "요즘 세상 이야기를 읽고 내 생각을 써 보자." };
}

/** 영어 탭의 이달의 영어 뉴스 카드 (T245). label: "2027년 1월" 같은 최신 묶음 달 */
export function englishNewsCard(label: string | undefined): EnglishCheckCard | undefined {
  if (!label) return undefined;
  return { href: "/issues?subject=english", icon: "🗞️", title: `이달의 영어 뉴스 (${label})`, summary: "국어 생각거리와 같은 이야기를 쉬운 영어 기사로 읽어 보자." };
}

/** 소리·철자 진단 상태로 홈 카드를 만든다 (T243). 진단 전 → 진단 카드, 보충이 남으면 보충 카드, 다 끝나면 없음 */
export function englishCheckCard(state: { checked: boolean; remaining: string[] }): EnglishCheckCard | undefined {
  if (!state.checked) return { href: "/english/check", icon: "🔤", title: "소리·철자 확인하기", summary: "영어 단원을 시작하기 전에 10분만 살펴보자. 아는 부분은 건너뛸게." };
  const next = state.remaining[0];
  if (!next) return undefined;
  return { href: `/english/check/${next}`, icon: "🧩", title: `보충 카드 ${state.remaining.length}장 남았어요`, summary: "약한 소리만 짧게 연습하고 영어 단원으로 가자." };
}

/** 오늘의 영어 5분 홈 카드 (T242) */
export function englishDailyCard(info: { words: number; speak: number } | null): EnglishCheckCard | undefined {
  if (!info || info.words < 1) return undefined;
  const speak = info.speak > 0 ? ` · 문장 ${info.speak}개 따라 말하기` : "";
  return { href: "/english/daily", icon: "📚", title: "오늘의 영어 5분", summary: `배운 단어 ${info.words}개 복습${speak}` };
}

/** 매일 3분 영어 이야기 홈 카드 (T249) */
export function englishStoryCard(info: { title: string } | null): EnglishCheckCard | undefined {
  if (!info) return undefined;
  return { href: "/english/story", icon: "🎧", title: "매일 3분 영어 이야기", summary: `오늘의 이야기: ${info.title}` };
}

/** 읽은 단어 마일리지 홈 카드 (T250): 지금까지 읽은 영어 낱말 수와 다음 배지까지 남은 수 */
export function englishMileageCard(total: number): EnglishCheckCard {
  const n = (v: number) => v.toLocaleString("ko-KR");
  const next = MILEAGE_BADGES.find((b) => total < b.at);
  const summary = total === 0 ? "영어 글을 읽고 문제를 풀면 읽은 단어가 쌓여요." : next ? `다음 배지(${n(next.at)}단어)까지 ${n(next.at - total)}단어` : "단어 배지를 모두 모았어요!";
  return { href: "/rewards", icon: "📖", title: `읽은 영어 ${n(total)}단어`, summary };
}

export const englishPenpalCard = (sent: number): EnglishCheckCard => ({
  href: "/english/penpal",
  icon: "💌",
  title: "가상 펜팔 친구",
  summary: sent > 0 ? `영어 편지 ${sent}편을 보냈어요. 다음 답장이 왔어!` : "이야기 속 친구에게 안전한 영어 편지를 써 보자.",
});

export const englishDialogueCard = (): EnglishCheckCard => ({
  href: "/english/dialogue",
  icon: "🗣️",
  title: "상황 영어 대화",
  summary: "카페·길 찾기·모둠 활동 같은 상황에서 듣고 자연스럽게 대답해 보자.",
});

export const englishDiaryCard: EnglishCheckCard = {
  href: "/english/diary",
  icon: "✍️",
  title: "한 줄 영어 일기",
  summary: "점수 없이 오늘의 영어 한 문장을 써 보자. 쓴 글은 저장하지 않아요.",
};

export const englishStemCard: EnglishCheckCard = {
  href: "/english/stem",
  icon: "🧪",
  title: "수학·과학을 영어로",
  summary: "이미 아는 개념을 쉬운 영어 용어와 짧은 설명으로 다시 만나 보자.",
};

/** 추천 결과를 카드로. 빈 칸과 콘텐츠에 없는 노드는 숨긴다. 순서: 새 개념 · 복습 · 도전 */
export function buildCards(plan: TodayPlan, nodes: ConceptNode[]): HomeCard[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const slots: [CardKind, string | undefined][] = [
    ["new", plan.newConcept],
    ["review", plan.review],
    ["challenge", plan.challenge],
  ];
  return slots.flatMap(([kind, id]) => {
    const node = id ? byId.get(id) : undefined;
    return node ? [{ kind, nodeId: node.id, title: node.title, summary: node.summary, ...deepenStage(kind) }] : [];
  });
}

/** 도전 카드는 익힌 개념의 심화(더 생각해 보기) 단계로 바로 간다 (T254). 개념부터 다시 하지 않는다 */
const deepenStage = (kind: CardKind): { stage?: StageName } => (kind === "challenge" ? { stage: "deepen" } : {});

/**
 * 학습 레벨을 반영한 추천을 카드로 (T13 §3-2).
 * L1(reviewFirst): 복습 · 새 개념. 그 밖: 새 개념(하루 분량만큼) · 복습 · 도전 · 영재 트랙 층
 */
export function buildAdaptiveCards(plan: AdaptivePlan, nodes: ConceptNode[]): HomeCard[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const card = (kind: CardKind, id: string | undefined, tier?: number): HomeCard[] => {
    const node = id ? byId.get(id) : undefined;
    return node ? [{ kind, nodeId: node.id, title: node.title, summary: node.summary, ...deepenStage(kind), ...(tier ? { tier } : {}) }] : [];
  };
  const fresh = [...card("new", plan.newConcept), ...plan.moreNew.flatMap((id) => card("new", id))];
  const review = card("review", plan.review);
  if (plan.reviewFirst) return [...review, ...fresh];
  return [...fresh, ...review, ...card("challenge", plan.challenge), ...card("gifted", plan.gifted?.nodeId, plan.gifted?.tier)];
}

/** "다른 개념 고르기" 목록: 학습 중·익힌 노드, 학습 순서대로 */
export function buildChoices(progress: NodeProgress[], nodes: ConceptNode[], order: string[]): NodeChoice[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  return progress
    .filter((p): p is NodeProgress & { status: NodeChoice["status"] } => p.status !== "locked" && byId.has(p.nodeId))
    .sort((a, b) => order.indexOf(a.nodeId) - order.indexOf(b.nodeId))
    .map((p) => {
      const node = byId.get(p.nodeId) as ConceptNode;
      return { nodeId: p.nodeId, title: node.title, summary: node.summary, status: p.status, started: hasStarted(p, node) };
    });
}

/** 카드를 끌어 옮기기: from 위치의 카드를 to 위치로 */
export function moveCard<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || from >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(Math.max(0, Math.min(to, next.length)), 0, item as T);
  return next;
}

/** 다른 개념을 고르면 그 노드가 첫 카드가 된다. 같은 노드의 기존 카드는 뺀다. */
export function chooseNode(cards: HomeCard[], choice: NodeChoice): HomeCard[] {
  const kind: CardKind = choice.status === "learning" ? "new" : "review";
  const card: HomeCard = { kind, nodeId: choice.nodeId, title: choice.title, summary: choice.summary };
  return [card, ...cards.filter((c) => c.nodeId !== choice.nodeId)];
}
