import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";

/** T64 초5 2단원 약수와 배수 단원 평가: 75문항 정답을 완전 탐색으로 다시 구한다 (문제를 고치면 아래 식도 고칠 것) */
const test = loadUnitTest("m.e5.ut.divisors")!;
/** a 부터 b 까지 (b 포함) */
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const divs = (n: number) => range(1, n).filter((d) => n % d === 0);
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;

const CHECK: Record<string, () => number | number[] | undefined> = {
  "r1-01": () => divs(28),
  "r1-02": () => divs(36).length,
  "r1-03": () => range(1, 40 - 1).filter((n) => n % 6 === 0),
  "r1-04": () => range(1, 10000).filter((n) => n % 9 === 0)[5],
  "r1-05": () => gcd(36, 54),
  "r1-06": () => lcm(8, 14),
  "r1-07": () => divs(24).filter((d) => 40 % d === 0),
  "r1-08": () => [[4, 30], [6, 42], [8, 20], [5, 32]].flatMap(([a, b], k) => (a % b === 0 || b % a === 0 ? [k] : [])),
  "r1-09": () => gcd(gcd(36, 60), 84),
  "r1-10": () => lcm(lcm(6, 8), 10),
  "r1-11": () => Math.max(...range(1, 48).filter((n) => 48 % n === 0 && 72 % n === 0)),
  "r1-12": () => range(1, 1000).find((t) => t % 12 === 0 && t % 18 === 0),
  "r1-13": () => divs(60).filter((d) => d % 6 === 0).length,
  "r1-14": () => range(1, 120).filter((n) => n % 4 === 0 && n % 10 === 0).length,
  "r1-15": () => Math.max(...range(10, 99).filter((n) => n % 7 === 0)),
  "r1-16": () => (() => { const s = Math.max(...divs(48).filter((d) => 36 % d === 0)); return (48 / s) * (36 / s); })(),
  "r1-17": () => range(100, 999).find((n) => n % 6 === 1 && n % 8 === 1),
  "r1-18": () => Math.max(...range(1, 999).filter((n) => 62 % n === 2 && 77 % n === 5)),
  "r1-19": () => range(1, 10000).filter((b) => gcd(18, b) === 6 && lcm(18, b) === 72)[0],
  "r1-20": () => (() => { const s = range(1, 10000).find((n) => n % 6 === 0 && n % 10 === 0)!; return (s / 6) * (s / 10); })(),
  "r1-21": () => range(1, 30).filter((n) => divs(n).length === 3).length,
  "r1-22": () => range(1, 100).filter((n) => n % 4 === 0 || n % 6 === 0).length,
  "r1-23": () => range(1, 300).filter((t) => t % 4 === 0 && t % 6 === 0 && t % 10 === 0).length,
  "r1-24": () => range(1, 9999).find((n) => divs(n).length === 6),
  "r1-25": () => (() => { let c = 0; for (let a = 1; a <= 60; a++) for (let b = a; b <= 60; b++) if (gcd(a, b) === 6 && lcm(a, b) === 60) c++; return c; })(),
  "r2-01": () => divs(32),
  "r2-02": () => divs(48).length,
  "r2-03": () => range(1, 50 - 1).filter((n) => n % 7 === 0),
  "r2-04": () => range(1, 10000).filter((n) => n % 12 === 0)[7],
  "r2-05": () => gcd(42, 56),
  "r2-06": () => lcm(6, 15),
  "r2-07": () => divs(18).filter((d) => 45 % d === 0),
  "r2-08": () => [[6, 40], [4, 18], [7, 30], [9, 54]].flatMap(([a, b], k) => (a % b === 0 || b % a === 0 ? [k] : [])),
  "r2-09": () => gcd(gcd(24, 40), 56),
  "r2-10": () => lcm(lcm(4, 9), 12),
  "r2-11": () => Math.max(...range(1, 54).filter((n) => 54 % n === 0 && 90 % n === 0)),
  "r2-12": () => range(1, 1000).find((t) => t % 15 === 0 && t % 20 === 0),
  "r2-13": () => divs(72).filter((d) => d % 8 === 0).length,
  "r2-14": () => range(1, 150).filter((n) => n % 6 === 0 && n % 9 === 0).length,
  "r2-15": () => Math.max(...range(10, 99).filter((n) => n % 13 === 0)),
  "r2-16": () => (() => { const s = Math.max(...divs(60).filter((d) => 84 % d === 0)); return (60 / s) * (84 / s); })(),
  "r2-17": () => range(100, 999).find((n) => n % 5 === 2 && n % 7 === 2),
  "r2-18": () => Math.max(...range(1, 999).filter((n) => 75 % n === 3 && 100 % n === 4)),
  "r2-19": () => range(1, 10000).filter((b) => gcd(24, b) === 8 && lcm(24, b) === 96)[0],
  "r2-20": () => (() => { const s = range(1, 10000).find((n) => n % 8 === 0 && n % 12 === 0)!; return (s / 8) * (s / 12); })(),
  "r2-21": () => range(1, 100).filter((n) => divs(n).length === 3).length,
  "r2-22": () => range(1, 120).filter((n) => n % 6 === 0 || n % 9 === 0).length,
  "r2-23": () => range(1, 600).filter((t) => t % 6 === 0 && t % 8 === 0 && t % 9 === 0).length,
  "r2-24": () => range(1, 9999).find((n) => divs(n).length === 8),
  "r2-25": () => (() => { let c = 0; for (let a = 1; a <= 120; a++) for (let b = a; b <= 120; b++) if (gcd(a, b) === 4 && lcm(a, b) === 120) c++; return c; })(),
  "r3-01": () => divs(63),
  "r3-02": () => divs(64).length,
  "r3-03": () => range(1, 60 - 1).filter((n) => n % 8 === 0),
  "r3-04": () => range(1, 10000).filter((n) => n % 11 === 0)[6],
  "r3-05": () => gcd(48, 64),
  "r3-06": () => lcm(10, 25),
  "r3-07": () => divs(30).filter((d) => 75 % d === 0),
  "r3-08": () => [[5, 45], [8, 36], [6, 27], [12, 30]].flatMap(([a, b], k) => (a % b === 0 || b % a === 0 ? [k] : [])),
  "r3-09": () => gcd(gcd(30, 45), 75),
  "r3-10": () => lcm(lcm(5, 6), 8),
  "r3-11": () => Math.max(...range(1, 63).filter((n) => 63 % n === 0 && 84 % n === 0)),
  "r3-12": () => range(1, 1000).find((t) => t % 14 === 0 && t % 21 === 0),
  "r3-13": () => divs(90).filter((d) => d % 15 === 0).length,
  "r3-14": () => range(1, 200).filter((n) => n % 8 === 0 && n % 12 === 0).length,
  "r3-15": () => Math.max(...range(10, 99).filter((n) => n % 17 === 0)),
  "r3-16": () => (() => { const s = Math.max(...divs(72).filter((d) => 54 % d === 0)); return (72 / s) * (54 / s); })(),
  "r3-17": () => range(100, 999).find((n) => n % 9 === 4 && n % 12 === 4),
  "r3-18": () => Math.max(...range(1, 999).filter((n) => 100 % n === 4 && 130 % n === 10)),
  "r3-19": () => range(1, 10000).filter((b) => gcd(36, b) === 12 && lcm(36, b) === 180)[0],
  "r3-20": () => (() => { const s = range(1, 10000).find((n) => n % 9 === 0 && n % 15 === 0)!; return (s / 9) * (s / 15); })(),
  "r3-21": () => range(1, 150).filter((n) => divs(n).length === 3).length,
  "r3-22": () => range(1, 200).filter((n) => n % 8 === 0 || n % 12 === 0).length,
  "r3-23": () => range(1, 900).filter((t) => t % 10 === 0 && t % 12 === 0 && t % 15 === 0).length,
  "r3-24": () => range(1, 9999).find((n) => divs(n).length === 12),
  "r3-25": () => (() => { let c = 0; for (let a = 1; a <= 150; a++) for (let b = a; b <= 150; b++) if (gcd(a, b) === 5 && lcm(a, b) === 150) c++; return c; })(),
};

