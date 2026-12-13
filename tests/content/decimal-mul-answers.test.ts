import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

/** T22 소수의 곱셈: 소수를 (정수, 소수점 아래 자릿수)로 바꿔 정수로만 계산해 정답을 다시 구한다. */
const IDS = ["m.e5.dmul.dec-whole", "m.e5.dmul.whole-dec", "m.e5.dmul.dec-dec", "m.e5.dmul.point-position"];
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
const wrong = (node: string, id: string) => (find(node, id).wrongAnswers ?? []).map((w) => w.value);

/** 소수 = n / 10^k (BigInt 로 정확히) */
type D = { n: bigint; k: number };
const B0 = BigInt(0), B1 = BigInt(1), B10 = BigInt(10);
const D = (s: string | number): D => {
  const [i, f = ""] = String(s).split(".");
  return { n: BigInt(i + f), k: f.length };
};
const mul = (...xs: (D | string | number)[]): D =>
  xs.map((x) => (typeof x === "object" ? x : D(x))).reduce((a, b) => ({ n: a.n * b.n, k: a.k + b.k }), { n: B1, k: 0 });
const add = (a: D, b: D): D => {
  const k = Math.max(a.k, b.k);
  return { n: a.n * B10 ** BigInt(k - a.k) + b.n * B10 ** BigInt(k - b.k), k };
};
const neg = (a: D): D => ({ n: -a.n, k: a.k });
/** 끝자리 0 을 지운 표준형 */
const simp = (a: D): D => {
  let { n, k } = a;
  while (k > 0 && n % B10 === B0) { n /= B10; k--; }
  return { n, k };
};
const str = (a: D) => {
  const { n, k } = simp(a);
  if (k === 0) return n.toString();
  const s = (n < B0 ? -n : n).toString().padStart(k + 1, "0");
  return `${n < B0 ? "-" : ""}${s.slice(0, -k)}.${s.slice(-k)}`;
};
const val = (a: D) => Number(str(a));
const places = (a: D) => simp(a).k;
const isInt = (a: D) => places(a) === 0;
const lt = (a: D, b: D) => { const c = add(a, neg(b)); return c.n < B0; };
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
function* perms<T>(xs: T[], k: number): Generator<T[]> {
  if (k === 0) { yield []; return; }
  for (let i = 0; i < xs.length; i++) for (const r of perms([...xs.slice(0, i), ...xs.slice(i + 1)], k - 1)) yield [xs[i], ...r];
}
/** "□.□ × □" 같은 틀에 숫자를 넣은 곱들 */
const fill = (fmt: string, digs: number[]) => {
  let s = fmt;
  for (const d of digs) s = s.replace("□", String(d));
  const [a, b] = s.split("×").map((t) => t.trim());
  return mul(a, b);
};
const extreme = (fmt: string, cards: number[], pick: "max" | "min") => {
  const k = (fmt.match(/□/g) ?? []).length;
  const xs = [...perms(cards, k)].map((p) => fill(fmt, p));
  return xs.reduce((a, b) => ((pick === "max" ? lt(a, b) : lt(b, a)) ? b : a));
};
/** 거듭 곱해 처음으로 조건을 만족하는 횟수 */
const firstPower = (start: D, f: string, ok: (x: D) => boolean) => {
  let x = start;
  for (let k = 1; k < 100; k++) { x = mul(x, f); if (ok(x)) return k; }
  return -1;
};

