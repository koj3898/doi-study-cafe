import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T19 수의 범위와 어림하기: 범위는 조건 함수로 완전 탐색하고, 어림은 정수 계산 함수로 다시 구한다. */
const IDS = ["m.e5.range.inequality", "m.e5.range.interval", "m.e5.round.updown", "m.e5.round.half", "m.e5.round.choose"];
const nodes = Object.fromEntries(IDS.map((id) => [id, loadNode(id)])) as Record<string, ConceptNode>;
const all = (n: ConceptNode): Problem[] => [
  ...Object.values(n.stages).flatMap((s) => s.problems),
  ...(n.gifted?.tiers.flatMap((t) => t.problems) ?? []),
];
const find = (node: string, id: string) => {
  const p = all(nodes[node]).find((x) => x.id === id);
  if (!p) throw new Error(`${node} ${id} 없음`);
  return p;
};
const num = (node: string, id: string) => {
  const a = find(node, id).answer;
  if (a.kind !== "number") throw new Error(`${id} number 아님`);
  return a.value;
};
const set = (node: string, id: string) => {
  const a = find(node, id).answer;
  if (a.kind !== "number-set") throw new Error(`${id} number-set 아님`);
  return [...a.values].sort((x, y) => x - y);
};
const choice = (node: string, id: string) => {
  const a = find(node, id).answer;
  if (a.kind !== "choice") throw new Error(`${id} choice 아님`);
  return a.correct;
};
const wrong = (node: string, id: string) => (find(node, id).wrongAnswers ?? []).map((w) => w.value);
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
const N1 = range(1, 10000);
const count = (p: (n: number) => boolean, xs = N1) => xs.filter(p).length;
const pick = (p: (n: number) => boolean, xs = N1) => xs.filter(p);
const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);
const digits = (n: number) => String(n).split("").map(Number);

// 어림: 소수는 10의 거듭제곱 배로 바꿔 정수로 계산한다 (unit = 10, 100, 0.1 …)
const scale = (x: number, unit: number) => Math.round(x / unit * 1e6) / 1e6;
const up = (x: number, unit: number) => Math.ceil(scale(x, unit)) * unit;
const down = (x: number, unit: number) => Math.floor(scale(x, unit)) * unit;
const half = (x: number, unit: number) => Math.floor(scale(x, unit) + 0.5) * unit;
const fix = (x: number) => Math.round(x * 1e6) / 1e6;

describe("이상과 이하, 초과와 미만", () => {
  const N = "m.e5.range.inequality";
  it("교과 문제", () => {
    expect(pick((n) => n >= 5 && n <= 9, range(0, 20))).toEqual(set(N, "c1"));
    const opts = [11, 12, 12.5, 9.9];
    expect(opts.map((x, i) => (x >= 12 ? i : -1)).filter((i) => i >= 0)).toEqual(choice(N, "c2"));
    expect(count((n) => n <= 20, range(1, 100))).toBe(num(N, "c3"));
    expect(pick((n) => n > 7 && n < 11, range(0, 20))).toEqual(set(N, "p1"));
    expect(choice(N, "p2")).toEqual([0]);
    expect([128, 130, 135.4, 129.9].filter((h) => h >= 130).length).toBe(num(N, "r1"));
    expect(Math.max(...pick((n) => n <= 15, range(1, 30)))).toBe(num(N, "r2"));
    expect(Math.max(...pick((n) => n < 6, range(1, 30)))).toBe(num(N, "r3"));
    expect(wrong(N, "r3")).toEqual([6]);
    expect(count((n) => n > 40 && n <= 50)).toBe(num(N, "a1"));
    expect(sum(pick((n) => n >= 25 && n < 31))).toBe(num(N, "a2"));
    expect(pick((n) => n % 3 === 0 && n > 10 && n < 20)).toEqual(set(N, "a3"));
    expect(range(1, 100).find((b) => count((n) => n <= b, range(1, 200)) === 8)).toBe(num(N, "a4"));
    expect(range(1, 100).find((a) => count((n) => n > a && n <= 18) === 5)).toBe(num(N, "a5"));
    expect(count((n) => n >= 30 && n < 70 && n % 2 === 0)).toBe(num(N, "d1"));
    expect(count((n) => n >= 10 && n <= 99 && n > 45)).toBe(num(N, "d2"));
  });
  it("영재 트랙", () => {
    expect(count((n) => n >= 10 && n < 50 && sum(digits(n)) === 7)).toBe(num(N, "g1-1"));
    expect(count((n) => n > 30 && n < 60 && n % 3 === 0)).toBe(num(N, "g1-2"));
    expect(count((n) => n <= 100 && String(n).includes("7"))).toBe(num(N, "g1-3"));
    expect(range(1, 39).filter((a) => count((n) => n >= a && n < 40) === a)).toEqual([num(N, "g2-1")]);
    expect(count((n) => n > 450 && n < 550 && new Set(digits(n)).size === 3)).toBe(num(N, "g2-2"));
    expect(range(1, 100).filter((b) => count((n) => n >= b && n < 2 * b) === 9)).toEqual([num(N, "g2-3")]);
    expect(count((n) => n > 20 && n <= 80 && n % 3 === 0 && (n % 10) % 2 === 1)).toBe(num(N, "g3-1"));
    // A 초과 B 미만 5개인 모든 (A, B) 에서 A 이상 B 이하 개수는 같다
    for (const a of range(1, 30)) expect(count((n) => n >= a && n <= a + 6)).toBe(num(N, "g3-2"));
    expect(count((n) => n <= 200 && n % 2 !== 0 && n % 3 !== 0)).toBe(num(N, "g3-3"));
  });
});

