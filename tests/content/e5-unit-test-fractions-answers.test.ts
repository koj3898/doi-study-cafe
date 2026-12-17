import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { grade } from "@/lib/engine/grade";
import type { UnitTest, UnitTestProblem } from "@/lib/content/types";
import { allProblems, correctResponse } from "./unit-test-helpers";

/**
 * T261 초5 4단원 약분과 통분, 5단원 분수의 덧셈과 뺄셈 단원 평가.
 * 문제 문장에 쓰인 수를 차례로 읽어(대분수·분수·자연수) 같은 번호 문제의 규칙대로 다시 계산하고, 완전 탐색으로 센다.
 * 문제를 고치면 아래 번호별 계산도 고칠 것.
 */
type Q = { n: number; d: number };
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;
const q = (n: number, d = 1): Q => {
  const g = gcd(n, d) || 1;
  return d < 0 ? { n: -n / g, d: -d / g } : { n: n / g, d: d / g };
};
const add = (x: Q, y: Q) => q(x.n * y.d + y.n * x.d, x.d * y.d);
const sub = (x: Q, y: Q) => q(x.n * y.d - y.n * x.d, x.d * y.d);
const mul = (x: Q, k: number) => q(x.n * k, x.d);
const lt = (x: Q, y: Q) => x.n * y.d < y.n * x.d;
const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

