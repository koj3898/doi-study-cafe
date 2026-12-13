import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/**
 * T52 중2 식의 계산: 정답을 문제 식에 넣어 양변이 여러 값에서 같은지(항등식인지) 확인하고,
 * 끝자리·나머지·자릿수 문제는 BigInt 로 직접 계산해 다시 구한다.
 */
const IDS = ["m.m2.expr.exponent", "m.m2.expr.monomial", "m.m2.expr.polynomial", "m.m2.expr.mixed"] as const;
const nodes = Object.fromEntries(IDS.map((id) => [id, loadNode(id)])) as Record<string, ConceptNode>;
const all = (n: ConceptNode): Problem[] => [...Object.values(n.stages).flatMap((s) => s.problems), ...(n.gifted?.tiers.flatMap((t) => t.problems) ?? [])];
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
const choice = (node: string, id: string) => {
  const a = find(node, id).answer;
  if (a.kind !== "choice") throw new Error(`${id} choice 아님`);
  return a.correct;
};
const wrong = (node: string, id: string) => (find(node, id).wrongAnswers ?? []).map((w) => w.value);

const PTS: [number, number][] = [[2, 3], [-1, 5], [0.5, -2], [3, -0.25], [-2.5, 1.5]];
/** f(x, y, k) 가 [좌변, 우변] 을 돌려준다. 정답 k 로 모든 점에서 같아야 한다. */
const identity = (node: string, id: string, f: (x: number, y: number, k: number) => [number, number]) => {
  const k = num(node, id);
  for (const [x, y] of PTS) {
    const [l, r] = f(x, y, k);
    expect(Math.abs(l - r), `${id} x=${x} y=${y}`).toBeLessThan(1e-9);
  }
};
const lastDigit = (b: number, e: number) => Number(BigInt(b) ** BigInt(e) % BigInt(10));
const PI = Math.PI;

describe("T52 지수법칙", () => {
  const N = IDS[0];
  it("지수 □ 를 2·3·5 의 거듭제곱 값으로 다시 확인한다", () => {
    expect(2 ** 3 * 2 ** 4).toBe(2 ** num(N, "c1"));
    expect((5 ** 2) ** 3).toBe(5 ** num(N, "c2"));
    expect(3 ** 8 / 3 ** 4).toBe(3 ** num(N, "c3"));
    identity(N, "p1", (x, _y, k) => [(2 * x) ** 3, k * x ** 3]);
    identity(N, "p2", (x, _y, k) => [x ** 3 / x ** 7, 1 / x ** k]);
    expect(2 ** 3 * 2 ** (100 / 20)).toBe(2 ** num(N, "r1"));
    expect(2 ** 10 * 2 ** 10 * 2 ** 10).toBe(2 ** num(N, "r2"));
    expect((2 ** 4 / 2) ** 3).toBe(2 ** num(N, "r3"));
    expect(choice(N, "a1")).toEqual([0]); // 3^2 × 3^5 = 3^7
    expect(wrong(N, "a1")).toEqual([1, 2]);
    expect(9 ** 4 / 27 ** 2).toBe(3 ** num(N, "a2"));
    expect(2 * 4 + 3 * 4).toBe(num(N, "a3"));
    expect(2 ** num(N, "a4") * 2 ** 3).toBe(64);
    expect(3 ** 4).toBe(num(N, "a5"));
    expect(2 ** 10 + 2 ** 10).toBe(2 ** num(N, "d1"));
    expect(3 ** 5 * 3).toBe(3 ** num(N, "d2"));
  });
  it("오답 연결은 그 실수로 실제 나오는 값이다", () => {
    expect(wrong(N, "c1")).toContain(3 * 4);
    expect(wrong(N, "c2")).toContain(2 + 3);
    expect(wrong(N, "c3")).toContain(8 / 4);
    expect(wrong(N, "r2")).toContain(10 + 3);
    expect(wrong(N, "a5")).toContain(3);
  });
  it("영재 문제", () => {
    expect(num(N, "g1-1")).toBe(lastDigit(2, 20));
    expect(num(N, "g1-2")).toBe(lastDigit(3, 15));
    expect(num(N, "g1-3")).toBe(lastDigit(7, 2026));
    const vals = [BigInt(2) ** BigInt(30), BigInt(3) ** BigInt(20), BigInt(5) ** BigInt(10)];
    const max = vals.reduce((a, b) => (a > b ? a : b));
    expect(choice(N, "g2-1")).toEqual([vals.indexOf(max)]);
    const x = num(N, "g2-2");
    expect(2 ** (x + 2) + 2 ** x).toBe(80);
    expect(4 * 4 ** 5).toBe(2 ** num(N, "g2-3"));
    expect((BigInt(2) ** BigInt(15) * BigInt(5) ** BigInt(12)).toString().length).toBe(num(N, "g3-1"));
    expect(Number(BigInt(3) ** BigInt(100) % BigInt(4))).toBe(num(N, "g3-2"));
    expect(Math.round(Math.cbrt(2 ** 12)) + Math.round(Math.sqrt(3 ** 6))).toBe(num(N, "g3-3"));
  });
});

