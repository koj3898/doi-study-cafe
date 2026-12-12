import type { StageName } from "@/lib/content/types";
import type { GradeStatus } from "@/lib/engine/grade";

/** attempts 테이블과 같은 모양 */
export type AttemptRecord = {
  nodeId: string;
  stage: StageName;
  problemId: string;
  response: unknown;
  result: GradeStatus;
  hintLevel: number;
  durationMs: number;
  createdAt: string;
};

export type StageRecord = { nodeId: string; stage: StageName; passed: boolean };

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
}

const KEY = "doi-study-cafe:progress:v0";

type LocalData = { attempts: AttemptRecord[]; stages: StageRecord[]; results: NodeSessionResult[] };

function read(): LocalData {
  const empty: LocalData = { attempts: [], stages: [], results: [] };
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
};
