import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";

const test = loadUnitTest("m.e6.ut.graphs");
if (!test) throw new Error("여러 가지 그래프 단원 평가 없음");

/* ---------- 정확한 유리수 계산 ---------- */

type Q = [bigint, bigint];
const [B0, B1, B10] = [0, 1, 10].map(BigInt);
const gcd = (a: bigint, b: bigint): bigint => (b === B0 ? (a < B0 ? -a : a) : gcd(b, a % b));
const q = (n: bigint, d = B1): Q => {
  const g = gcd(n, d);
  return d < B0 ? [-n / g, -d / g] : [n / g, d / g];
};
const add = (a: Q, b: Q) => q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const sub = (a: Q, b: Q) => q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const mul = (a: Q, b: Q) => q(a[0] * b[0], a[1] * b[1]);
const div = (a: Q, b: Q) => q(a[0] * b[1], a[1] * b[0]);
const lt = (a: Q, b: Q) => a[0] * b[1] < b[0] * a[1];
const eq = (a: Q, b: Q) => a[0] === b[0] && a[1] === b[1];
const W = (n: number) => q(BigInt(n));
const HUNDRED = W(100);
function dec(s: string): Q {
  const [i, f = ""] = s.split(".");
  return q(BigInt(i + f), B10 ** BigInt(f.length));
}
const pct = (x: Q) => div(x, HUNDRED);
const toPct = (x: Q) => mul(x, HUNDRED);
const abs = (x: Q) => (x[0] < B0 ? q(-x[0], x[1]) : x);
/** 문장의 수 (연도 "2025년" 은 뺀다) */
const nums = (s: string) => (s.replace(/\d{4}년/g, "").match(/\d+(?:\.\d+)?/g) ?? []).map(dec);

/* ---------- 그래프 읽기 ---------- */

type Item = { label: string; percent: number; show?: boolean };
function items(p: UnitTestProblem): Item[] {
  const v = p.visual;
  if (!v || v.tool !== "percent-graph") throw new Error(`${p.id} 그래프 없음`);
  return (v.config as { items: Item[] }).items;
}
const pctOf = (p: UnitTestProblem, label: string) => {
  const it = items(p).find((x) => x.label === label);
  if (!it) throw new Error(`${p.id}: ${label}`);
  return W(it.percent);
};
/** 그래프에 보이는 백분율만으로 가려진 항목을 구한다 (100 에서 나머지를 뺀다) */
const hidden = (p: UnitTestProblem) => {
  const shown = items(p).filter((x) => x.show !== false);
  expect(items(p).length - shown.length, p.id).toBe(1);
  return sub(HUNDRED, shown.reduce((s, x) => add(s, W(x.percent)), W(0)));
};
const options = (p: UnitTestProblem) => {
  if (p.answer.kind !== "choice") throw new Error(p.id);
  return p.answer.options;
};
/** 보기 중 그래프에서 백분율이 가장 큰(작은) 항목 */
const pickExtreme = (dir: "max" | "min") => (p: UnitTestProblem) => {
  const ps = options(p).map((o) => pctOf(p, o));
  const best = ps.reduce((bi, x, i) => ((dir === "max" ? lt(ps[bi], x) : lt(x, ps[bi])) ? i : bi), 0);
  expect(ps.filter((x) => eq(x, ps[best])), p.id).toHaveLength(1);
  return best;
};
/** 조건을 만족하는 값 (0.5 단위 0~100 탐색) 이 하나뿐인지 */
function solve(ok: (x: Q) => boolean): Q {
  const hits = Array.from({ length: 201 }, (_, i) => q(BigInt(i), BigInt(2))).filter(ok);
  expect(hits).toHaveLength(1);
  return hits[0];
}

/** 그래프 종류별로 알맞은 쓰임 (교과서 기준) */
const USE: Record<string, (o: string) => boolean> = {
  ratio: (o) => o === "띠그래프" || o === "원그래프",
  change: (o) => o === "꺾은선그래프",
  compare: (o) => o === "막대그래프",
  map: (o) => o === "그림그래프",
};
const pickUse = (use: keyof typeof USE) => (p: UnitTestProblem) => {
  const hits = options(p).map((o, i) => [o, i] as const).filter(([o]) => USE[use](o));
  expect(hits, p.id).toHaveLength(1);
  return hits[0][1];
};

type Ctx = { v: Q[]; p: UnitTestProblem };
type Check = (c: Ctx) => Q | number;

