import { tierOfStage, type AttemptStage } from "@/lib/content/types";
import { localDay } from "@/lib/home/streak";
import { DAILY_GOAL, PENALTY_EFFECTIVE_AT, POINTS, TIME_ZONE } from "./config";

/** attempts 테이블에서 필요한 열 */
export type AttemptLite = {
  node_id: string;
  stage: AttemptStage;
  problem_id: string;
  result: "correct" | "wrong" | "invalid" | "self";
  hint_level: number;
  confidence: number | null;
  created_at: string;
  /** 문제를 푼 시간 (없으면 0) */
  duration_ms?: number;
};

export type ProgressLite = { node_id: string; status: "locked" | "learning" | "mastered" | "review" };

export type EventKind =
  | "correct"
  | "effort"
  | "stage"
  | "stage_perfect"
  | "node"
  | "review"
  | "deepen"
  | "mastered"
  | "daily"
  | "streak3"
  | "streak7"
  | "streak14"
  | "streak30"
  | "gifted_try"
  | "gifted1"
  | "gifted2"
  | "gifted3"
  | "gifted4"
  | "challenge"
  | "wrong"
  | "goal"
  | "unittest";

/** 받을 만한 포인트 하나. key 가 같으면 한 번만 준다. */
export type PointEvent = { key: string; kind: EventKind; points: number; day: string; node_id: string | null };

export type PassRule = { minCorrect: number };

type Input = {
  attempts: AttemptLite[];
  progress: ProgressLite[];
  /** 노드 id → 단계 → 통과 기준 */
  passRules: Map<string, Partial<Record<AttemptStage, PassRule>>>;
  /** 이미 받은 포인트 (mastered 날짜를 알기 위해) */
  existing: Pick<PointEvent, "key" | "kind" | "day" | "node_id">[];
  now: Date;
  /** 콘텐츠에 있는 단원 도전 문제 (`${단원 도전 id}:${문제 id}`). 여기 없는 기록에는 점수를 주지 않는다 */
  challengeProblems?: Set<string>;
};

const counted = (a: Pick<AttemptLite, "result">) => a.result !== "invalid";
const isRight = (a: AttemptLite) => a.result === "correct" || a.result === "self";
/** 틀리면 점수를 깎는 단계: 교과 4단계만. 심화·영재·올림피아드·단원 도전은 깎지 않는다 (T63) */
const PENALTY_STAGES = new Set<AttemptStage>(["concept", "principle", "reallife", "apply"]);
const PENALTY_EFFECTIVE_MS = Date.parse(PENALTY_EFFECTIVE_AT);

export type DailyProgress = { day: string; minutes: number; problems: number; goalMinutes: number; goalProblems: number; reached: boolean };

/**
 * 하루 공부량: 시간은 기록마다 푼 시간을 더하되 한 문제에 DAILY_GOAL.maxMinutesPerProblem 분까지만 센다.
 * 문제 수는 그날 한 번이라도 답한 서로 다른 문제 수 (T63)
 */
export type AttemptTime = Pick<AttemptLite, "node_id" | "stage" | "problem_id" | "result" | "created_at" | "duration_ms">;

export function dailyProgress(attempts: AttemptTime[], day: string): DailyProgress {
  const capMs = DAILY_GOAL.maxMinutesPerProblem * 60_000;
  // 같은 문제를 여러 번 풀어도 그 문제의 시간은 합쳐서 최대 capMs 까지만
  const perProblem = new Map<string, number>();
  for (const a of attempts) {
    if (!counted(a) || localDay(new Date(a.created_at), TIME_ZONE) !== day) continue;
    const k = `${a.node_id}|${a.stage}|${a.problem_id}`;
    perProblem.set(k, Math.min(capMs, (perProblem.get(k) ?? 0) + Math.max(0, a.duration_ms ?? 0)));
  }
  const problems = perProblem;
  const ms = [...perProblem.values()].reduce((x, y) => x + y, 0);
  const minutes = Math.floor(ms / 60_000);
  return {
    day,
    minutes,
    problems: problems.size,
    goalMinutes: DAILY_GOAL.minutes,
    goalProblems: DAILY_GOAL.problems,
    reached: minutes >= DAILY_GOAL.minutes && problems.size >= DAILY_GOAL.problems,
  };
}

