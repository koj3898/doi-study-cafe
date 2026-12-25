import type { ConceptNode } from "@/lib/content/types";
import type { NodeProgress } from "@/lib/engine/mastery";
import type { LearningLevel } from "./config";
import { effectiveLevel, judgeLevel, nextGoal, type Goal, type LevelJudgement } from "./level";
import { computeMetrics, DOMAIN_KEYS, type AssessAttempt, type DomainKey, type Metrics } from "./metrics";

export type DomainAssessment = LevelJudgement & { domain: DomainKey; overridden: boolean; metrics: Metrics; goal: Goal };

/** 보호자 지정 레벨 (profiles.level_override). 지금은 전체(all)만 쓴다 */
export type LevelOverride = Partial<Record<DomainKey, LearningLevel>>;

export type AssessInput = {
  attempts: AssessAttempt[];
  progress: NodeProgress[];
  nodes: ConceptNode[];
  challenges?: { id: string; nodes: string[] }[];
  now: Date;
  override?: LevelOverride;
  /** 판정할 영역 (기본: 전체 + 수학 4영역). 콘텐츠가 없는 영역은 빠진다 */
  domains?: readonly DomainKey[];
};

/** 전체 + 콘텐츠가 있는 영역마다 학습 레벨 */
export function assessChild(input: AssessInput): DomainAssessment[] {
  const present = new Set(input.nodes.map((n) => n.domain));
  return (input.domains ?? DOMAIN_KEYS).filter((d) => d === "all" || present.has(d)).map((domain) => {
    const metrics = computeMetrics({ ...input, domain });
    const judged = effectiveLevel(judgeLevel(metrics), input.override?.[domain]);
    return { domain, ...judged, metrics, goal: nextGoal(judged.level, metrics) };
  });
}