describe("T52 단항식의 곱셈과 나눗셈", () => {
  const N = IDS[1];
  it("양변이 항등식이 되는지 확인한다", () => {
    identity(N, "c1", (x, _y, k) => [3 * x ** 2 * 4 * x ** 3, k * x ** 5]);
    expect(choice(N, "c2")).toEqual([0]); // 12a^5 ÷ 3a^2 = 4a^3
    expect(wrong(N, "c2")).toEqual([1]);
    identity(N, "c3", (x, _y, k) => [(-2 * x) ** 3, k * x ** 3]);
    identity(N, "p1", (a, _y, k) => [5 * a ** 2 * (-3 * a), k * a ** 3]);
    identity(N, "p2", (x, _y, k) => [(6 * x ** 4) / ((3 / 2) * x), k * x ** 3]);
    identity(N, "r1", (a, _y, k) => [3 * a * 2 * a * 4 * a, k * a ** 3]);
    identity(N, "r2", (x, y, k) => [(12 * x ** 2 * y) / (4 * x * y), k * x]);
    identity(N, "r3", (r, _y, k) => [PI * (2 * r) ** 2 * 3 * r, k * PI * r ** 3]);
    identity(N, "a1", (x, y, k) => [4 * x ** 2 * y * (-2 * x * y ** 3), k * x ** 3 * y ** 4]);
    identity(N, "a2", (a, b, k) => [(-3 * a ** 2 * b) ** 2 * 2 * a * b, k * a ** 5 * b ** 3]);
    identity(N, "a3", (x, _y, k) => [((12 * x ** 3) / (4 * x)) * 3 * x, k * x ** 3]);
    identity(N, "a4", (x, _y, k) => [(-2 * x) ** 3 / (4 * x ** 2), k * x]);
    identity(N, "a5", (a, b, k) => [k * a ** 3 * b ** 2 * 3 * a ** 2 * b, -12 * a ** 5 * b ** 3]);
    identity(N, "d1", (a, b, k) => [(((2 * a ** 2 * b) ** 3) / (-4 * a ** 3 * b) ** 2) * 6 * a * b, k * a * b ** 2]);
    // x^a y^3 ÷ x^2 y^b = x^4 y → a = 6, b = 2
    expect(num(N, "d2")).toBe(4 + 2 + (3 - 1));
  });
  it("오답 연결", () => {
    expect(wrong(N, "c3")).toEqual(expect.arrayContaining([8, -2]));
    expect(wrong(N, "p2")).toContain(6 * (3 / 2));
    expect(wrong(N, "r3")).toContain(2 * 3);
    expect(wrong(N, "a3")).toContain(12 / (4 * 3));
  });
  it("영재 문제", () => {
    identity(N, "g1-1", (a, _y, k) => [6 * (4 * a) ** 2, k * a ** 2]);
    identity(N, "g1-2", (x, y, k) => [(2 * 18 * x ** 3 * y ** 2) / (6 * x * y), k * x ** 2 * y]);
    identity(N, "g1-3", (a, b, k) => [(24 * a ** 4 * b ** 2) / (2 * a * 3 * a * b), k * a ** 2 * b]);
    identity(N, "g2-1", (x, y, k) => [(k * x ** 3 * y ** 3) / (-2 * x ** 2 * y), 3 * x * y ** 2]);
    // (ax^b)^3 = -27x^12: 정수 a, 자연수 b 완전 탐색
    const sols: number[] = [];
    for (let a = -10; a <= 10; a++) for (let b = 1; b <= 10; b++) if (a ** 3 === -27 && 3 * b === 12) sols.push(a + b);
    expect(sols).toEqual([num(N, "g2-2")]);
    identity(N, "g2-3", (x, _y, k) => [(x ** 2 * k * x ** 5) / (2 * x ** 3), 5 * x ** 4]);
    let s = 0;
    for (let n = 1; n <= 2027; n++) s += (-1) ** n;
    expect(s).toBe(num(N, "g3-1"));
    const s2: number[] = [];
    for (let a = 1; a <= 10; a++) for (let b = 1; b <= 10; b++) for (let c = 1; c <= 10; c++) if ((-2) ** b === -8 && a * b === 9 && b === c) s2.push(a + b + c);
    expect(s2).toEqual([num(N, "g3-2")]);
    const s3: number[] = [];
    for (let x = 1; x <= 20; x++) for (let y = 1; y <= 20; y++) if (x + 2 * y === 10 && x - 2 * y === 2) s3.push(x * y);
    expect(s3).toEqual([num(N, "g3-3")]);
  });
});