describe("1. (소수) × (자연수)", () => {
  const N = "m.e5.dmul.dec-whole";
  it("교과 문제", () => {
    expect(num(N, "c1")).toBe(val(mul("0.2", 3)));
    expect(num(N, "c2")).toBe(val(mul("0.4", 5)));
    expect(wrong(N, "c2")).toEqual([4 * 5]);
    expect(num(N, "c3")).toBe(7 * 3);
    expect(num(N, "p1")).toBe(val(mul("1.6", 3)));
    expect(wrong(N, "p1")).toEqual([16 * 3]);
    expect(num(N, "p2")).toBe(val(mul("2.35", 4)));
    expect(wrong(N, "p2")).toEqual([235 * 4]);
    expect(num(N, "r1")).toBe(val(mul("1.5", 4)));
    expect(num(N, "r2")).toBe(val(mul("0.75", 7)));
    expect(num(N, "r3")).toBe(val(mul("2.4", 5)));
    expect(wrong(N, "r3")).toEqual([24 * 5]);
    expect(num(N, "a1")).toBe(val(mul("3.08", 5)));
    expect(num(N, "a2")).toBe(val(mul(add(D("8.5"), D(-6)), 6)));
    expect(num(N, "a3")).toBe(val(mul("0.25", 8)));
    expect(num(N, "a4")).toBe(val(mul("3.7", 4)));
    expect(num(N, "a5")).toBe(val(mul("1.2", 3, 5)));
    expect(num(N, "d1")).toBe(val(mul("0.125", 8)));
    expect(num(N, "d2")).toBe(Math.max(...range(1, 100).filter((n) => lt(mul("2.6", n), D(20)))));
  });
  it("영재", () => {
    expect(num(N, "g1-1")).toBe(val(extreme("□.□ × □", [3, 6, 8], "max")));
    expect(num(N, "g1-2")).toBe(range(1, 100).find((n) => isInt(mul("0.7", n))));
    expect(num(N, "g1-3")).toBe(range(1, 100).find((n) => isInt(mul("1.25", n))));
    expect(num(N, "g2-1")).toBe(val(extreme("□.□□ × □", [2, 4, 5, 7], "min")));
    expect(num(N, "g2-2")).toBe(range(1, 30).filter((n) => isInt(mul("1.5", n))).length);
    expect(num(N, "g2-3")).toBe(range(1, 50).filter((n) => isInt(mul("0.6", n))).length);
    const digits = range(1, 9);
    const g31 = [...perms(digits, 3)].filter(([a, b, c]) => isInt(fill("□.□ × □", [a, b, c]))).length;
    expect(num(N, "g3-1")).toBe(g31);
    expect(num(N, "g3-2")).toBe(range(1, 100).filter((n) => isInt(mul("0.25", n))).length);
    expect(set(N, "g3-3")).toEqual(range(1, 100).filter((n) => isInt(mul("2.4", n)) && lt(mul("2.4", n), D(50))));
  });
});

describe("2. (자연수) × (소수)", () => {
  const N = "m.e5.dmul.whole-dec";
  it("교과 문제", () => {
    expect(num(N, "c1")).toBe(val(mul(6, "0.4")));
    expect(wrong(N, "c1")).toEqual([24]);
    expect(num(N, "c2")).toBe(val(mul(5, "0.7")));
    expect(num(N, "p1")).toBe(val(mul(12, "1.5")));
    expect(num(N, "p2")).toBe(val(mul(7, "2.06")));
    expect(wrong(N, "p2")).toEqual([7 * 206]);
    expect(num(N, "r1")).toBe(val(mul(3000, "0.6")));
    expect(num(N, "r2")).toBe(val(mul(60, "1.5")));
    expect(num(N, "r3")).toBe(val(mul(8, "0.35")));
    expect(num(N, "a1")).toBe(val(mul(25, "0.04")));
    expect(num(N, "a2")).toBe(val(mul(15, "2.4")));
    const a3 = find(N, "a3").answer;
    if (a3.kind !== "choice") throw new Error("a3");
    const prods = [mul(9, "0.8"), mul(9, "1.2"), mul(9, "0.99"), mul(9, 1)];
    expect(a3.correct).toEqual(prods.map((p, i) => (lt(p, D(9)) ? i : -1)).filter((i) => i >= 0));
    expect(num(N, "a4")).toBe(val(mul(48, "0.25")));
    expect(num(N, "a5")).toBe(val(mul(300, "0.35")));
    expect(num(N, "d1")).toBe(val(mul(1000, "0.007")));
    expect(num(N, "d2")).toBe(30 - val(mul(30, "0.4")));
  });
  it("영재", () => {
    expect(num(N, "g1-1")).toBe(val(mul(48, "0.125")));
    expect(num(N, "g1-2")).toBe(range(1, 100).find((n) => str(mul(n, "0.8")) === "12"));
    expect(num(N, "g1-3")).toBe(range(1, 40).filter((n) => isInt(mul(n, "0.3"))).length);
    expect(num(N, "g2-1")).toBe(val(extreme("□□ × 0.□", [3, 5, 8], "max")));
    expect(num(N, "g2-2")).toBe(range(1, 100).filter((n) => !lt(mul(n, "1.2"), D(30)) && lt(mul(n, "1.2"), D(40))).length);
    expect(num(N, "g2-3")).toBe(val(mul(50, "0.9", "0.9")));
    expect(num(N, "g3-1")).toBe(firstPower(D(100), "0.9", (x) => lt(x, D(50))));
    expect(num(N, "g3-2")).toBe(val(extreme("□□ × □.□", [1, 2, 4, 6], "max")));
    const pairs = range(1, 1000).flatMap((a) => range(1, 9).filter((t) => str(mul(a, `0.${t}`)) === "6"));
    expect(num(N, "g3-3")).toBe(pairs.length);
  });
});

