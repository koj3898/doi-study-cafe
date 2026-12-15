/** content/schema/concept-node.schema.json 과 일치하는 타입 (v0.2: 영재 심화 트랙 T11) */

export type Fraction = [numerator: number, denominator: number];

export type Subject = "math" | "science" | "english" | "korean";
export type Grade = "e4" | "e5" | "e6" | "m1" | "m2" | "m3" | "h1" | "h2" | "h3";
export type Domain = "number-operation" | "change-relation" | "geometry-measurement" | "data-probability";
export type StageName = "concept" | "principle" | "reallife" | "apply" | "deepen";
export const STAGE_ORDER: readonly StageName[] = ["concept", "principle", "reallife", "apply", "deepen"];

/** 영재 심화 트랙 층 (T11). 4층은 올림피아드 (T60, 단원마다 한 노드) */
export type GiftedTier = 1 | 2 | 3 | 4;
export const GIFTED_TIERS: readonly GiftedTier[] = [1, 2, 3, 4];
export type GiftedStage = "gifted1" | "gifted2" | "gifted3" | "gifted4";
/** attempts.stage 에 들어가는 값: 교과 5단계 + 트랙 3층 + 단원 도전 (node_id 자리에 단원 도전 id) */
export type AttemptStage = StageName | GiftedStage | "challenge";
export const giftedStage = (tier: GiftedTier): GiftedStage => `gifted${tier}`;
export function tierOfStage(stage: string): GiftedTier | null {
  const m = /^gifted([1-4])$/.exec(stage);
  return m ? (Number(m[1]) as GiftedTier) : null;
}

/** 사고력 주제 태그 */
export type ThinkingTag = "number-theory" | "combinatorics" | "pattern" | "geometry" | "logic" | "proof";
export const THINKING_TAGS: readonly ThinkingTag[] = ["number-theory", "combinatorics", "pattern", "geometry", "logic", "proof"];

export type VisualTool = "fraction-bar" | "number-line" | "area-model" | "grid-figure" | "percent-graph" | "coord-plane";
export type VisualBlock = { type: "visual"; tool: VisualTool; config?: Record<string, unknown> };
export type TextBlock = { type: "text"; md: string };
export type IntroBlock = TextBlock | VisualBlock;

/** signed: 음수도 답할 수 있게 입력칸에 부호(+/−) 버튼을 둔다 (T41). 답이 양수여도 같은 단원이면 함께 켠다. */
export type NumberAnswer = { kind: "number"; value: number; signed?: boolean };
export type FractionAnswer = {
  kind: "fraction";
  value: Fraction;
  acceptEquivalent?: boolean;
  requireSimplest?: boolean;
  rejectValues?: Fraction[];
  /** 대분수로 답하기: 자연수 칸이 있는 입력. value 는 가분수로 저장 (T14 §4) */
  mixed?: boolean;
  /** 음수 분수도 답할 수 있게 부호(+/−) 버튼을 둔다 (T41) */
  signed?: boolean;
};
export type ChoiceAnswer = { kind: "choice"; options: string[]; correct: number[] };
export type FractionSetAnswer = { kind: "fraction-set"; values: Fraction[]; exact?: boolean };
export type RuleAnswer = { kind: "rule"; rule: "equivalent-fraction"; params?: Record<string, unknown> };
export type SelfCheckAnswer = { kind: "self-check"; rubric: string[] };
export type NumberSetAnswer = { kind: "number-set"; values: number[]; exact?: boolean };
export type Answer = NumberAnswer | FractionAnswer | ChoiceAnswer | FractionSetAnswer | RuleAnswer | SelfCheckAnswer | NumberSetAnswer;

export type ProblemType = "number" | "fraction" | "choice" | "multi-answer" | "explain" | "create";

export type Problem = {
  id: string;
  type: ProblemType;
  prompt: string;
  visual?: VisualBlock;
  answer: Answer;
  hints?: string[];
  wrongAnswers?: { value: unknown; misconception: string }[];
  /** 사고력 주제 (트랙 문제는 필수) */
  tags?: ThinkingTag[];
  /** 풀이 (트랙 문제는 필수). 맞히거나 힌트를 다 본 뒤에 보여 준다 */
  solution?: string;
};

export type Stage = {
  intro: IntroBlock[];
  problems: Problem[];
  pass: { minCorrect: number; of: number; optional?: boolean };
};

export type BreakCard = {
  after: "principle" | "apply";
  type: "history" | "person" | "field" | "puzzle";
  title: string;
  md: string;
  sources?: string[];
  reviewed: boolean;
};

export type GiftedTierData = { tier: GiftedTier; intro: IntroBlock[]; problems: Problem[]; pass: { minCorrect: number; of: number } };

export type Gifted = {
  tiers: GiftedTierData[];
  /** 3층을 열려면 함께 익혀야 하는 다른 노드 */
  requires?: string[];
  /** 다음 학년 미리 보기 한 줄 */
  preview?: { nodeId?: string; md: string };
};

export type Misconception = { id: string; description: string; hint?: string };

export type ConceptNode = {
  id: string;
  version: "0.1" | "0.2";
  subject: Subject;
  grade: Grade;
  domain: Domain;
  title: string;
  summary: string;
  prerequisites: string[];
  estimatedMinutes: number;
  stages: Record<StageName, Stage>;
  breakCards?: BreakCard[];
  misconceptions?: Misconception[];
  gifted?: Gifted;
};

/** 단원 평가 문제 수준 (T64) */
export const UNIT_TEST_LEVELS = ["basic", "apply", "composite", "gifted", "olympiad"] as const;
export type UnitTestLevel = (typeof UNIT_TEST_LEVELS)[number];
/** 한 회(25문항)의 수준별 문항 수 (T64) */
export const UNIT_TEST_MIX: Record<UnitTestLevel, number> = { basic: 8, apply: 7, composite: 5, gifted: 3, olympiad: 2 };

export type UnitTestProblem = Problem & { level: UnitTestLevel };

/** 단원 평가: 단원마다 25문항 × 3회 (T64) */
export type UnitTest = {
  id: string;
  /** 파일에는 적지 않는다. loadUnitTests 가 들어 있는 과목 폴더로 채운다 (T111) */
  subject?: Subject;
  grade: Grade;
  unit: string;
  title: string;
  /** 이 단원에 속한 개념 노드. 모두 익히면 평가가 열린다 */
  nodes: string[];
  rounds: { round: 1 | 2 | 3; problems: UnitTestProblem[] }[];
};

/** 단원 도전 문제 (T12 §6). content/<과목>/<학교급>/<학년>/challenges/<id>.json */
export type UnitChallenge = {
  id: string;
  grade: Grade;
  unit: string;
  title: string;
  intro: string;
  /** 이 단원에 속한 개념 노드 */
  nodes: string[];
  /** 문제를 모두 풀면 받는 단원 배지 */
  badge: { id: string; emoji: string; title: string; how: string };
  /** 1~3개, 트랙 문제와 같은 형식 (tags·힌트 3개 이상·풀이 필수) */
  problems: Problem[];
};
