import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";

const test = loadUnitTest("m.e6.ut.cuboid-volume");
if (!test) throw new Error("직육면체의 부피와 겉넓이 단원 평가 없음");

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
const mul = (...xs: Q[]) => xs.reduce((a, b) => q(a[0] * b[0], a[1] * b[1]));
const div = (a: Q, b: Q) => q(a[0] * b[1], a[1] * b[0]);
const lt = (a: Q, b: Q) => a[0] * b[1] < b[0] * a[1];
const eq = (a: Q, b: Q) => a[0] === b[0] && a[1] === b[1];
const W = (n: number) => q(BigInt(n));
function dec(s: string): Q {
  const [i, f = ""] = s.split(".");
  return q(BigInt(i + f), B10 ** BigInt(f.length));
}
const nums = (s: string) => (s.match(/\d+(?:\.\d+)?/g) ?? []).map(dec);
const CM3_PER_M3 = W(1000000);
const CM_PER_M = W(100);

/* ---------- 직육면체 ---------- */

const vol = (a: Q, b: Q, c: Q) => mul(a, b, c);
const surf = (a: Q, b: Q, c: Q) => mul(W(2), add(add(mul(a, b), mul(b, c)), mul(a, c)));
/** 1~200 중 조건을 만족하는 자연수 하나 */
function onlyNat(ok: (x: Q) => boolean): Q {
  const xs = Array.from({ length: 200 }, (_, i) => W(i + 1)).filter(ok);
  expect(xs).toHaveLength(1);
  return xs[0];
}
/** 부피가 v 인 자연수 직육면체 중 가장 작은 겉넓이 (완전 탐색) */
function minSurface(v: number): Q {
  let best: number | null = null;
  for (let a = 1; a <= v; a++)
    for (let b = a; b <= v; b++) {
      if (v % (a * b) !== 0) continue;
      const c = v / (a * b);
      if (c < b) continue;
      const s = 2 * (a * b + b * c + a * c);
      if (best === null || s < best) best = s;
    }
  return W(best!);
}
/** 쌓기나무 a×b×c 의 바깥을 칠했을 때 칠해진 면 수가 k 인 쌓기나무 개수 (하나씩 센다) */
function painted(a: number, b: number, c: number, k: number): Q {
  let n = 0;
  for (let x = 0; x < a; x++)
    for (let y = 0; y < b; y++)
      for (let z = 0; z < c; z++) {
        const faces = [x === 0, x === a - 1, y === 0, y === b - 1, z === 0, z === c - 1].filter(Boolean).length;
        if (faces === k) n++;
      }
  return W(n);
}
/** 보기의 부피를 cm³ 로 */
function optionVolume(o: string): Q {
  const v = nums(o);
  if (o.includes("한 모서리가")) return mul(vol(v[0], v[0], v[0]), CM3_PER_M3);
  if (o.includes("가로")) return mul(vol(v[0], v[1], v[2]), CM3_PER_M3);
  if (o.includes("cm³")) return v[0];
  if (o.includes("m³")) return mul(v[0], CM3_PER_M3);
  throw new Error(o);
}
const options = (p: UnitTestProblem) => {
  if (p.answer.kind !== "choice") throw new Error(p.id);
  return p.answer.options.map(optionVolume);
};
const only = (xs: boolean[]) => {
  expect(xs.filter(Boolean)).toHaveLength(1);
  return xs.indexOf(true);
};

type Ctx = { v: Q[]; p: UnitTestProblem };
type Check = (c: Ctx) => Q | number;

const V3: Check = ({ v }) => vol(v[0], v[1], v[2]);
const S3: Check = ({ v }) => surf(v[0], v[1], v[2]);
const cubeV: Check = ({ v }) => vol(v[0], v[0], v[0]);
const cubeS: Check = ({ v }) => surf(v[0], v[0], v[0]);
const toCm3: Check = ({ v }) => mul(v[0], CM3_PER_M3);
const toM3: Check = ({ v }) => div(v[0], CM3_PER_M3);
const stack: Check = ({ v }) => vol(v[1], v[2], v[3]);
const heightFromV: Check = ({ v }) => div(v[2], mul(v[0], v[1]));
const edgeFromS: Check = ({ v }) => onlyNat((s) => eq(surf(s, s, s), v[0]));
const edgeFromV: Check = ({ v }) => onlyNat((s) => eq(vol(s, s, s), v[0]));
const heightFromS: Check = ({ v }) => onlyNat((h) => eq(surf(v[0], v[1], h), v[2]));
/** 가로 m, 세로 cm, 높이 cm → m³ */
const mixedM3: Check = ({ v }) => vol(v[0], div(v[1], CM_PER_M), div(v[2], CM_PER_M));
const stone: Check = ({ v }) => vol(v[0], v[1], v[2]);
const fitCubes: Check = ({ v }) => vol(div(v[0], v[3]), div(v[1], v[3]), div(v[2], v[3]));
/** 뚜껑 없는 상자: 바닥 + 옆면 */
const openBox: Check = ({ v }) => sub(surf(v[0], v[1], v[2]), mul(v[0], v[1]));
/** 한 모서리 s 인 정육면체 n개를 한 줄로 */
const row: Check = ({ v }) => surf(mul(v[0], v[1]), v[0], v[0]);
const cutOut: Check = ({ v }) => sub(vol(v[0], v[1], v[2]), vol(v[3], v[4], v[5]));
/** 수조(m) ÷ 1분에 넣는 L: (가로, 세로, 높이, 1, 분당 L, 1, 1000) */
const fillMinutes: Check = ({ v }) => {
  const liters = div(mul(vol(v[0], v[1], v[2]), CM3_PER_M3), v[6]);
  return div(liters, v[4]);
};
const cubeVFromS: Check = ({ v }) => {
  const s = onlyNat((x) => eq(surf(x, x, x), v[0]));
  return vol(s, s, s);
};
const cubeSFromV: Check = ({ v }) => {
  const s = onlyNat((x) => eq(vol(x, x, x), v[0]));
  return surf(s, s, s);
};
const paintN = (k: number): Check => ({ v }) => painted(Number(v[1][0]), Number(v[2][0]), Number(v[3][0]), k);