describe("수의 범위 나타내기와 활용", () => {
  const N = "m.e5.range.interval";
  it("교과 문제", () => {
    expect(pick((n) => n >= 20 && n < 24, range(1, 50))).toEqual(set(N, "c1"));
    expect(choice(N, "c2")).toEqual([0]);
    expect(count((n) => n > 18 && n <= 25)).toBe(num(N, "c3"));
    expect(count((n) => n >= 300 && n <= 400)).toBe(num(N, "p1"));
    expect([8, 11.9].every((x) => x >= 8 && x < 12) && !(12 < 12)).toBe(true);
    expect(choice(N, "p2")).toEqual([0]);
    expect([30, 32.5, 35, 35.1].filter((w) => w > 30 && w <= 35).length).toBe(num(N, "r1"));
    const fee = (w: number) => (w <= 2 ? 3000 : w <= 5 ? 4000 : 0);
    expect(fee(2)).toBe(num(N, "r2"));
    expect([79, 80, 85, 90, 89].filter((s) => s >= 80 && s < 90).length).toBe(num(N, "r3"));
    expect(pick((n) => n % 4 === 0 && n >= 20 && n <= 36)).toEqual(set(N, "a1"));
    expect(count((n) => n > 60 && n < 75 && n % 5 === 0)).toBe(num(N, "a2"));
    expect(count((n) => n >= 15 && n < 30 && n > 22 && n <= 40)).toBe(num(N, "a3"));
    expect(range(1, 19).find((b) => count((n) => n >= b && n < 20) === 6)).toBe(num(N, "a4"));
    expect(count((n) => n >= 7 && n < 13)).toBe(num(N, "a5"));
    expect(count((n) => n >= 1000 && n < 2000 && n % 10 === 0)).toBe(num(N, "d1"));
    expect(range(11, 100).find((b) => count((n) => n > 10 && n <= b) === 12)).toBe(num(N, "d2"));
  });
  it("영재 트랙", () => {
    expect(count((n) => (n >= 12 && n < 30) || (n > 20 && n <= 45))).toBe(num(N, "g1-1"));
    expect(pick((n) => n >= 25 && n <= 40 && n % 5 === 2)).toEqual(set(N, "g1-2"));
    expect(pick((n) => n >= 3 && n < 8 && n > 5 && n <= 10)).toEqual(set(N, "g1-3"));
    expect(count((n) => n >= 50 && n < 80 && n % 6 === 0)).toBe(num(N, "g2-1"));
    const fee = (w: number) => (w <= 1 ? 2500 : w <= 3 ? 3500 : w <= 5 ? 4500 : NaN);
    expect(sum([0.8, 2.9, 3, 4.2].map(fee))).toBe(num(N, "g2-2"));
    expect(range(1, 40).filter((b) => count((n) => n >= b && n <= b + 4 && n > 10 && n < 20) === 3)).toEqual(set(N, "g2-3"));
    expect(count((n) => n >= 40 && n < 70 && digits(n)[1] > digits(n)[0])).toBe(num(N, "g3-1"));
    const cards = [1, 3, 5, 7];
    const two = cards.flatMap((a) => cards.filter((b) => b !== a).map((b) => a * 10 + b));
    expect(two.filter((n) => n > 30 && n < 60).length).toBe(num(N, "g3-2"));
    expect(range(1, 100).filter((a) => sum(range(a, a + 4)) === 75)).toEqual([num(N, "g3-3")]);
  });
});

