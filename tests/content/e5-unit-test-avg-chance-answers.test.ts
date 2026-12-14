import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";

const test = loadUnitTest("m.e5.ut.avg-chance");
if (!test) throw new Error("평균과 가능성 단원 평가 없음");

/* ---------- 다시 계산하는 도구 ---------- */

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);
/** 평균. 초5 범위라 나누어떨어지지 않으면 오류 */
function avg(xs: number[]): number {
  if (sum(xs) % xs.length !== 0) throw new Error(`평균이 자연수가 아님: ${xs}`);
  return sum(xs) / xs.length;
}
function div(a: number, b: number): number {
  if (a % b !== 0) throw new Error(`나누어떨어지지 않음: ${a}÷${b}`);
  return a / b;
}
/** 가능성 말 표현 보기 번호: 불가능하다 → ~아닐 것 같다 → 반반이다 → ~일 것 같다 → 확실하다 */
function word(fav: number, total: number): number {
  if (fav === 0) return 0;
  if (fav === total) return 4;
  if (2 * fav === total) return 2;
  return 2 * fav < total ? 1 : 3;
}
/** 가능성 수 표현 보기 번호: 0, 1/2, 1 (그 밖이면 보기에 없으므로 오류) */
function numIdx(fav: number, total: number): number {
  const w = word(fav, total);
  if (w === 0) return 0;
  if (w === 2) return 1;
  if (w === 4) return 2;
  throw new Error(`0, 1/2, 1 이 아닌 가능성: ${fav}/${total}`);
}
const die = range(1, 6);
const count = <T>(xs: T[], pred: (x: T) => boolean) => xs.filter(pred).length;
const prob = <T>(xs: T[], pred: (x: T) => boolean) => count(xs, pred) / xs.length;
/** 빨강·파랑 주사위 36가지 */
const dice2 = die.flatMap((a) => die.map((b) => [a, b] as const));
/** 10원·50원·100원 동전 3개: 그림 면(true)인 동전 */
const coins = [10, 50, 100];
const coin3 = range(0, 7).map((m) => coins.map((_, i) => (m >> i) % 2 === 1));
function subsets(xs: number[], k: number): number[][] {
  if (k === 0) return [[]];
  return xs.flatMap((x, i) => subsets(xs.slice(i + 1), k - 1).map((s) => [x, ...s]));
}
/** 두 모둠의 한 사람당 평균 비교: 0 가, 1 나, 2 똑같다 */
const compare = (a: number, b: number) => (a > b ? 0 : a < b ? 1 : 2);
const argBy = (ps: number[], better: (x: number, y: number) => boolean) =>
  ps.reduce((best, p, i) => (better(p, ps[best]) ? i : best), 0);

/** 문제 문장의 자연수를 차례로 읽는다 */
const ints = (s: string) => (s.match(/\d+/g) ?? []).map(Number);

type Check = (n: number[], p: UnitTestProblem) => number;

