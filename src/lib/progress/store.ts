import type { StageName } from "@/lib/content/types";
import type { GradeStatus } from "@/lib/engine/grade";

/** T05 attempts 테이블과 같은 모양 */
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

export type NodeSessionResult = { nodeId: string; passedStages: StageName[]; confidence: number | null; finishedAt: string };

/**
 * 진도 저장소 연결 지점.
 * T06에서는 브라우저 localStorage 구현을 쓰고, T05에서 Supabase 구현으로 바꾼다.
 */
export interface ProgressStore {
  recordAttempt(record: AttemptRecord): void | Promise<void>;
  saveNodeResult(result: NodeSessionResult): void | Promise<void>;
}

const KEY = "doi-study-cafe:progress:v0";

type LocalData = { attempts: AttemptRecord[]; results: NodeSessionResult[] };

function read(): LocalData {
  if (typeof window === "undefined") return { attempts: [], results: [] };
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? "") as LocalData;
  } catch {
    return { attempts: [], results: [] };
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
  saveNodeResult(result) {
    const data = read();
    data.results.push(result);
    write(data);
  },
};
