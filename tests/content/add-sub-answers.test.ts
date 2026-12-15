import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { STAGE_ORDER, type Fraction, type Problem } from "@/lib/content/types";
import { tierData } from "@/lib/learn/gifted";

/**
 * 분수 덧셈·뺄셈 노드 정답 검증 (T14 §3): 문제의 식을 컴퓨터로 다시 계산한다.
 * 문제를 고치면 아래 식도 함께 고친다.
 */
type Q = [number, number];
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const norm = ([n, d]: Q): Q => [n / gcd(n, d), d / gcd(n, d)];
const add = (a: Q, b: Q): Q => norm([a[0] * b[1] + b[0] * a[1], a[1] * b[1]]);
const sub = (a: Q, b: Q): Q => add(a, [-b[0], b[1]]);
const f = (n: number, d: number): Q => [n, d];
const m = (w: number, n: number, d: number): Q => [w * d + n, d];
const sum = (...xs: Q[]) => xs.reduce(add, [0, 1] as Q);
const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

function problems(nodeId: string): Map<string, Problem> {
  const n = loadNode(nodeId);
  const all = [...STAGE_ORDER.flatMap((s) => n.stages[s]?.problems ?? []), ...[1, 2, 3].flatMap((t) => tierData(n, t as 1 | 2 | 3)?.problems ?? [])];
  return new Map(all.map((p) => [p.id, p]));
}
function check(nodeId: string, table: Record<string, Q | number | number[]>) {
  const ps = problems(nodeId);
  for (const [id, want] of Object.entries(table)) {
    const p = ps.get(id);
    expect(p, `${nodeId} ${id}`).toBeDefined();
    const a = p!.answer;
    if (a.kind === "fraction") {
      expect(norm(a.value as Q), `${nodeId} ${id}`).toEqual(norm(want as Q));
      // 정답 분수는 기약분수로 저장 (대분수는 가분수 기약)
      if (a.requireSimplest) expect(gcd(a.value[0], a.value[1]), `${nodeId} ${id} 기약`).toBe(1);
    } else if (a.kind === "number") expect(a.value, `${nodeId} ${id}`).toBe(want);
    else if (a.kind === "number-set") expect([...a.values].sort((x, y) => x - y), `${nodeId} ${id}`).toEqual(want);
    else throw new Error(`${id} 확인 방법 없음`);
  }
}
/** 1/□ + 1/△ = 1/k (□ ≤ △) 의 □ 목록 */
const unitPairs = (k: number) => range(k + 1, 2 * k).filter((a) => (k * a) % (a - k) === 0);

describe("분모가 다른 진분수의 덧셈", () => {
  it("교과 단계", () =>
    check("m.e5.frac.add-proper", {
      c1: add(f(1, 2), f(1, 3)), c2: add(f(1, 4), f(1, 2)), c3: add(f(1, 3), f(1, 6)),
      p1: add(f(2, 3), f(1, 4)), p2: add(f(3, 4), f(2, 3)),
      r1: add(f(1, 2), f(1, 3)), r2: add(f(3, 5), f(1, 4)), r3: add(f(3, 4), f(5, 6)),
      a1: add(f(3, 10), f(1, 6)), a2: add(f(5, 8), f(1, 12)), a3: add(f(4, 9), f(5, 6)), a4: add(f(7, 12), f(3, 8)), a5: add(f(2, 5), f(3, 4)),
      d1: sum(f(1, 2), f(1, 3), f(1, 6))[0], d2: range(1, 3).find((x) => add(f(x, 4), f(1, 6)).join() === norm([11, 12]).join())!,
    }));
  it("영재 트랙", () =>
    check("m.e5.frac.add-proper", {
      "g1-1": sum(f(1, 2), f(1, 6), f(1, 12), f(1, 20)), "g1-2": unitPairs(3), "g1-3": Math.max(...range(1, 20).filter((x) => add(f(3, 4), f(x, 6))[0] < add(f(3, 4), f(x, 6))[1])),
      "g2-1": sum(...range(1, 9).map((k) => f(1, k * (k + 1)))), "g2-2": sub(f(1, 1), sum(f(1, 2), f(1, 3), f(1, 7)))[1], "g2-3": sum(f(1, 2), f(2, 3), f(3, 4), f(4, 5)),
      "g3-1": unitPairs(6).length, "g3-2": sum(...[1, 3, 5, 7, 9].map((k) => f(1, k * (k + 2)))),
    }));
});