describe("T52 다항식의 덧셈과 뺄셈", () => {
  const N = IDS[2];
  it("양변이 항등식이 되는지 확인한다", () => {
    identity(N, "c1", (x, y, k) => [3 * x + 2 * y + (5 * x - 4 * y), 8 * x + k * y]);
    identity(N, "c2", (a, b, k) => [7 * a - 4 * b - (2 * a - 3 * b), 5 * a + k * b]);
    expect(choice(N, "c3")).toEqual([1]);
    identity(N, "p1", (x, _y, k) => [2 * x ** 2 - 3 * x + 1 - (x ** 2 - 5 * x + 4), x ** 2 + k * x - 3]);
    identity(N, "r1", (a, b, k) => [3 * a + 5 * b - (a + 2 * b), k * a + 3 * b]);
    identity(N, "r2", (x, _y, k) => [2 * (3 * x + 2 + (x + 4)), k * x + 12]);
    identity(N, "r3", (a, _y, k) => [5 * a - 2 - (a + 3), 4 * a + k]);
    identity(N, "a1", (x, y, k) => [2 * (3 * x - y) - 3 * (x - 2 * y), 3 * x + k * y]);
    identity(N, "a2", (x, _y, k) => [4 * x - (2 * x - (3 * x - 1)), k * x - 1]);
    identity(N, "a3", (x, _y, k) => [3 * x ** 2 + k * x - 4 + (2 * x ** 2 - x + 3), 5 * x ** 2 + 2 * x - 1]);
    identity(N, "a4", (x, _y, k) => {
      const orig = 4 * x ** 2 + x - 5 - (x ** 2 - 3 * x + 2);
      return [orig - (x ** 2 - 3 * x + 2), 2 * x ** 2 + k * x - 9];
    });
    identity(N, "a5", (x, _y, k) => [(x - 1) / 2 - (2 * x - 3) / 3, (-x + k) / 6]);
    identity(N, "d1", (x, _y, k) => {
      const A = x ** 2 - 2 * x + 3;
      const B = 2 * x ** 2 + x - 1;
      return [2 * A - (A - B), 3 * x ** 2 + k * x + 2];
    });
    // (ax²+3x−2) − (2x²−bx+5) = x²+7x+c → a=3, b=4, c=−7
    expect(num(N, "d2")).toBe(3 + 4 - 7);
  });
  it("오답 연결: 괄호 앞 − 를 첫 항에만 적용한 값", () => {
    expect(wrong(N, "c2")).toContain(-4 - 3);
    expect(wrong(N, "p1")).toContain(-3 - 5);
    expect(wrong(N, "r3")).toContain(-2 + 3);
    expect(wrong(N, "a1")).toContain(-2 - 6);
    expect(wrong(N, "a5")).toContain(-3 - 6);
  });
  it("영재 문제", () => {
    identity(N, "g1-1", (n, _y, k) => [2 * n - 1 + (2 * n + 1) + (2 * n + 3), k * n + 3]);
    for (let a = 1; a <= 9; a++) for (let b = 0; b <= 9; b++) expect(10 * a + b + (10 * b + a)).toBe(num(N, "g1-2") * (a + b));
    const diffs: number[] = [];
    for (let a = 1; a <= 9; a++) for (let b = 0; b < a; b++) diffs.push(10 * a + b - (10 * b + a));
    const gcd = (p: number, q: number): number => (q === 0 ? p : gcd(q, p % q));
    expect(diffs.reduce(gcd)).toBe(num(N, "g1-3"));
    identity(N, "g2-1", (x, _y, k) => {
      const B = x ** 2 + k * x + 3;
      const A = x ** 2 + 5 * x - 2 + B;
      return [A + B, 3 * x ** 2 - x + 4];
    });
    for (let n = 100; n <= 999; n++) {
      const a = Math.floor(n / 100);
      const c = n % 10;
      const rev = Number(String(n).split("").reverse().join(""));
      expect(n - rev).toBe(num(N, "g2-2") * (a - c));
    }
    let xc = 0;
    for (let n = 1; n <= 10; n++) xc += 2 * n;
    expect(xc).toBe(num(N, "g2-3"));
    let c = 0;
    for (let n = 1; n <= 100; n++) c += (n % 2 === 1 ? 1 : -1) * -n;
    expect(c).toBe(num(N, "g3-1"));
    identity(N, "g3-2", (x) => {
      const P = 3 * (2 * x ** 2 + x) - 2 * (x ** 2 - 3 * x + 1);
      return [P + 2 * (x ** 2 - 3 * x + 1) - 3 * (2 * x ** 2 + x), 0];
    });
    const P = (x: number) => 3 * (2 * x ** 2 + x) - 2 * (x ** 2 - 3 * x + 1);
    // x 의 계수 = (P(1) − P(−1)) / 2
    expect((P(1) - P(-1)) / 2).toBe(num(N, "g3-2"));
    expect((5 + 7 + 8) / 2).toBe(num(N, "g3-3"));
  });
});