/** 전체 n명(원) 중 한 항목 */
const countOf = (label: string): Check => ({ v, p }) => mul(v[0], pct(pctOf(p, label)));
const countDiff = (a: string, b: string): Check => ({ v, p }) => mul(v[0], pct(sub(pctOf(p, a), pctOf(p, b))));
const countSum = (a: string, b: string): Check => ({ v, p }) => mul(v[0], pct(add(pctOf(p, a), pctOf(p, b))));
/** 전체 길이 L 인 띠에서 r % */
const bandLen: Check = ({ v }) => mul(v[0], pct(v[1]));
/** n명이 전체의 r % → 전체 */
const total: Check = ({ v }) => div(v[0], pct(v[1]));
/** 전체 n 중 k → 백분율 */
const share: Check = ({ v }) => toPct(div(v[1], v[0]));
/** 막대그래프 → 띠 길이: (항목들…, 길이) 에서 i째 항목 */
const barToBand = (i: number): Check => ({ v }) => {
  const parts = v.slice(0, v.length - 1);
  const len = v[v.length - 1];
  return mul(len, div(parts[i], parts.reduce(add, W(0))));
};
/** 해마다 비교: (n1, r1, n2, r2) → |n2 r2 − n1 r1| */
const yearChange: Check = ({ v }) => abs(sub(mul(v[2], pct(v[3])), mul(v[0], pct(v[1]))));
/** 두 반 합치기: (n1, r1, n2, r2) → 백분율 */
const mergeClasses: Check = ({ v }) => toPct(div(add(mul(v[0], pct(v[1])), mul(v[2], pct(v[3]))), add(v[0], v[2])));
/** 비율·수 → 전체 바뀜: (r1, n1, r2, n2) */
const totalChange: Check = ({ v }) => abs(sub(div(v[3], pct(v[2])), div(v[1], pct(v[0]))));

const checks: Record<string, Check> = {
  // 1회
  "r1-01": ({ p }) => pctOf(p, "과일"),
  "r1-02": ({ p }) => hidden(p),
  "r1-03": ({ p }) => pickExtreme("min")(p),
  "r1-04": ({ p }) => pctOf(p, "버스"),
  "r1-05": ({ p }) => sub(pctOf(p, "걷기"), pctOf(p, "버스")),
  "r1-06": ({ p }) => pickUse("ratio")(p),
  "r1-07": share,
  "r1-08": () => HUNDRED,
  "r1-09": countOf("떡볶이"), "r1-10": countOf("자전거"), "r1-11": countDiff("과자", "빵"),
  "r1-12": bandLen, "r1-13": total,
  "r1-14": ({ v }) => {
    expect(add(add(v[1], v[2]), add(v[3], v[4]))).toEqual(v[0]);
    return toPct(div(v[1], v[0]));
  },
  "r1-15": ({ p }) => pickUse("change")(p),
  "r1-16": countSum("걷기", "버스"),
  "r1-17": barToBand(1),
  "r1-18": ({ v, p }) => mul(v[0], pct(hidden(p))),
  "r1-19": yearChange,
  "r1-20": ({ v }) => {
    const c = solve((x) => eq(add(add(mul(x, W(4)), mul(x, W(2))), x), v[v.length - 1]));
    return mul(c, W(4));
  },
  "r1-21": ({ v }) => {
    const small = solve((x) => eq(add(add(v[0], v[0]), mul(x, W(4))), HUNDRED));
    return mul(small, v[1]);
  },
  "r1-22": mergeClasses, "r1-23": yearChange, "r1-24": totalChange,
  "r1-25": ({ v }) => solve((b) => eq(add(add(add(b, v[0]), b), add(mul(b, W(2)), add(b, v[0]))), HUNDRED)),
  // 2회
  "r2-01": ({ p }) => pctOf(p, "피구"),
  "r2-02": ({ p }) => hidden(p),
  "r2-03": ({ p }) => pickExtreme("max")(p),
  "r2-04": ({ p }) => pctOf(p, "학용품"),
  "r2-05": ({ p }) => sub(pctOf(p, "저축"), pctOf(p, "학용품")),
  "r2-06": ({ p }) => pickUse("change")(p),
  "r2-07": share,
  "r2-08": ({ v }) => sub(HUNDRED, v.reduce(add, W(0))),
  "r2-09": countOf("축구"), "r2-10": countOf("간식"), "r2-11": countDiff("축구", "수영"),
  "r2-12": bandLen, "r2-13": total,
  "r2-14": ({ v }) => {
    expect(add(add(v[1], v[2]), add(v[3], v[4]))).toEqual(v[0]);
    return toPct(div(v[2], v[0]));
  },
  "r2-15": ({ p }) => pickUse("compare")(p),
  "r2-16": countSum("저축", "학용품"),
  "r2-17": barToBand(0),
  "r2-18": ({ v, p }) => mul(v[0], pct(hidden(p))),
  "r2-19": yearChange,
  "r2-20": ({ v }) => {
    const b = solve((x) => eq(add(add(mul(x, W(3)), x), x), v[v.length - 1]));
    return mul(b, W(3));
  },
  "r2-21": ({ v }) => {
    const small = solve((x) => eq(add(add(v[0], v[1]), mul(x, W(5))), HUNDRED));
    return mul(small, v[2]);
  },
  "r2-22": mergeClasses, "r2-23": yearChange, "r2-24": totalChange,
  "r2-25": ({ v }) => solve((b) => eq(add(add(add(b, v[0]), b), add(mul(b, W(2)), v[2])), HUNDRED)),
  // 3회
  "r3-01": ({ p }) => pctOf(p, "가을"),
  "r3-02": ({ p }) => hidden(p),
  "r3-03": ({ p }) => pickExtreme("max")(p),
  "r3-04": ({ p }) => pctOf(p, "과학"),
  "r3-05": ({ p }) => sub(pctOf(p, "동화"), pctOf(p, "역사")),
  "r3-06": ({ p }) => {
    // 비율 자료만 원그래프에 알맞다
    const hits = options(p).map((o, i) => [o, i] as const).filter(([o]) => o.includes("비율"));
    expect(hits).toHaveLength(1);
    return hits[0][1];
  },
  "r3-07": share,
  "r3-08": ({ v }) => sub(HUNDRED, v[0]),
  "r3-09": countOf("여름"), "r3-10": countOf("만화"), "r3-11": countDiff("봄", "겨울"),
  "r3-12": bandLen, "r3-13": total,
  "r3-14": ({ v }) => {
    expect(add(add(v[1], v[2]), add(v[3], v[4]))).toEqual(v[0]);
    return toPct(div(v[3], v[0]));
  },
  "r3-15": ({ p }) => pickUse("map")(p),
  "r3-16": countSum("과학", "역사"),
  "r3-17": barToBand(1),
  "r3-18": ({ v, p }) => mul(v[0], pct(hidden(p))),
  "r3-19": yearChange,
  "r3-20": ({ v }) => {
    const b = solve((x) => eq(add(add(mul(x, W(2)), x), mul(x, W(4))), v[v.length - 1]));
    return mul(b, W(4));
  },
  "r3-21": ({ v }) => {
    const small = solve((x) => eq(add(add(v[0], v[1]), mul(x, W(3))), HUNDRED));
    return mul(small, v[2]);
  },
  "r3-22": mergeClasses, "r3-23": yearChange, "r3-24": totalChange,
  "r3-25": ({ v }) => {
    const c = solve((x) => eq(add(add(mul(x, W(3)), mul(x, W(2))), add(x, v[v.length - 1])), HUNDRED));
    return mul(c, W(3));
  },
};

