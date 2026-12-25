/** content/schema/concept-node.schema.json 과 일치하는 타입 (v0.2: 영재 심화 트랙 T11) */

export type Fraction = [numerator: number, denominator: number];

export type Subject = "math" | "science" | "english" | "korean";
export type Grade = "e4" | "e5" | "e6" | "m1" | "m2" | "m3" | "h1" | "h2" | "h3";
/** 수학 4영역 + 과학 5영역 (T113) */
export type MathDomain = "number-operation" | "change-relation" | "geometry-measurement" | "data-probability";
export type ScienceDomain = "motion-energy" | "matter" | "life" | "earth-space" | "science-society";
/** 국어 6영역 (T155, 2022 개정 국어과) */
export type KoreanDomain = "listen-speak" | "reading" | "writing" | "grammar" | "literature" | "media";
/** 영어 6영역 (T200). 2022 개정 영어과의 이해(listening·reading)·표현(speaking·writing)에 단어(vocab)·문장 규칙(form)을 더해 화면에서 나눠 보인다 */
export type EnglishDomain = "listening" | "speaking" | "reading" | "writing" | "vocab" | "form";
export type Domain = MathDomain | ScienceDomain | KoreanDomain | EnglishDomain;
/** 노드 종류 (T155). theme 은 국어 생각 테마(논술형)·영어 월드 테마(T200) 노드 */
export type NodeKind = "concept" | "theme";
/**
 * 학습 단계 키 (T113). 과학은 같은 키에 다른 이름을 붙이고 creative(창의 사고)를 하나 더 쓴다.
 * 수학: concept 개념 · principle 원리 · reallife 실생활 · apply 응용 · deepen 심화
 * 과학: concept 기본 개념 · principle 원리 · reallife 탐구 · apply 추리 · creative 창의 사고 · deepen 더 생각해 보기
 */
export type StageName = "concept" | "principle" | "reallife" | "apply" | "creative" | "deepen";
/** 모든 과목을 합친 단계 순서. 과목별 순서는 이 순서를 지키며 일부를 고른다 */
export const ALL_STAGES: readonly StageName[] = ["concept", "principle", "reallife", "apply", "creative", "deepen"];
/** 수학 단계 순서 (기본값) */
export const STAGE_ORDER: readonly StageName[] = ["concept", "principle", "reallife", "apply", "deepen"];
export const SCIENCE_STAGE_ORDER: readonly StageName[] = ["concept", "principle", "reallife", "apply", "creative", "deepen"];
/** 과목의 단계 순서. 과학·국어·영어는 creative 단계가 있다 (국어 T155, 영어 T200) */
export function stageOrderOf(subject: Subject | undefined): readonly StageName[] {
  return subject === "science" || subject === "korean" || subject === "english" ? SCIENCE_STAGE_ORDER : STAGE_ORDER;
}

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

/** 사고력 주제 태그. 앞 6개는 수학, 다음 8개는 과학 탐구 기능 (T113), 다음 7개는 국어 (T155, infer 는 과학과 함께 씀),
 * 뒤 4개는 영어 (T200, vocab·grammar·infer 는 국어와 함께 씀) */
export type ThinkingTag =
  | "number-theory"
  | "combinatorics"
  | "pattern"
  | "geometry"
  | "logic"
  | "proof"
  | "observe"
  | "classify"
  | "measure"
  | "predict"
  | "infer"
  | "variables"
  | "model"
  | "data"
  | "evaluate"
  | "structure"
  | "vocab"
  | "grammar"
  | "perspective"
  | "argue"
  | "create"
  | "listen"
  | "read"
  | "express"
  | "culture";
export const THINKING_TAGS: readonly ThinkingTag[] = [
  "number-theory",
  "combinatorics",
  "pattern",
  "geometry",
  "logic",
  "proof",
  "observe",
  "classify",
  "measure",
  "predict",
  "infer",
  "variables",
  "model",
  "data",
  "evaluate",
  "structure",
  "vocab",
  "grammar",
  "perspective",
  "argue",
  "create",
  "listen",
  "read",
  "express",
  "culture",
];

/** box-plot: 상자그림 (T268 중3, 자료를 주면 다섯 수를 구해 그린다). data-table: 실험 결과표 (T113 과학). 꺾은선 그래프는 coord-plane 의 xLabel·yLabel·polylines 로 그린다.
 * science-scene: 과학 장면 그림 (T116, `src/lib/content/scene.ts`) */