describe("3. (소수) × (소수)", () => {
  const N = "m.e5.dmul.dec-dec";
  it("교과 문제", () => {
    expect(num(N, "c1")).toBe(val(mul("0.2", "0.4")));
    expect(wrong(N, "c1")).toEqual([0.8]);
    expect(num(N, "c2")).toBe(val(mul("0.5", "0.7")));
    expect(wrong(N, "c2")).toEqual([3.5]);
    expect(num(N, "p1")).toBe(val(mul("1.2", "0.34")));
    expect(wrong(N, "p1")).toEqual([4.08]); // 12 × 34 = 408 에 소수점을 한 자리만 덜 옮긴 값
    expect(num(N, "p2")).toBe(val(mul("2.5", "1.4")));
    expect(num(N, "r1")).toBe(val(mul("2.5", "1.8")));
    expect(num(N, "r2")).toBe(val(mul("0.8", "2.5")));
    expect(num(N, "r3")).toBe(val(mul("0.06", "12.5")));
    expect(num(N, "a1")).toBe(val(mul("0.6", "0.15")));
    expect(num(N, "a2")).toBe(val(mul("3.14", "2.5")));
    expect(num(N, "a3")).toBe(val(mul(add(D("4.7"), neg(D("1.5"))), "1.5")));
    expect(num(N, "a4")).toBe(val(mul("1.2", "0.8")));
    expect(num(N, "a5")).toBe(val(mul("0.4", "0.5", "0.6")));
    expect(num(N, "d1")).toBe(val(mul("0.9", "0.9", "0.9")));
    const tenths = range(1, 99).map((t) => D(`${Math.floor(t / 10)}.${t % 10}`));
    const ok = tenths.filter((x) => lt(mul("0.6", x), D("0.3")));
    expect(num(N, "d2")).toBe(val(ok[ok.length - 1]));
  });
  it("영재", () => {
    expect(num(N, "g1-1")).toBe(firstPower(D(1), "0.5", (x) => lt(x, D("0.01"))));
    expect(num(N, "g1-2")).toBe(val(extreme("□.□ × □.□", [2, 3, 4, 5], "max")));
    expect(num(N, "g1-3")).toBe(val(mul("1.1", "1.1", "1.1")));
    expect(num(N, "g2-1")).toBe(val(mul("1.111", "1.111")));
    let g22 = 0;
    for (const a of range(1, 9)) for (const b of range(1, 9)) if (lt(D("0.2"), mul(`0.${a}`, `0.${b}`))) g22++;
    expect(num(N, "g2-2")).toBe(g22);
    const sides = range(1, 99).map((t) => D(`${Math.floor(t / 10)}.${t % 10}`));
    const g23 = sides.filter((s) => str(add(mul(add(s, D("0.1")), add(s, D("0.1"))), neg(mul(s, s)))) === "0.41");
    expect(g23.map(val)).toEqual([num(N, "g2-3")]);
    let g31 = 0;
    for (const a of range(1, 9)) for (const b of range(1, 9)) for (const c of range(1, 9)) for (const e of range(1, 9))
      if (isInt(mul(`${a}.${b}`, `${c}.${e}`))) g31++;
    expect(num(N, "g3-1")).toBe(g31);
    expect(num(N, "g3-2")).toBe(firstPower(D(1), "1.2", (x) => lt(D(2), x)));
    const g33 = range(1, 29).map((t) => mul(D(`${Math.floor(t / 10)}.${t % 10}`), add(D(3), neg(D(`${Math.floor(t / 10)}.${t % 10}`)))));
    expect(num(N, "g3-3")).toBe(val(g33.reduce((a, b) => (lt(a, b) ? b : a))));
  });
});