describe("분모가 다른 대분수의 덧셈", () => {
  it("교과 단계", () =>
    check("m.e5.frac.add-mixed", {
      c1: add(m(1, 1, 4), m(2, 1, 3)), c2: add(m(2, 1, 4), m(1, 1, 2)), c3: add(m(1, 2, 3), m(1, 1, 6)),
      p1: add(m(1, 3, 4), m(2, 2, 3)), p2: add(m(2, 5, 6), m(1, 1, 2)),
      r1: add(m(1, 1, 2), m(1, 1, 4)), r2: add(m(2, 2, 5), m(1, 3, 4)), r3: add(m(3, 1, 3), m(2, 5, 6)),
      a1: add(m(1, 1, 6), m(2, 3, 8)), a2: add(m(2, 4, 5), m(1, 1, 2)), a3: add(m(3, 5, 9), m(1, 2, 3)), a4: add(m(1, 7, 10), m(2, 5, 6)), a5: add(m(4, 3, 4), m(3, 5, 12)),
      d1: sum(m(1, 1, 2), m(2, 1, 3), m(3, 1, 6))[0], d2: sub(m(4, 1, 4), m(1, 2, 3)),
    }));
  it("영재 트랙", () => {
    const right = sub(f(13, 2), add(m(1, 3, 5), m(1, 3, 5)));
    check("m.e5.frac.add-mixed", {
      "g1-1": sum(m(1, 1, 2), m(2, 1, 3), m(3, 1, 4)),
      "g1-2": Math.max(...range(1, 9).filter((x) => { const s = add(m(x, 1, 3), m(2, 3, 4)); return s[0] < 7 * s[1]; })),
      "g1-3": add(right, m(1, 3, 5)),
      "g2-1": add(m(5, 2, 3), m(2, 3, 5)), "g2-2": sum(...[2, 6, 12, 20, 30].map((d) => m(1, 1, d))),
      "g2-3": range(1, 9).flatMap((a) => range(1, 9).filter((b) => Math.floor(add(m(a, 3, 4), m(b, 1, 6))[0] / add(m(a, 3, 4), m(b, 1, 6))[1]) === 7)).length,
      "g3-1": sum(...range(1, 6).map((k) => m(k, 1, k * (k + 1)))),
      "g3-2": range(1, 9).flatMap((a) => range(1, 9).flatMap((b) => range(1, 9).filter((c) => sum(m(a, 1, 2), m(b, 1, 3), m(c, 1, 6)).join() === "10,1"))).length,
    });
  });
});

describe("분모가 다른 진분수의 뺄셈", () => {
  it("교과 단계", () =>
    check("m.e5.frac.sub-proper", {
      c1: sub(f(1, 2), f(1, 3)), c2: sub(f(3, 4), f(1, 2)), c3: sub(f(5, 6), f(1, 3)),
      p1: sub(f(3, 4), f(2, 3)), p2: sub(f(7, 8), f(5, 12)),
      r1: sub(f(3, 4), f(1, 3)), r2: sub(f(5, 6), f(3, 8)), r3: sub(f(4, 5), f(1, 2)),
      a1: sub(f(5, 6), f(3, 4)), a2: sub(f(7, 10), f(1, 4)), a3: sub(f(8, 9), f(5, 6)), a4: sub(f(11, 12), f(3, 8)), a5: sub(f(4, 5), f(2, 3)),
      d1: sub(sub(f(1, 2), f(1, 3)), f(1, 12)), d2: range(1, 5).find((x) => sub(f(x, 6), f(1, 4)).join() === norm([5, 12]).join())!,
    }));
  it("영재 트랙", () => {
    const x = sub(f(5, 6), f(1, 4));
    check("m.e5.frac.sub-proper", {
      "g1-1": add(sub(f(1, 2), f(1, 3)), sub(f(1, 4), f(1, 5))), "g1-2": range(1, 20).find((k) => sub(f(1, k), f(1, k + 1)).join() === "1,12")!, "g1-3": sub(x, f(1, 4)),
      "g2-1": sub(f(1, 1), sum(f(1, 2), f(1, 4), f(1, 8), f(1, 16))),
      "g2-2": range(1, 6).find((a) => range(1, 2).some((b) => sub(f(a, 7), f(b, 3)).join() === "1,21"))!,
      "g2-3": sum(f(1, 6), f(1, 12), f(1, 20), f(1, 30)),
      "g3-1": range(1, 200).filter((k) => k * (k + 1) < 100).length,
      "g3-2": sum(...range(0, 9).map((i) => f(1, (2 * i + 1) * (2 * i + 3)))),
    });
    expect(range(1, 50).every((k) => sub(f(1, k), f(1, k + 1)).join() === norm([1, k * (k + 1)]).join())).toBe(true);
  });
});