/**
 * 기록 전체에서 받을 만한 포인트를 시간 순서로 계산한다 (같은 입력이면 항상 같은 결과).
 * 저장은 selectNewEvents 로 중복·하루 상한을 거른 뒤에 한다.
 */
export function deservedEvents({ attempts, progress, passRules, existing, now, challengeProblems = new Set() }: Input): PointEvent[] {
  const day = (t: string) => localDay(new Date(t), TIME_ZONE);
  const sorted = [...attempts].filter(counted).sort((a, b) => a.created_at.localeCompare(b.created_at));
  const out: PointEvent[] = [];
  const seen = new Set<string>();
  const push = (e: PointEvent) => {
    if (seen.has(e.key)) return;
    seen.add(e.key);
    out.push(e);
  };

  const masteredDay = new Map<string, string>();
  for (const e of existing) if (e.kind === "mastered" && e.node_id) masteredDay.set(e.node_id, e.day);

  // 연속 학습일 계산용
  const studyDays = [...new Set(sorted.map((a) => day(a.created_at)))].sort();
  const streakAt = new Map<string, number>();
  let run = 0;
  let prev: string | null = null;
  for (const d of studyDays) {
    const expected = prev ? localDay(new Date(Date.parse(`${prev}T12:00:00+09:00`) + 86_400_000), TIME_ZONE) : null;
    run = prev && expected === d ? run + 1 : 1;
    streakAt.set(d, run);
    prev = d;
  }

  // 오늘 목표 달성 판정용 (날짜별 누적)
  const goalMs = new Map<string, number>();
  const goalProblems = new Map<string, Set<string>>();
  const problemMs = new Map<string, number>();
  const capMs = DAILY_GOAL.maxMinutesPerProblem * 60_000;

  // 문제별·날짜별 상태
  const wrongBefore = new Set<string>(); // `${problem}|${day}` 에서 정답 전에 틀린 적 있음
  const tries = new Map<string, number>(); // `${node}|${stage}|${problem}|${day}` 시도 수
  const stageOk = new Map<string, Set<string>>(); // `${node}|${stage}|${day}` → 2번 안에 맞힌 문제
  const stagePerfect = new Map<string, Set<string>>(); // 힌트 없이 첫 시도에 맞힌 문제
  const giftedSolved = new Map<string, Set<string>>(); // `${node}|${tier}` → 맞힌 트랙 문제 (날짜 무관)

  for (const a of sorted) {
    const d = day(a.created_at);
    const node = a.node_id;
    if (!seen.has(`daily:${d}`)) {
      push({ key: `daily:${d}`, kind: "daily", points: POINTS.firstStudyOfDay, day: d, node_id: null });
      const n = streakAt.get(d) ?? 1;
      const bonus = POINTS.streak[n];
      if (bonus) push({ key: `streak${n}:${d}`, kind: `streak${n}` as EventKind, points: bonus, day: d, node_id: null });
    }

    // 한 문제의 시간은 그날 여러 번 풀어도 합쳐서 capMs 까지만 (T63)
    const pKey = `${node}|${a.stage}|${a.problem_id}`;
    const used = problemMs.get(`${d}|${pKey}`) ?? 0;
    const add = Math.min(Math.max(0, a.duration_ms ?? 0), capMs - used);
    problemMs.set(`${d}|${pKey}`, used + add);
    const ms = (goalMs.get(d) ?? 0) + add;
    goalMs.set(d, ms);
    const gp = (goalProblems.get(d) ?? new Set<string>()).add(pKey);
    goalProblems.set(d, gp);
    if (ms >= DAILY_GOAL.minutes * 60_000 && gp.size >= DAILY_GOAL.problems) {
      push({ key: `goal:${d}`, kind: "goal", points: POINTS.goalReached, day: d, node_id: null });
    }

    if (a.stage === "challenge") {
      // 단원 도전: 문제당 한 번 80점. 다른 포인트(정답·다시 도전)는 주지 않는다 (T12 §6)
      if (a.result === "correct" && challengeProblems.has(`${node}:${a.problem_id}`)) push({ key: `challenge:${node}:${a.problem_id}`, kind: "challenge", points: POINTS.challengeSolved, day: d, node_id: node });
      continue;
    }

    if (a.stage === "deepen") push({ key: `deepen:${node}:${d}`, kind: "deepen", points: POINTS.deepenStarted, day: d, node_id: node });
    const tier = tierOfStage(a.stage);
    if (tier !== null) push({ key: `gifted_try:${node}:${tier}`, kind: "gifted_try", points: POINTS.giftedTried, day: d, node_id: node });

    const tryKey = `${node}|${a.stage}|${a.problem_id}|${d}`;
    const n = (tries.get(tryKey) ?? 0) + 1;
    tries.set(tryKey, n);
    // 노드·단계까지 같은 문제만 같은 문제로 본다 (다른 노드의 같은 id 는 다른 문제)
    const probDay = tryKey;

    if (a.result === "wrong") {
      // 처음 틀린 한 번만 깎는다: 다시 도전하는 것은 손해가 없게 (T63)
      if (Date.parse(a.created_at) >= PENALTY_EFFECTIVE_MS && PENALTY_STAGES.has(a.stage) && !wrongBefore.has(probDay)) {
        push({ key: `wrong:${node}:${a.stage}:${a.problem_id}:${d}`, kind: "wrong", points: -POINTS.wrongPenalty, day: d, node_id: node });
      }
      wrongBefore.add(probDay);
    }
    if (isRight(a)) {
      const firstTry = !wrongBefore.has(probDay) && a.hint_level === 0;
      push({
        key: `correct:${node}:${a.problem_id}:${d}`,
        kind: firstTry ? "correct" : "effort",
        points: firstTry ? POINTS.correctFirstTry : POINTS.correctWithEffort,
        day: d,
        node_id: node,
      });
      const sKey = `${node}|${a.stage}|${d}`;
      if (n <= 2) stageOk.set(sKey, (stageOk.get(sKey) ?? new Set()).add(a.problem_id));
      if (n === 1 && a.hint_level === 0) stagePerfect.set(sKey, (stagePerfect.get(sKey) ?? new Set()).add(a.problem_id));
      const rule = passRules.get(node)?.[a.stage];
      if (tier !== null) {
        // 영재 트랙: 층 통과는 한 번만 (날짜와 무관, T11 §6)
        const gKey = `${node}|${tier}`;
        const set = (giftedSolved.get(gKey) ?? new Set<string>()).add(a.problem_id);
        giftedSolved.set(gKey, set);
        if (rule && set.size >= Math.max(1, rule.minCorrect)) {
          push({ key: `gifted_pass:${node}:${tier}`, kind: `gifted${tier}`, points: POINTS.giftedPassed[tier], day: d, node_id: node });
        }
      } else if (rule && a.stage !== "deepen" && (stageOk.get(sKey)?.size ?? 0) >= Math.max(1, rule.minCorrect)) {
        const perfect = (stagePerfect.get(sKey)?.size ?? 0) >= Math.max(1, rule.minCorrect);
        push({
          key: `stage:${node}:${a.stage}:${d}`,
          kind: perfect ? "stage_perfect" : "stage",
          points: POINTS.stagePassed,
          day: d,
          node_id: node,
        });
      }
    }

    // 자신감을 고른 기록 = 노드를 끝까지 마침
    if (a.confidence !== null) {
      const md = masteredDay.get(node);
      const isReview = md !== undefined && md < d;
      push({
        key: `${isReview ? "review" : "node"}:${node}:${d}`,
        kind: isReview ? "review" : "node",
        points: isReview ? POINTS.reviewCompleted : POINTS.nodeCompleted,
        day: d,
        node_id: node,
      });
    }
  }

  const today = localDay(now, TIME_ZONE);
  for (const p of progress) {
    if (p.status === "mastered" || p.status === "review") {
      push({ key: `mastered:${p.node_id}`, kind: "mastered", points: POINTS.mastered, day: masteredDay.get(p.node_id) ?? today, node_id: p.node_id });
    }
  }
  return out;
}