const half = q(B1, BigInt(2));
const checks: Record<string, Check> = {
  // 1회
  "r1-01": V3, "r1-02": cubeV, "r1-03": S3, "r1-04": cubeS, "r1-05": toCm3, "r1-06": toM3, "r1-07": stack, "r1-08": V3,
  "r1-09": heightFromV, "r1-10": edgeFromS, "r1-11": edgeFromV, "r1-12": heightFromS, "r1-13": mixedM3, "r1-14": stone,
  "r1-15": ({ p }) => {
    const vs = options(p);
    return only(vs.map((x) => vs.every((y) => !lt(y, x)) && vs.filter((y) => eq(y, x)).length === 1));
  },
  "r1-16": fitCubes, "r1-17": openBox, "r1-18": row, "r1-19": cutOut, "r1-20": fillMinutes,
  "r1-21": cubeVFromS,
  "r1-22": ({ v }) => minSurface(Number(v[0][0])),
  "r1-23": ({ v }) => mul(v[0], v[1], half),
  "r1-24": paintN(0), "r1-25": paintN(2),
  // 2회
  "r2-01": V3, "r2-02": cubeV, "r2-03": S3, "r2-04": cubeS, "r2-05": toCm3, "r2-06": toM3, "r2-07": stack, "r2-08": V3,
  "r2-09": heightFromV, "r2-10": edgeFromS, "r2-11": edgeFromV, "r2-12": heightFromS, "r2-13": mixedM3, "r2-14": stone,
  "r2-15": ({ p }) => {
    const vs = options(p);
    return only(vs.map((x) => vs.every((y) => !lt(x, y)) && vs.filter((y) => eq(y, x)).length === 1));
  },
  "r2-16": fitCubes, "r2-17": openBox, "r2-18": row, "r2-19": cutOut, "r2-20": fillMinutes,
  "r2-21": cubeSFromV,
  "r2-22": ({ v }) => minSurface(Number(v[0][0])),
  "r2-23": ({ v }) => mul(v[0], half, v[1]),
  "r2-24": paintN(0), "r2-25": paintN(1),
  // 3회
  "r3-01": V3, "r3-02": cubeV, "r3-03": S3, "r3-04": cubeS, "r3-05": toCm3, "r3-06": toM3, "r3-07": stack, "r3-08": V3,
  "r3-09": heightFromV, "r3-10": edgeFromS, "r3-11": edgeFromV, "r3-12": heightFromS, "r3-13": mixedM3, "r3-14": stone,
  "r3-15": ({ v, p }) => only(options(p).map((x) => eq(x, mul(v[0], CM3_PER_M3)))),
  "r3-16": fitCubes, "r3-17": openBox, "r3-18": row, "r3-19": cutOut, "r3-20": fillMinutes,
  "r3-21": cubeVFromS,
  "r3-22": ({ v }) => minSurface(Number(v[0][0])),
  "r3-23": ({ v }) => mul(v[0], v[1], v[2]),
  "r3-24": paintN(0), "r3-25": paintN(2),
};

function actual(p: UnitTestProblem): Q | number {
  if (p.answer.kind === "number") return dec(String(p.answer.value));
  if (p.answer.kind === "choice") return p.answer.correct[0];
  throw new Error(`${p.id} 정답 형식`);
}

describe("T77 초6 직육면체의 부피와 겉넓이 단원 평가", () => {
  it("75문항 정답을 문장의 수로 정확히 다시 계산한다", () => {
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

  it("쌓기나무 색칠 개수는 안쪽·면·모서리·꼭짓점으로 나눈 합이 전체와 같다", () => {
    for (const [a, b, c] of [[5, 4, 3], [6, 4, 3], [5, 5, 4]]) {
      const total = [0, 1, 2, 3].reduce((s, k) => add(s, painted(a, b, c, k)), W(0));
      expect(total).toEqual(W(a * b * c));
      expect(painted(a, b, c, 3)).toEqual(W(8));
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
