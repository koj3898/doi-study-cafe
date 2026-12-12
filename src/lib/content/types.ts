/** content/schema/concept-node.schema.json 과 일치하는 타입 (v0.1) */

export type Fraction = [numerator: number, denominator: number];

export type Subject = "math" | "science" | "english" | "korean";
export type Grade = "e4" | "e5" | "e6" | "m1" | "m2" | "m3" | "h1" | "h2" | "h3";
export type Domain = "number-operation" | "change-relation" | "geometry-measurement" | "data-probability";
export type StageName = "concept" | "principle" | "reallife" | "apply" | "deepen";
export const STAGE_ORDER: readonly StageName[] = ["concept", "principle", "reallife", "apply", "deepen"];

export type VisualTool = "fraction-bar" | "number-line" | "area-model";
export type VisualBlock = { type: "visual"; tool: VisualTool; config?: Record<string, unknown> };
export type TextBlock = { type: "text"; md: string };
export type IntroBlock = TextBlock | VisualBlock;

export type NumberAnswer = { kind: "number"; value: number };
export type FractionAnswer = {
  kind: "fraction";
  value: Fraction;
  acceptEquivalent?: boolean;
  requireSimplest?: boolean;
  rejectValues?: Fraction[];
};
export type ChoiceAnswer = { kind: "choice"; options: string[]; correct: number[] };
export type FractionSetAnswer = { kind: "fraction-set"; values: Fraction[]; exact?: boolean };
export type RuleAnswer = { kind: "rule"; rule: "equivalent-fraction"; params?: Record<string, unknown> };
export type SelfCheckAnswer = { kind: "self-check"; rubric: string[] };
export type Answer = NumberAnswer | FractionAnswer | ChoiceAnswer | FractionSetAnswer | RuleAnswer | SelfCheckAnswer;

export type ProblemType = "number" | "fraction" | "choice" | "multi-answer" | "explain" | "create";

export type Problem = {
  id: string;
  type: ProblemType;
  prompt: string;
  visual?: VisualBlock;
  answer: Answer;
  hints?: string[];
  wrongAnswers?: { value: unknown; misconception: string }[];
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

export type Misconception = { id: string; description: string; hint?: string };

export type ConceptNode = {
  id: string;
  version: "0.1";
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
};