describe("T64 초5 약수와 배수 단원 평가", () => {
  it("모든 문항에 검증 식이 있다", () => {
    expect(allProblems(test).map((p) => p.id).sort()).toEqual(Object.keys(CHECK).sort());
  });

  it.each(allProblems(test).map((p) => [p.id, p] as const))("%s 정답 다시 구하기", (id, p) => {
    const want = CHECK[id]!();
    const a = p.answer;
    if (a.kind === "number") expect(a.value).toBe(want);
    else if (a.kind === "number-set") expect(a.values).toEqual(want);
    else if (a.kind === "choice") expect(a.correct).toEqual(want);
    else throw new Error("형식");
    expect(grade(p, correctResponse(p)).status).toBe("correct");
  });

  it("세 회의 문제가 서로 겹치지 않고, 개념 학습 문제와도 겹치지 않는다", () => {
    const keys = allProblems(test).map((p) => p.prompt + JSON.stringify(p.answer));
    expect(new Set(keys).size).toBe(keys.length);
    const learned = new Set(
      loadAllNodes()
        .filter((n) => test.nodes.includes(n.id))
        .flatMap((n) => [...Object.values(n.stages).flatMap((s) => s.problems), ...(n.gifted?.tiers ?? []).flatMap((t) => t.problems)])
        .map((p) => p.prompt),
    );
    for (const p of allProblems(test)) expect(learned.has(p.prompt), p.id).toBe(false);
  });
});