export type VisualTool = "fraction-bar" | "number-line" | "area-model" | "grid-figure" | "percent-graph" | "coord-plane" | "data-table" | "science-scene" | "box-plot";
export type VisualBlock = { type: "visual"; tool: VisualTool; config?: Record<string, unknown> };
export type TextBlock = { type: "text"; md: string };
/** 지문 (T155 국어): 문단마다 번호와 듣기 버튼. made 면 "공부를 위해 만든 이야기예요" */
export type PassageBlock = {
  type: "passage";
  title?: string;
  paragraphs: string[];
  source?: string;
  made?: boolean;
  /** 영어 지문의 단어 상자 (T200): 지문 아래에 단어·뜻을 듣기 버튼과 함께 보인다 */
  glossary?: GlossaryEntry[];
};
export type GlossaryEntry = { word: string; meaning: string };
export type IntroBlock = TextBlock | VisualBlock | PassageBlock;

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
/** 순서 맞추기 (T113): items 를 correct 순서(items 의 번호)로 늘어놓는다.
 * sentence 면 영어 문장 만들기(T200): 단어 카드를 한 줄로 이어 놓고 만든 문장을 보여 준다 */
export type OrderAnswer = {
  kind: "order";
  items: string[];
  correct: number[];
  sentence?: boolean;
  /** 화면에 카드를 놓을 차례(items 번호, T338). 콘텐츠에는 쓰지 않는다. 단원 평가처럼 정답을 빼고 보낼 때 서버가 채운다 */
  shown?: number[];
};
/** 짝 맞추기 (T113): left[i] 의 짝은 right[correct[i]] */
export type MatchAnswer = { kind: "match"; left: string[]; right: string[]; correct: number[] };
/** 짧은 답 (T155): 띄어쓰기·앞뒤 공백·끝 문장 부호를 빼고 accept 중 하나와 같으면 정답.
 * lang "en" 이면 영어 받아쓰기 규칙(T200): 대소문자·문장 부호는 너그럽게, 낱말 사이 띄어쓰기는 한 칸으로 맞춰 비교 */
export type TextAnswer = { kind: "text"; accept: string[]; lang?: "en" };
/** 근거 고르기 (T155): sentences 중 correct 묶음을 고른다 */
export type HighlightAnswer = { kind: "highlight"; sentences: string[]; correct: number[] };
/** 긴 글 (T155): 점수 없이 스스로 점검. minChars 보다 짧으면 입력 안내. frame 은 문장 틀 */
export type EssayAnswer = { kind: "essay"; minChars: number; maxChars?: number; rubric: string[]; frame?: string };
/** 따라 말하기 (T200): text 를 원어민 목소리로 듣고 녹음해 내 목소리와 비교한 뒤 스스로 고른다. 점수 없음.
 * 녹음은 기기 메모리에만 있고 저장·전송하지 않는다 */
export type SpeakAnswer = { kind: "speak"; text: string };
export type Answer = SpeakAnswer | TextAnswer | HighlightAnswer | EssayAnswer | NumberAnswer | FractionAnswer | ChoiceAnswer | FractionSetAnswer | RuleAnswer | SelfCheckAnswer | NumberSetAnswer | OrderAnswer | MatchAnswer;

export type ProblemType = "number" | "fraction" | "choice" | "multi-answer" | "explain" | "create" | "order" | "match" | "text" | "highlight" | "essay" | "speak";

export type Problem = {
  id: string;
  type: ProblemType;
  prompt: string;
  /** 영어 듣기 문제 (T200): 이 영어 문장을 들려준다(보통·천천히). 글자는 보이지 않는다 */
  audio?: string;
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

/** story: 재미난 과학 이야기 (T113). person 은 과학에서 과학자의 어린 시절, field 는 실생활 속 과학.
 * 국어(T155): person 작가 이야기, history 낱말의 역사, field 생활 속 국어, puzzle 낱말 퍼즐, story 오늘의 생각 질문
 * 영어(T200): person 영어권 인물, history 단어의 역사, field 세계의 생활, puzzle 단어 퍼즐, story 오늘의 영어 속담 */
export type BreakCardType = "history" | "person" | "field" | "puzzle" | "story";

export type BreakCard = {
  after: "principle" | "apply";
  type: BreakCardType;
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
  /** 없으면 concept. theme 은 국어 생각 테마 노드 (T155)·영어 월드 테마 노드 (T200) */
  kind?: NodeKind;
  title: string;
  summary: string;
  prerequisites: string[];
  estimatedMinutes: number;
  /** creative 는 과학(창의 사고)·국어(내 생각 쓰기 / 반대편 생각)·영어(말하고 쓰기 / 반대편 생각) 노드에만 있다 (T113, T155, T200) */
  stages: Record<Exclude<StageName, "creative">, Stage> & { creative?: Stage };
  breakCards?: BreakCard[];
  misconceptions?: Misconception[];
  gifted?: Gifted;
};

/** 노드의 단계 순서 */
export const stagesOf = (node: Pick<ConceptNode, "subject">): readonly StageName[] => stageOrderOf(node.subject);

/** 노드의 한 단계. 그 노드에 없는 단계면 오류 */
export function stageOf(node: Pick<ConceptNode, "id" | "stages">, name: StageName): Stage {
  const stage = node.stages[name];
  if (!stage) throw new Error(`${node.id} 에 ${name} 단계가 없습니다`);
  return stage;
}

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