function actual(p: UnitTestProblem): Q | number {
  if (p.answer.kind === "number") return dec(String(p.answer.value));
  if (p.answer.kind === "choice") return p.answer.correct[0];
  throw new Error(`${p.id} 정답 형식`);
}

describe("T76 초6 여러 가지 그래프 단원 평가", () => {
  it("그래프의 백분율 합은 모두 100 % 다", () => {
    for (const p of allProblems(test)) {
      if (!p.visual) continue;
      expect(items(p).reduce((s, x) => s + x.percent, 0), p.id).toBe(100);
    }
  });

  it("75문항 정답을 그래프와 문장의 수로 정확히 다시 계산한다", () => {
    for (const p of allProblems(test)) {
      const check = checks[p.id];
      expect(check, p.id).toBeDefined();
      const want = check({ v: nums(p.prompt), p });
      const got = actual(p);
      if (p.answer.kind === "choice") expect(got, p.id).toBe(want);
      else expect(got, p.id).toEqual(typeof want === "number" ? W(want) : want);
    }
    expect(Object.keys(checks).length).toBe(allProblems(test).length);
  });

  it("가려진(?) 항목을 묻는 문제는 그 값을 그래프에 보여 주지 않는다", () => {
    for (const p of allProblems(test)) {
      if (!p.visual) continue;
      for (const it of items(p)) if (it.show === false) expect(p.prompt, p.id).not.toContain(`${it.percent} %`);
    }
  });

  it("75문항을 채점 엔진이 모두 정답 처리한다", () => {
    for (const problem of allProblems(test)) expect(grade(problem, correctResponse(problem)).status, problem.id).toBe("correct");
  });

  it("세 회와 기존 개념 학습의 지문이 겹치지 않는다", () => {
    const prompts = allProblems(test).map((p) => p.prompt);
    expect(new Set(prompts).size).toBe(prompts.length);
    const learned = new Set(
      loadAllNodes()
        .filter((nd) => test.nodes.includes(nd.id))
        .flatMap((nd) => Object.values(nd.stages).flatMap((s) => s.problems))
        .map((p) => p.prompt),
    );
    for (const problem of allProblems(test)) expect(learned.has(problem.prompt), problem.id).toBe(false);
  });
});