const CAP_FREE = new Set<EventKind>(["challenge", "goal", "unittest"]);

/**
 * 이미 받은 것은 빼고, 하루 상한을 넘는 것은 그날 더 주지 않는다.
 * 차감(wrong)은 지갑(받은 점수 합 − 쓴·대기 점수)이 0 아래로 내려가지 않을 만큼만 깎는다 (T63).
 * 깎을 것이 없으면 0점으로 기록해 나중에 다시 깎지 않는다.
 */
export function selectNewEvents(candidates: PointEvent[], existing: Pick<PointEvent, "key" | "day" | "points" | "kind">[], spentAndHeld = 0): PointEvent[] {
  const have = new Set(existing.map((e) => e.key));
  const dayTotal = new Map<string, number>();
  for (const e of existing) if (!CAP_FREE.has(e.kind) && e.points > 0) dayTotal.set(e.day, (dayTotal.get(e.day) ?? 0) + e.points);
  let wallet = existing.reduce((s, e) => s + e.points, 0) - spentAndHeld;
  const out: PointEvent[] = [];
  for (const c of candidates) {
    if (have.has(c.key)) continue;
    if (c.points < 0) {
      const cut = Math.min(-c.points, Math.max(0, wallet));
      wallet -= cut;
      have.add(c.key);
      out.push({ ...c, points: cut === 0 ? 0 : -cut });
      continue;
    }
    if (CAP_FREE.has(c.kind)) {
      // 단원 도전·오늘 목표 달성은 하루 상한에 넣지 않는다
      have.add(c.key);
      wallet += c.points;
      out.push(c);
      continue;
    }
    const total = dayTotal.get(c.day) ?? 0;
    if (total + c.points > POINTS.dailyCap) continue;
    dayTotal.set(c.day, total + c.points);
    have.add(c.key);
    wallet += c.points;
    out.push(c);
  }
  return out;
}

