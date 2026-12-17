import type { AttemptStage, GiftedTier, NodeKind, StageName, Subject } from "@/lib/content/types";
import type { GradeStatus } from "@/lib/engine/grade";

/** attempts 테이블과 같은 모양 */
export type AttemptRecord = {
  nodeId: string;
  stage: AttemptStage;
  problemId: string;
  response: unknown;
  result: GradeStatus;
  hintLevel: number;
  durationMs: number;
  createdAt: string;
};

/** subject 를 주면 그 과목의 단계 순서로 다음 단계를 정한다 (T113, 없으면 수학) */
/** kind 는 노드 종류 (T155: 국어 생각 테마는 끝까지 하면 익힘) */
export type StageRecord = { nodeId: string; stage: StageName; passed: boolean; subject?: Subject; kind?: NodeKind };

export type GiftedTierRecord = { nodeId: string; tier: GiftedTier; passed: boolean };

export type NodeSessionResult = { nodeId: string; passedStages: StageName[]; confidence: number | null; finishedAt: string };

/**
 * 진도 저장소 연결 지점.
 * 로그인 전에는 브라우저 localStorage 구현을, 로그인 후에는 Supabase 구현(supabase-store.ts)을 쓴다.
 */
export interface ProgressStore {
  /** 문제 하나를 채점할 때마다 (invalid 제외) */
  recordAttempt(record: AttemptRecord): void | Promise<void>;
  /** 한 단계를 마칠 때마다 */
  completeStage(record: StageRecord): void | Promise<void>;
  /** 노드를 끝내고 자신감을 고른 뒤 */
  saveNodeResult(result: NodeSessionResult): void | Promise<void>;
  /** 영재 트랙 한 층을 마칠 때마다 (T11). 트랙 문제의 recordAttempt 는 숙달도를 바꾸지 않는다 */
  completeGiftedTier(record: GiftedTierRecord): void | Promise<void>;
}

const KEY = "doi-study-cafe:progress:v0";

type LocalData = { attempts: AttemptRecord[]; stages: StageRecord[]; results: NodeSessionResult[]; gifted: GiftedTierRecord[] };

function read(): LocalData {
  const empty: LocalData = { attempts: [], stages: [], results: [], gifted: [] };
  if (typeof window === "undefined") return empty;
  try {
    return { ...empty, ...(JSON.parse(window.localStorage.getItem(KEY) ?? "") as Partial<LocalData>) };
  } catch {
    return empty;
  }
}

function write(data: LocalData) {
  if (typeof window !== "undefined") window.localStorage.setItem(KEY, JSON.stringify(data));
}

export const localProgressStore: ProgressStore = {
  recordAttempt(record) {
    const data = read();
    data.attempts.push(record);
    write(data);
  },
  completeStage(record) {
    const data = read();
    data.stages.push(record);
    write(data);
  },
  saveNodeResult(result) {
    const data = read();
    data.results.push(result);
    write(data);
  },
  completeGiftedTier(record) {
    const data = read();
    data.gifted.push(record);
    write(data);
  },
};

/** 로그인 전 미리보기: 이 기기에서 통과한 가장 높은 층 */
export function localGiftedTier(nodeId: string): number {
  return read()
    .gifted.filter((g) => g.nodeId === nodeId && g.passed)
    .reduce((m, g) => Math.max(m, g.tier), 0);
}