describe("4. 곱의 소수점 위치", () => {
  const N = "m.e5.dmul.point-position";
  it("교과 문제", () => {
    expect(num(N, "c1")).toBe(val(mul("3.45", 10)));
    expect(wrong(N, "c1")).toEqual([val(mul("3.45", "0.1"))]);
    expect(num(N, "c2")).toBe(val(mul("3.45", 100)));
    expect(num(N, "c3")).toBe(val(mul(52, "0.01")));
    expect(wrong(N, "c3")).toEqual([52 * 100]);
    expect(37 * 52).toBe(1924);
    expect(num(N, "p1")).toBe(val(mul("3.7", "5.2")));
    expect(num(N, "p2")).toBe(val(mul("0.37", "0.52")));
    expect(num(N, "r1")).toBe(val(mul("0.35", 100)));
    expect(num(N, "r2")).toBe(val(mul(1000, "0.01")));
    expect(num(N, "r3")).toBe(val(mul("2.7", 1000)));
    expect(num(N, "a1")).toBe(val(mul("0.068", 1000)));
    expect(str(mul("4.5", String(num(N, "a2"))))).toBe("0.045");
    expect(wrong(N, "a2")).toEqual([100]);
    expect(45 * 23).toBe(1035);
    expect(num(N, "a3")).toBe(val(mul("0.45", "2.3")));
    expect(str(mul(String(num(N, "a4")), "0.1"))).toBe("7.2");
    expect(str(mul("1.8", "0.25"))).toBe("0.45");
    expect(num(N, "a5")).toBe(val(mul(18, "0.025")));
    expect(num(N, "d1")).toBe(val(mul(45, "0.1", "0.1")));
    expect(str(mul(String(num(N, "d2")), "0.001"))).toBe(str(mul("2.5", "0.6")));
  });
  it("영재", () => {
    expect(num(N, "g1-1")).toBe(val(mul("2.5", "0.04", 1000)));
    expect(str(mul(String(num(N, "g1-2")), "0.01", 100, "0.1"))).toBe("3.6");
    expect(str(mul("0.007", String(num(N, "g1-3"))))).toBe("70");
    expect(123 * 45).toBe(5535);
    expect(str(mul("1.23", String(num(N, "g2-1"))))).toBe("0.5535");
    // 소수 두 자리 × 소수 세 자리: 끝자리가 0 이 아닌 수끼리면 자릿수 합
    expect(num(N, "g2-2")).toBe(Math.max(places(mul("0.11", "0.111")), places(mul("0.25", "0.004"))));
    expect(num(N, "g2-3")).toBe(places(mul("1.5", "1.5", "1.5", "1.5")));
    expect(num(N, "g3-1")).toBe(places(mul(...Array(10).fill("0.2"))));
    expect(num(N, "g3-2")).toBe(places(mul("2.5", "0.4", "2.5", "0.4", "2.5", "0.4")));
    expect(num(N, "g3-3")).toBe(range(1, 1000).filter((n) => { const p = mul("0.04", n); return isInt(p) && !lt(p, D(1)) && !lt(D(10), p); }).length);
  });
});