/** 문장 속 수: 대분수 → 분수, 분수는 [분자, 분모] 그대로, □ 분수는 분모만, 나머지 자연수 */
type Tok = { raw: [number, number]; v: Q };
function tokens(prompt: string): Tok[] {
  const out: Tok[] = [];
  const re = /(\d+)\\frac\{(\d+)\}\{(\d+)\}|\\frac\{(\d+)\}\{(\d+)\}|\\frac\{□\}\{(\d+)\}|(\d+)/g;
  for (const m of prompt.matchAll(re)) {
    if (m[1]) {
      const [w, n, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
      out.push({ raw: [w * d + n, d], v: q(w * d + n, d) });
    } else if (m[4]) out.push({ raw: [Number(m[4]), Number(m[5])], v: q(Number(m[4]), Number(m[5])) });
    else if (m[6]) out.push({ raw: [Number(m[6]), 1], v: q(Number(m[6])) });
    else out.push({ raw: [Number(m[7]), 1], v: q(Number(m[7])) });
  }
  return out;
}
const N = (t: Tok) => t.v.n / t.v.d;

type Want = { kind: "number"; value: number } | { kind: "value"; value: Q } | { kind: "exact"; value: [number, number] } | { kind: "choice"; index: number };
const num = (value: number): Want => ({ kind: "number", value });
const val = (value: Q): Want => ({ kind: "value", value });
const exact = (n: number, d: number): Want => ({ kind: "exact", value: [n, d] });
const pick = (index: number): Want => ({ kind: "choice", index });
/** 가장 큰 것의 번호, 둘이 같으면 "같다"(마지막 보기) */
const bigger = (x: Q, y: Q) => pick(lt(y, x) ? 0 : lt(x, y) ? 1 : 2);
const coprimeCount = (n: number, below = n) => range(1, below - 1).filter((x) => gcd(x, n) === 1).length;

const U4: Record<number, (t: Tok[]) => Want> = {
  1: ([c, f]) => exact((f!.raw[0] * N(c!)) / f!.raw[1], N(c!)),
  2: ([f]) => val(f!.v),
  3: ([f]) => num(f!.raw[0] / gcd(f!.raw[0], f!.raw[1])),
  4: ([f, g]) => num(lcm(f!.raw[1], g!.raw[1])),
  5: ([f, g]) => bigger(f!.v, g!.v),
  6: ([, f]) => num(range(2, f!.raw[0]).filter((k) => f!.raw[0] % k === 0 && f!.raw[1] % k === 0).length),
  7: ([d]) => num(coprimeCount(N(d!))),
  8: ([f, g]) => exact(f!.raw[0] * g!.raw[1], f!.raw[1] * g!.raw[1]),
  9: ([b, a]) => val(q(N(a!), N(b!))),
  10: (fs) => {
    const vs = fs.map((t) => t.v);
    return pick(vs.findIndex((v) => vs.every((w) => !lt(v, w))));
  },
  11: ([lo, hi, d]) => num(range(1, 2 * N(d!)).filter((x) => lt(lo!.v, q(x, N(d!))) && lt(q(x, N(d!)), hi!.v)).length),
  12: ([f, g]) => bigger(f!.v, g!.v),
  13: ([s, f]) => {
    const found = range(1, N(s!)).filter((x) => q(x, N(s!) - x).n === f!.v.n && q(x, N(s!) - x).d === f!.v.d);
    return exact(found[0]!, N(s!) - found[0]!);
  },
  14: ([f]) => num(range(10, 99).filter((d) => (d * f!.v.n) % f!.v.d === 0).length),
  15: ([f, g]) => {
    const L = lcm(f!.raw[1], g!.raw[1]);
    return num((f!.raw[0] * L) / f!.raw[1] + (g!.raw[0] * L) / g!.raw[1]);
  },
  16: ([f, diff]) => {
    const found = range(1, 500).filter((d) => range(1, d - 1).some((n) => d - n === N(diff!) && q(n, d).n === f!.v.n && q(n, d).d === f!.v.d));
    return exact(found[0]! - N(diff!), found[0]!);
  },
  17: (fs) => num(fs.reduce((L, t) => lcm(L, t.raw[1]), 1)),
  18: ([f, plus]) => num(range(1, 500).find((k) => q(f!.raw[0] + N(plus!), f!.raw[1] + k).n === f!.v.n && q(f!.raw[0] + N(plus!), f!.raw[1] + k).d === f!.v.d)!),
  19: ([lo, hi, n]) => num(range(1, 500).filter((d) => lt(lo!.v, q(N(n!), d)) && lt(q(N(n!), d), hi!.v)).length),
  20: ([b, c]) => num(range(1, N(b!) - 1).filter((x) => q(x, N(b!)).d === N(c!)).length),
  21: ([d]) => num(coprimeCount(N(d!))),
  22: ([f]) => num(range(1, 9).flatMap((d) => range(1, 9).map((n) => q(n, d))).filter((v) => v.n === f!.v.n && v.d === f!.v.d).length),
  23: ([lo, hi, d]) => num(range(1, N(d!) - 1).filter((x) => gcd(x, N(d!)) === 1 && lt(lo!.v, q(x, N(d!))) && lt(q(x, N(d!)), hi!.v)).length),
  24: ([, n]) => num(new Set(range(2, N(n!)).flatMap((d) => range(1, d - 1).map((x) => { const v = q(x, d); return `${v.n}/${v.d}`; }))).size),
  25: ([s]) => num(range(1, N(s!) - 1).filter((x) => x < N(s!) - x && gcd(x, N(s!) - x) === 1).length),
};

const sumAll = (ts: Tok[]) => ts.reduce((s, t) => add(s, t.v), q(0));
const U5: Record<number, (t: Tok[], p: string) => Want> = {
  1: (t) => val(sumAll(t)),
  2: (t) => val(sumAll(t)),
  3: ([a, b]) => val(sub(a!.v, b!.v)),
  4: (t) => val(sumAll(t)),
  5: (t) => val(sumAll(t)),
  6: ([a, b]) => val(sub(a!.v, b!.v)),
  7: ([a, b]) => val(sub(a!.v, b!.v)),
  8: ([a, b]) => val(sub(a!.v, b!.v)),
  9: (t) => val(sumAll(t)),
  10: ([a, b]) => val(sub(a!.v, b!.v)),
  11: ([a, b]) => val(sub(b!.v, a!.v)),
  12: (t) => val(sumAll(t)),
  13: ([a, b]) => val(lt(a!.v, b!.v) ? sub(b!.v, a!.v) : sub(a!.v, b!.v)),
  14: (t) => val(sumAll(t)),
  // 식 순서대로 기호를 읽어 계산
  15: (t, p) => {
    const ops = p.split("$")[1]!.match(/[+-]/g)!;
    return val(ops.reduce((v, op, i) => (op === "+" ? add(v, t[i + 1]!.v) : sub(v, t[i + 1]!.v)), t[0]!.v));
  },
  16: ([a, b, c]) => val(sub(add(a!.v, b!.v), c!.v)),
  17: ([a, b]) => val(sub(sub(b!.v, a!.v), a!.v)),
  18: ([a, b]) => val(mul(add(a!.v, b!.v), 2)),
  19: (t, p) => {
    const [d, f, g] = t;
    const right = p.includes("} - ") ? sub(f!.v, g!.v) : add(f!.v, g!.v);
    return num(Math.max(...range(1, 200).filter((x) => lt(q(x, N(d!)), right))));
  },
  20: ([a, ov]) => val(sub(mul(a!.v, 2), ov!.v)),
  21: (t) => val(sumAll(t)),
  // a, b 를 완전 탐색 (b 는 넉넉히)
  22: (t) => {
    const f = t[t.length - 1]!.v;
    let c = 0;
    for (const a of range(1, 100)) for (const b of range(a + 1, 2000)) if (add(q(1, a), q(1, b)).n === f.n && add(q(1, a), q(1, b)).d === f.d) c++;
    return num(c);
  },
  23: ([d, f, g]) => num(Math.min(...range(1, 200).filter((x) => lt(add(f!.v, g!.v), q(x, N(d!)))))),
  24: (t) => val(sumAll(t)),
  25: ([n]) => val(range(1, N(n!) - 1).reduce((s, k) => add(s, q(k, N(n!))), q(0))),
};

function check(test: UnitTest, rules: Record<number, (t: Tok[], p: string) => Want>) {
  for (const round of test.rounds) {
    round.problems.forEach((p: UnitTestProblem, i) => {
      // 5단원 1~15·21·24 번 계산 문제는 문장 앞의 "다음을 계산해 봐" 같은 말에 수가 없다
      const ts = tokens(p.prompt.replace(/\(대분수로 답해 줘\.\)/, ""));
      const want = rules[i + 1]!(ts, p.prompt);
      const a = p.answer;
      if (want.kind === "number") expect(a, p.id).toEqual({ kind: "number", value: want.value });
      else if (want.kind === "choice") expect(a.kind === "choice" && a.correct, p.id).toEqual([want.index]);
      else if (want.kind === "exact") expect(a.kind === "fraction" && !a.acceptEquivalent && a.value, p.id).toEqual(want.value);
      else {
        if (a.kind === "number") expect(q(a.value), p.id).toEqual(want.value);
        else {
          expect(a.kind, p.id).toBe("fraction");
          if (a.kind !== "fraction") return;
          expect(q(a.value[0], a.value[1]), p.id).toEqual(want.value);
          expect(a.acceptEquivalent && a.requireSimplest, p.id).toBe(true);
          // 1 보다 크면 대분수 칸을 연다
          expect(Boolean(a.mixed), p.id).toBe(want.value.n > want.value.d);
        }
      }
    });
  }
}

function common(test: UnitTest) {
  it("75문항을 채점 엔진이 모두 정답 처리한다", () => {
    for (const problem of allProblems(test)) expect(grade(problem, correctResponse(problem)).status, problem.id).toBe("correct");
  });
  it("세 회와 기존 개념 학습의 지문이 겹치지 않는다", () => {
    const prompts = allProblems(test).map((p) => p.prompt);
    expect(new Set(prompts).size).toBe(prompts.length);
    const learned = new Set(loadAllNodes().filter((n) => test.nodes.includes(n.id)).flatMap((n) => Object.values(n.stages).flatMap((s) => s.problems)).map((p) => p.prompt));
    for (const problem of allProblems(test)) expect(learned.has(problem.prompt), problem.id).toBe(false);
  });
}

describe("T261 초5 4단원 약분과 통분 단원 평가", () => {
  const test = loadUnitTest("m.e5.ut.frac-simplify")!;
  it("75문항을 문장 속 수로 다시 계산한다", () => check(test, U4));
  it("4단원 개념 노드 네 개를 모두 익혀야 열린다", () => {
    expect(test.nodes).toEqual(["m.e5.frac.equivalent", "m.e5.frac.simplify", "m.e5.frac.common-denominator", "m.e5.frac.compare"]);
  });
  common(test);
});

describe("T261 초5 5단원 분수의 덧셈과 뺄셈 단원 평가", () => {
  const test = loadUnitTest("m.e5.ut.frac-add-sub")!;
  it("75문항을 문장 속 수로 다시 계산한다", () => check(test, U5));
  it("5단원 개념 노드 네 개를 모두 익혀야 열린다", () => {
    expect(test.nodes).toEqual(["m.e5.frac.add-proper", "m.e5.frac.add-mixed", "m.e5.frac.sub-proper", "m.e5.frac.sub-mixed"]);
  });
  common(test);
});