describe("T52 혼합 계산", () => {
  const N = IDS[3];
  it("양변이 항등식이 되는지 확인한다", () => {
    identity(N, "c1", (x, _y, k) => [2 * x * (3 * x + 4), 6 * x ** 2 + k * x]);
    identity(N, "c2", (x, _y, k) => [(12 * x ** 3 + 6 * x ** 2) / (3 * x), 4 * x ** 2 + k * x]);
    identity(N, "c3", (a, _y, k) => [-3 * a * (2 * a - 5), -6 * a ** 2 + k * a]);
    identity(N, "p1", (x, y, k) => [(6 * x ** 2 * y - 9 * x * y ** 2) / ((3 / 2) * x * y), 4 * x + k * y]);
    identity(N, "p2", (x, _y, k) => [x * (x + 3) - 2 * x * (x - 1), -(x ** 2) + k * x]);
    identity(N, "r1", (a, _y, k) => [2 * a * (3 * a + 4), 6 * a ** 2 + k * a]);
    identity(N, "r2", (x, y, k) => [(12 * x ** 2 * y + 18 * x * y ** 2) / (3 * x * 2 * y), 2 * x + k * y]);
    identity(N, "r3", (x, y, k) => [4 * x * 3 * x - 4 * y ** 2, 12 * x ** 2 + k * y ** 2]);
    identity(N, "a1", (x, _y, k) => [3 * x * (2 * x + 1) - x * (4 * x - 5), 2 * x ** 2 + k * x]);
    identity(N, "a2", (a, b, k) => [(8 * a ** 2 * b - 4 * a * b ** 2) / (4 * a * b) + (6 * a ** 2 - 3 * a * b) / (3 * a), k * a - 2 * b]);
    expect(((2 ** 2 * -1 - 3 * 2 * (-1) ** 2) / (2 * -1))).toBe(num(N, "a3"));
    identity(N, "a4", (x, y, k) => [2 * x * (x - 3 * y) - (9 * x ** 3 * y - 6 * x ** 2 * y ** 2) / (3 * x * y), -(x ** 2) + k * x * y]);
    identity(N, "a5", (x, _y, k) => [(4 * x ** 2 + k * x) / ((2 / 3) * x), 6 * x - 9]);
    identity(N, "d1", (_x, b, k) => {
      const a = 2 * b;
      return [(a ** 2 * b + a * b ** 2) / (a * b), k * b];
    });
    identity(N, "d2", (x, _y, k) => {
      const orig = (3 * x ** 2 - 4 * x) * (-2 * x);
      return [orig * (-2 * x), k * x ** 4 - 16 * x ** 3];
    });
  });
  it("오답 연결", () => {
    expect(wrong(N, "c1")).toContain(4);
    expect(wrong(N, "c2")).toContain(6);
    expect(wrong(N, "p1")).toContain(-9 * (3 / 2));
    expect(wrong(N, "p2")).toContain(3 - 2);
    expect(wrong(N, "a4")).toContain(-6 - 2);
  });
  it("영재 문제", () => {
    identity(N, "g1-1", (x, y, k) => [5 * x * 4 * y - 2 * x * y, k * x * y]);
    identity(N, "g1-2", (r, _y, k) => [(18 * PI * r ** 3 + 27 * PI * r ** 2) / (PI * (3 * r) ** 2), 2 * r + k]);
    // x + y = 4, xy = 3 → x = 1, y = 3
    expect(1 ** 2 * 3 + 1 * 3 ** 2).toBe(num(N, "g1-3"));
    identity(N, "g2-1", (a, b) => {
      const c = a * b - 1.5;
      return [a * (b - c) + b * (c - a) + c * (a - b), num(N, "g2-1")];
    });
    { const x = -2; expect(((x ** 3 - 2 * x ** 2) / x ** 2) * 3 * x).toBe(num(N, "g2-2")); }
    identity(N, "g2-3", (a, b, k) => [(2 * a * (3 * a - 2 * b + 1)) / -a, k * a + 4 * b - 2]);
    let s = 0;
    for (let n = 1; n <= 50; n++) s += n * (n + 1) - (n - 1) * n;
    expect(s).toBe(num(N, "g3-1"));
    for (const x of [(-3 + Math.sqrt(29)) / 2, (-3 - Math.sqrt(29)) / 2]) {
      expect(Math.abs(4 * x * (x + 3) - 2 * x ** 2 - 6 * x - num(N, "g3-2"))).toBeLessThan(1e-9);
    }
    const sols: number[] = [];
    for (let a = -10; a <= 10; a++) for (let b = -10; b <= 10; b++) if (2 * a - b === 1 && 6 + b === 11) sols.push(a * b);
    expect(sols).toEqual([num(N, "g3-3")]);
  });
});