describe("분모가 다른 대분수의 뺄셈", () => {
  it("교과 단계", () =>
    check("m.e5.frac.sub-mixed", {
      c1: sub(m(3, 1, 2), m(1, 1, 3)), c2: sub(m(4, 3, 4), m(2, 1, 2)), c3: sub(m(5, 5, 6), m(3, 1, 3)),
      p1: sub(m(3, 1, 4), m(1, 1, 2)), p2: sub(m(5, 1, 3), m(2, 3, 4)),
      r1: sub(m(4, 1, 2), m(1, 2, 3)), r2: sub(m(6, 1, 4), m(2, 5, 6)), r3: sub(m(3, 2, 5), m(1, 3, 4)),
      a1: sub(m(4, 5, 8), m(1, 1, 6)), a2: sub(m(6, 1, 5), m(2, 1, 2)), a3: sub(m(5, 2, 9), m(3, 5, 6)), a4: sub(m(7, 1, 4), m(4, 2, 3)), a5: sub(m(3, 3, 10), m(1, 4, 15)),
      d1: sub(sub(f(5, 1), m(1, 2, 3)), m(1, 1, 6)),
      d2: range(1, 20).find((x) => { const r = sub(m(x, 1, 4), m(2, 2, 3)); return r[0] > 3 * r[1]; })!,
    }));
  it("영재 트랙", () => {
    const x = sub(m(7, 1, 6), m(2, 3, 4));
    check("m.e5.frac.sub-mixed", {
      "g1-1": sub(f(10, 1), sum(m(1, 1, 2), m(2, 1, 3), m(3, 1, 4))), "g1-2": sub(x, m(2, 3, 4)),
      "g1-3": range(1, 7).filter((k) => { const r = sub(m(5, k, 8), m(2, 3, 4)); return r[0] < 3 * r[1]; }).length,
      "g2-1": sub(m(5, 3, 4), m(1, 3, 5)),
      "g2-2": 3,
      "g2-3": sum(m(3, 1, 2), [-5, 3], m(2, 3, 4), [-11, 6]),
      "g3-1": sub(f(100, 1), sum(...range(1, 9).map((k) => m(1, 1, k * (k + 1))))),
      "g3-2": range(1, 9).flatMap((a) => range(1, 9).filter((b) => { const r = sub(m(a, 1, 2), m(b, 2, 3)); return r[0] > 0 && r[0] < r[1]; })).length,
    });
    // g2-2: 받아내림 때문에 자연수 부분 = □ − △ − 1
    for (const a of range(4, 9)) {
      const r = sub(m(a, 1, 3), m(a - 3, 3, 4));
      expect(Math.floor(r[0] / r[1])).toBe(2);
    }
  });
  it("카드 문제: 가장 큰·작은 대분수 (1, 3, 4, 5 중 세 장 / 2, 3, 5)", () => {
    const mixeds = (cards: number[]) =>
      cards.flatMap((w) => cards.flatMap((n) => cards.filter((d) => new Set([w, n, d]).size === 3 && n < d).map((d) => m(w, n, d))));
    const cmp = (a: Q, b: Q) => a[0] * b[1] - b[0] * a[1];
    const all = mixeds([1, 3, 4, 5]).sort(cmp);
    expect(norm(sub(all.at(-1)!, all[0]))).toEqual(norm(problems("m.e5.frac.sub-mixed").get("g2-1")!.answer.kind === "fraction" ? (problems("m.e5.frac.sub-mixed").get("g2-1")!.answer as { value: Fraction }).value : [0, 1]));
    const three = mixeds([2, 3, 5]).sort(cmp);
    const want = add(three.at(-1)!, three[0]);
    const got = problems("m.e5.frac.add-mixed").get("g2-1")!.answer as { value: Fraction };
    expect(norm(got.value as Q)).toEqual(want);
  });
});