export type BadgeId =
  | "first-node"
  | "first-mastered"
  | "streak-7"
  | "stage-perfect"
  | "retry-10"
  | "review-5"
  | "deepen-first"
  | "thinker-5"
  | "summit"
  | "olympiad"
  | "team-week"
  | "together-conquer"
  | "words-1k"
  | "words-10k"
  | "words-50k"
  | `ch-${string}`;

/** 단원 배지 판정에 필요한 단원 도전 정보 */
export type ChallengeBadgeRule = { id: string; badgeId: string; problemIds: string[] };

/** 받을 만한 배지 (하루 상한과 무관하게 모든 후보 기준) */
export function earnedBadges(events: (Pick<PointEvent, "kind"> & { key?: string })[], challenges: ChallengeBadgeRule[] = []): BadgeId[] {
  const count = (...kinds: EventKind[]) => events.filter((e) => kinds.includes(e.kind)).length;
  const out: BadgeId[] = [];
  if (count("node", "review") >= 1) out.push("first-node");
  if (count("mastered") >= 1) out.push("first-mastered");
  if (count("streak7", "streak14", "streak30") >= 1) out.push("streak-7");
  if (count("stage_perfect") >= 1) out.push("stage-perfect");
  if (count("effort") >= 10) out.push("retry-10");
  if (count("review") >= 5) out.push("review-5");
  if (count("deepen") >= 1) out.push("deepen-first");
  if (count("gifted1") >= 5) out.push("thinker-5");
  if (count("gifted3", "gifted4") >= 1) out.push("summit");
  if (count("gifted4") >= 1) out.push("olympiad");
  const keys = new Set(events.map((e) => e.key));
  for (const c of challenges) {
    if (c.problemIds.length > 0 && c.problemIds.every((pid) => keys.has(`challenge:${c.id}:${pid}`))) out.push(c.badgeId as BadgeId);
  }
  return out;
}

/** earned = 받은 점수 합(레벨·XP, 차감해도 줄지 않음), deducted = 깎인 점수 합 */
export type Balance = { earned: number; deducted: number; spent: number; held: number; available: number };

export function balance(points: { points: number }[], requests: { cost: number; status: "pending" | "approved" | "declined" }[]): Balance {
  const earned = points.reduce((s, e) => s + Math.max(0, e.points), 0);
  const deducted = points.reduce((s, e) => s - Math.min(0, e.points), 0);
  const spent = requests.filter((r) => r.status === "approved").reduce((s, r) => s + r.cost, 0);
  const held = requests.filter((r) => r.status === "pending").reduce((s, r) => s + r.cost, 0);
  return { earned, deducted, spent, held, available: Math.max(0, earned - deducted - spent - held) };
}