/** 문제별로 문장의 수에서 정답을 다시 구한다 (보기 문제는 정답 보기 번호) */
const checks: Record<string, Check> = {
  // 1회
  "r1-01": (n) => avg(n),
  "r1-02": (n) => (expect(n[0]).toBe(n.length - 1), avg(n.slice(1))),
  "r1-03": (n) => div(n[1], n[0]),
  "r1-04": (n) => n[0] * n[1],
  "r1-05": (n) => word(n[0], n[0]),
  "r1-06": (n) => numIdx(count(die, (x) => x <= n[2]), 6),
  "r1-07": (n) => word(n[0], n[0] + n[1]),
  "r1-08": (n) => numIdx(0, n[0]),
  "r1-09": (n) => n[0] * n[1] - sum(n.slice(2)),
  "r1-10": (n) => compare(n[1] / n[0], n[3] / n[2]),
  "r1-11": (n) => div(n[0] * n[1] + n[3], n[2]),
  "r1-12": () => word(count(range(1, 10), (x) => 10 % x === 0), 10),
  "r1-13": () => argBy([prob(die, (x) => x % 2 === 0), 0, prob(die, (x) => x >= 2)], (x, y) => x > y),
  "r1-14": (n) => numIdx(n[2], n[0]),
  "r1-15": (n) => n[0] * n[1],
  "r1-16": (n) => n[2] * n[3] - n[0] * n[1],
  "r1-17": (n) => (expect(n[4]).toBe(n[0] + n[2]), div(n[0] * n[1] + n[2] * n[3], n[4])),
  "r1-18": (n) => div(n[3] * n[0] - n[2] + n[1], n[0]),
  "r1-19": (n) => div(n[0] * 4 + n[1] * 2, n[2]),
  "r1-20": () => {
    const cards = range(1, 12);
    const ps = [(x: number) => x % 3 === 0, (x: number) => x % 2 === 0, (x: number) => x < 13].map((f) => count(cards, f));
    return ps.findIndex((f) => 2 * f === cards.length);
  },
  "r1-21": (n) => n[0] * n[1] - sum(range(1, n[0] - 1)),
  "r1-22": (n) => count(dice2, ([a, b]) => a + b === n[2]),
  "r1-23": (n) => n[0] * n[1] - n[2] * (n[0] - 1) - (n[0] * n[1] - n[3] * (n[0] - 1)),
  "r1-24": (n) => count(subsets(range(n[0], n[1]), 3), (s) => sum(s) === n[2] * 3),
  "r1-25": () => numIdx(count(coin3, (h) => count(h, Boolean) >= 2), coin3.length),
  // 2회
  "r2-01": (n) => avg(n),
  "r2-02": (n) => (expect(n[0]).toBe(n.length - 1), avg(n.slice(1))),
  "r2-03": (n) => div(n[1], n[0]),
  "r2-04": (n) => n[0] * n[1],
  "r2-05": (n) => word(count(die, (x) => x <= n[2]), 6),
  "r2-06": () => numIdx(2, 2),
  "r2-07": (n) => word(n[1], n[0] + n[1]),
  "r2-08": () => numIdx(count(range(1, 8), (x) => x % 2 === 1), 8),
  "r2-09": (n) => n[0] * n[1] - sum(n.slice(2)),
  "r2-10": (n) => compare(n[1] / n[0], n[3] / n[2]),
  "r2-11": (n) => div(n[0] * n[1] + n[2], n[3]),
  "r2-12": () => word(count(range(1, 10), (x) => x % 2 === 0 || x % 3 === 0), 10),
  "r2-13": () => argBy([1 / 2, prob(die, (x) => x >= 5), prob(die, (x) => x >= 1 && x <= 6)], (x, y) => x < y),
  "r2-14": (n) => numIdx(0, n[0]),
  "r2-15": (n) => n[0] * n[1],
  "r2-16": (n) => n[0] * n[1] - n[2] * n[3],
  "r2-17": (n) => (expect(n[6]).toBe(n[1] + n[4]), div(n[1] * n[2] + n[4] * n[5], n[6])),
  "r2-18": (n) => div(n[3] * n[0] - n[2] + n[1], n[0]),
  "r2-19": (n) => div(n[0] * 3 + n[1] * 2, n[2]),
  "r2-20": (n) => {
    const add = n[0] - n[1];
    expect(word(n[0], n[0] + n[1] + add)).toBe(2);
    return add;
  },
  "r2-21": (n) => {
    const total = n[0] * n[1];
    // 가장 작은 수가 a 이면 나머지 합은 적어도 (a+1)+(a+2)+(a+3)
    return Math.max(...range(1, total).filter((a) => 4 * a + 6 <= total));
  },
  "r2-22": () => count(coin3, (h) => count(h, Boolean) === 1),
  "r2-23": (n) => n[3] * n[0] - n[1] * n[0],
  "r2-24": () => count(dice2, ([a, b]) => (a * b) % 2 === 0),
  "r2-25": (n) => count(subsets(range(n[0], n[1]), n[3]), (s) => sum(s) === n[4] * n[3]),
  // 3회
  "r3-01": (n) => avg(n),
  "r3-02": (n) => (expect(n[0]).toBe(n.length - 1), avg(n.slice(1))),
  "r3-03": (n) => div(n[1], n[0]),
  "r3-04": (n) => n[0] * n[1],
  "r3-05": (n) => word(count(die, (x) => x > n[2]), 6),
  "r3-06": (n) => numIdx(n[1], n[0] + n[1]),
  "r3-07": (n) => word(n[0], n[0] + n[1]),
  "r3-08": (n) => numIdx(n[0], n[0]),
  "r3-09": (n) => n[0] * n[1] - sum(n.slice(2)),
  "r3-10": (n) => compare(n[1] / n[0], n[3] / n[2]),
  "r3-11": (n) => (expect(n[4]).toBe(n[0] + 1), div(n[0] * n[1] + n[3], n[4])),
  "r3-12": () => word(count(range(1, 10), (x) => x % 4 === 0), 10),
  "r3-13": () => [prob(die, (x) => 4 % x === 0), prob(die, (x) => x % 5 === 0), prob(die, (x) => x < 10)].findIndex((p) => p === 1 / 2),
  "r3-14": () => numIdx(count(die, (x) => x % 2 === 0 || x % 2 === 1), 6),
  "r3-15": (n) => n[0] * n[1],
  "r3-16": (n) => n[2] * n[3] - n[0] * n[1],
  "r3-17": (n) => (expect(n[4]).toBe(n[0] + n[2]), div(n[0] * n[1] + n[2] * n[3], n[4])),
  "r3-18": (n) => div(n[3] * n[0] - n[2] + n[1], n[0]),
  "r3-19": (n) => (expect(n[4]).toBe(n[0] + n[2]), div(n[0] * n[1] + n[2] * n[3], n[4])),
  "r3-20": (n) => {
    const out = n[0] - n[1];
    expect(word(n[1], n[0] - out + n[1])).toBe(2);
    return out;
  },
  "r3-21": (n) => n[0] * n[1] - sum(range(1, n[0] - 1)),
  "r3-22": (n) => count(dice2, ([a, b]) => a + b >= n[2]),
  "r3-23": (n) => 2 * n[1] + 2 * n[2] - 3 * n[0],
  "r3-24": (n) => count(subsets(range(n[0], n[1]), n[3]), (s) => sum(s) === n[4] * n[3]),
  "r3-25": (n) => count(coin3, (h) => sum(coins.filter((_, i) => h[i])) >= n[n.length - 1]),
};