describe("올림과 버림", () => {
  const N = "m.e5.round.updown";
  it("교과 문제", () => {
    expect(up(3462, 100)).toBe(num(N, "c1"));
    expect(wrong(N, "c1")).toEqual([down(3462, 100)]);
    expect(down(3462, 100)).toBe(num(N, "c2"));
    expect(up(5700, 100)).toBe(num(N, "c3"));
    expect(fix(up(4.21, 0.1))).toBe(num(N, "p1"));
    expect(fix(down(4.21, 0.1))).toBe(wrong(N, "p1")[0]);
    expect(down(7.89, 1)).toBe(num(N, "p2"));
    expect(up(143, 10) / 10).toBe(num(N, "r1"));
    expect(down(287, 10) / 10).toBe(num(N, "r2"));
    expect(up(8350, 1000)).toBe(num(N, "r3"));
    expect(range(1, 1000).find((n) => up(n, 10) === 450)).toBe(num(N, "a1"));
    expect(Math.max(...pick((n) => down(n, 100) === 600))).toBe(num(N, "a2"));
    expect(count((n) => up(n, 100) === 3000)).toBe(num(N, "a3"));
    expect(down(39512, 1000)).toBe(num(N, "a4"));
    expect(Math.floor(100 / 7)).toBe(num(N, "a5"));
    expect(count((n) => down(n, 10) === 350 && up(n, 10) === 360)).toBe(num(N, "d1"));
    expect(Math.floor(5000 / 600)).toBe(num(N, "d2"));
  });
  it("영재 트랙", () => {
    expect(count((n) => up(n, 100) === 800 && down(n, 100) === 700)).toBe(num(N, "g1-1"));
    expect(up(2058, 100)).toBe(num(N, "g1-2"));
    expect(pick((n) => down(n, 10) === 40 && up(n, 10) === 40)).toEqual([num(N, "g1-3")]);
    expect(Math.max(...pick((n) => down(up(n, 10), 100) === 300))).toBe(num(N, "g2-1"));
    const students = pick((n) => Math.ceil(n / 45) === 6);
    expect(Math.max(...students) - Math.min(...students)).toBe(num(N, "g2-2"));
    expect(count((n) => n >= 1000 && n <= 9999 && up(n, 1000) === 5000 && sum(digits(n)) === 10)).toBe(num(N, "g2-3"));
    expect(count((n) => up(n, 10) - down(n, 10) === 10, range(1, 100))).toBe(num(N, "g3-1"));
    expect(count((n) => up(n, 100) === 2300 && down(n, 10) === 2250)).toBe(num(N, "g3-2"));
    expect(up(2340, 1000) + up(1580, 1000) - up(2340 + 1580, 1000)).toBe(num(N, "g3-3"));
  });
});