function actual(p: UnitTestProblem): number {
  if (p.answer.kind === "number") return p.answer.value;
  if (p.answer.kind === "choice") return p.answer.correct[0];
  throw new Error(`${p.id} 정답 형식`);
}

describe("T71 평균과 가능성 단원 평가", () => {
  it("75문항 정답을 문장의 수로 다시 계산한다", () => {
    for (const p of allProblems(test)) {
      const check = checks[p.id];
      expect(check, p.id).toBeDefined();
      expect(actual(p), p.id).toBe(check(ints(p.prompt), p));
    }
    expect(Object.keys(checks).length).toBe(allProblems(test).length);
  });

  it("가능성 보기는 늘 같은 순서다", () => {
    for (const p of allProblems(test)) {
      if (p.answer.kind !== "choice" || !/가능성을 (말|수)로 나타내 봐/.test(p.prompt)) continue;
      const opts = p.prompt.includes("말로")
        ? ["불가능하다", "~아닐 것 같다", "반반이다", "~일 것 같다", "확실하다"]
        : ["0", "1/2", "1"];
      expect(p.answer.options, p.id).toEqual(opts);
    }
  });

  it("주사위는 문장마다 1부터 6까지 눈이 있다고 밝힌다", () => {
    for (const p of allProblems(test)) {
      const text = [p.prompt, ...(p.answer.kind === "choice" ? p.answer.options : [])].join(" ");
      const dice = text.match(/주사위/g)?.length ?? 0;
      if (dice > 0) expect(text, p.id).toMatch(/1부터 6까지 눈이 있는/);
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
        .filter((n) => test.nodes.includes(n.id))
        .flatMap((n) => Object.values(n.stages).flatMap((s) => s.problems))
        .map((p) => p.prompt),
    );
    for (const problem of allProblems(test)) expect(learned.has(problem.prompt), problem.id).toBe(false);
  });
});