describe("반올림", () => {
  const N = "m.e5.round.half";
  it("교과 문제", () => {
    expect(half(2647, 100)).toBe(num(N, "c1"));
    expect(half(2651, 100)).toBe(num(N, "c2"));
    expect(fix(half(38.46, 0.1))).toBe(num(N, "c3"));
    expect(half(4449, 1000)).toBe(num(N, "p1"));
    expect(half(half(half(4449, 10), 100), 1000)).toBe(wrong(N, "p1")[0]); // 아래 자리부터 차례로 올린 실수
    expect(fix(half(6.95, 0.1))).toBe(num(N, "p2"));
    expect(half(382.6, 1)).toBe(num(N, "r1"));
    expect(half(24573, 1000)).toBe(num(N, "r2"));
    expect(fix(half(142.35, 0.1))).toBe(num(N, "r3"));
    expect(Math.min(...pick((n) => half(n, 10) === 70))).toBe(num(N, "a1"));
    expect(Math.max(...pick((n) => half(n, 10) === 70))).toBe(num(N, "a2"));
    expect(count((n) => half(n, 100) === 500)).toBe(num(N, "a3"));
    expect(pick((n) => half(n, 10) === 30 && up(n, 10) === 30)).toEqual(set(N, "a4"));
    expect(half(853, 10)).toBe(num(N, "a5"));
    expect(count((n) => n >= 1000 && half(n, 1000) === 7000 && n % 10 === 0)).toBe(num(N, "d1"));
    expect(count((n) => half(n, 10) === 50, range(1, 100))).toBe(num(N, "d2"));
  });
  it("영재 트랙", () => {
    expect(pick((n) => half(n, 10) === 120 && down(n, 10) === 120)).toEqual(set(N, "g1-1"));
    expect(pick((n) => n >= 100 && n <= 999 && new Set(digits(n)).size === 1 && half(n, 100) === 400)).toEqual([num(N, "g1-2")]);
    expect(range(1, 200).filter((t) => half(t / 10, 1) === 6).length).toBe(num(N, "g1-3"));
    expect(count((n) => half(n, 100) === 2500 && half(n, 10) === 2450)).toBe(num(N, "g2-1"));
    const four = pick((n) => n >= 1000 && n <= 9999 && half(n, 1000) === 3000);
    expect(Math.max(...four) - Math.min(...four)).toBe(num(N, "g2-2"));
    expect(count((n) => half(n, 10) === up(n, 10), range(1, 100))).toBe(num(N, "g2-3"));
    expect(count((n) => half(half(n, 10), 100) !== half(n, 100), range(100, 999))).toBe(num(N, "g3-1"));
    const cs = [3, 6, 0, 7];
    const perms: number[] = [];
    for (const a of cs) for (const b of cs) for (const c of cs) for (const d of cs)
      if (new Set([a, b, c, d]).size === 4 && a !== 0) perms.push(a * 1000 + b * 100 + c * 10 + d);
    expect(perms.filter((n) => half(n, 1000) === 7000).length).toBe(num(N, "g3-2"));
    expect(Math.max(...pick((n) => half(n, 10) === 30)) + Math.max(...pick((n) => half(n, 10) === 50))).toBe(num(N, "g3-3"));
  });
});

describe("어림하기의 활용", () => {
  const N = "m.e5.round.choose";
  it("교과 문제", () => {
    expect(choice(N, "c1")).toEqual([0]);
    expect(choice(N, "c2")).toEqual([0]);
    expect(choice(N, "c3")).toEqual([0]);
    expect(Math.ceil(130 / 45)).toBe(num(N, "p1"));
    expect(Math.floor(250 / 30)).toBe(num(N, "p2"));
    expect(down(2370, 1000)).toBe(num(N, "r1"));
    expect(Math.ceil(100 / 12)).toBe(num(N, "r2"));
    expect(half(42.195, 1)).toBe(num(N, "r3"));
    expect(up(263, 10) / 10).toBe(num(N, "a1"));
    expect(down(4.3, 1)).toBe(num(N, "a2"));
    expect(Math.ceil(100 / 24)).toBe(num(N, "a3"));
    expect(half(168, 10)).toBe(num(N, "a4"));
    expect(down(3480, 100) + down(2750, 100)).toBe(num(N, "a5"));
    expect(Math.floor(500 / 45)).toBe(num(N, "d1"));
    expect(Math.ceil(400 / 30)).toBe(num(N, "d2"));
  });
  it("영재 트랙", () => {
    expect(Math.ceil(37 / 8) * 8 - 37).toBe(num(N, "g1-1"));
    // 묶음 k 개 + 낱개로 10개 이상 사는 가장 싼 값 (완전 탐색)
    let best = Infinity;
    for (let k = 0; k <= 4; k++) for (let s = 0; s <= 10; s++) if (3 * k + s >= 10) best = Math.min(best, 5000 * k + 1800 * s);
    expect(best).toBe(num(N, "g1-2"));
    expect(Math.floor(100 / 12)).toBe(num(N, "g1-3"));
    expect(Math.floor((600 - 70 * 5) / 40)).toBe(num(N, "g2-1"));
    expect(Math.floor(250 / 12) * 1500).toBe(num(N, "g2-2"));
    expect(up(1500 * 23, 10000)).toBe(num(N, "g2-3"));
    // 남은 조각을 다시 쓰지 않으므로 가로·세로를 따로 올림한다 (다시 쓰면 넓이 하한 29장)
    expect(Math.ceil(250 / 40) * Math.ceil(180 / 40)).toBe(num(N, "g3-1"));
    expect(find(N, "g3-1").prompt).toContain("다시 쓰지 않아");
    expect(Math.ceil(30 / 8) * 8 - 30).toBe(num(N, "g3-2"));
    expect(count((n) => half(n, 100) === 1200 && up(n, 100) === 1200 && down(n, 10) === 1150)).toBe(num(N, "g3-3"));
  });
});
