import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { Fraction, UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";
import { R, W, cmp, dec, div, mul, nums, sub } from "./tex-eval";

const test = loadUnitTest("m.m1.ut.statistics");
if (!test) throw new Error("자료의 정리와 해석 단원 평가 없음");

type Check = (p: UnitTestProblem) => Fraction | number;
const n = (f: Fraction) => {
  expect(f[1]).toBe(1);
  return f[0];
};
const ns = (p: UnitTestProblem) => nums(p.prompt).map(n);
const fs = (p: UnitTestProblem) => nums(p.prompt);
/** "자료 4, 8, 6, 10, 7의" 처럼 적힌 목록 (x 는 빼고) */
const list = (s: string) =>
  s
    .match(/(?:자료|기록이) ([\d, xy]+?)(?:의|에서|이야|에 두)/)![1]
    .split(", ")
    .filter((v) => v !== "x" && v !== "y")
    .map(Number);
const sum = (xs: number[]) => xs.reduce((s, v) => s + v, 0);
const mean = (xs: number[]) => R(sum(xs), xs.length);
const median = (xs: number[]): Fraction => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length;
  return m % 2 ? W(s[(m - 1) / 2]) : R(s[m / 2 - 1] + s[m / 2], 2);
};
/** 최빈값이 하나뿐이면 그 값, 아니면 null */
const uniqueMode = (xs: number[]) => {
  const counts = new Map<number, number>();
  for (const v of xs) counts.set(v, (counts.get(v) ?? 0) + 1);
  const top = Math.max(...counts.values());
  const modes = [...counts].filter(([, c]) => c === top).map(([v]) => v);
  return modes.length === 1 ? modes[0] : null;
};
const ratioAfter = (s: string, word: string) =>
  s
    .match(new RegExp(`${word} ([\\d : ]+?)(?:이고|이야|야)`))![1]
    .split(" : ")
    .map(Number);
const range = (a: number, b: number) =>
  Array.from({ length: b - a + 1 }, (_, i) => a + i);

const pattern: Check[] = [
  (p) => mean(list(p.prompt)),
  (p) => median(list(p.prompt)),
  (p) => {
    const m = uniqueMode(list(p.prompt));
    expect(m).not.toBeNull();
    return m!;
  },
  (p) => {
    const [N, k] = ns(p);
    return R(k, N);
  },
  (p) => {
    const [N, r] = fs(p);
    return mul(N, r);
  },
  (p) => {
    const [k, r] = fs(p);
    return div(k, r);
  },
  (p) => {
    const xs = list(p.prompt);
    const [, lo, hi] = [0, ...ns(p).slice(-2)];
    return xs.filter((v) => v >= lo && v < hi).length;
  },
  (p) => {
    const xs = list(p.prompt);
    const c = cmp(mean(xs), median(xs));
    return c > 0 ? 0 : c < 0 ? 1 : 2;
  },
  (p) => {
    const xs = list(p.prompt);
    const m = ns(p).at(-1)!;
    return m * (xs.length + 1) - sum(xs);
  },
  (p) => {
    // 작은 값부터 늘어놓은 자리(왼쪽 목록 끝과 오른쪽 목록 처음 사이)에 들어가는 x 를 찾는다
    const [left, right] = p.prompt
      .match(/자료 ([\d, ]+), x, ([\d, ]+)의/)!
      .slice(1)
      .map((t) => t.split(", ").map(Number));
    const m = fs(p).at(-1)!;
    const ok = range(left.at(-1)!, right[0]).filter(
      (x) => cmp(median([...left, x, ...right]), m) === 0,
    );
    expect(ok.length).toBe(1);
    return ok[0];
  },
  (p) => {
    const [n1, m1, n2, m2] = ns(p);
    return R(n1 * m1 + n2 * m2, n1 + n2);
  },
  (p) => {
    const [Na, ka, Nb, kb] = ns(p);
    const d = sub(R(ka, Na), R(kb, Nb));
    return R(Math.abs(d[0]), d[1]);
  },
  (p) => {
    const [N, , ...freq] = ns(p);
    return N - sum(freq);
  },
  (p) => {
    const [r1, k1, r2] = fs(p);
    return mul(div(k1, r1), r2);
  },
  (p) => mul(fs(p)[0], W(100)),
  (p) => {
    const [count, m, right, wrong] = ns(p);
    return R(count * m - wrong + right, count);
  },
  (p) => {
    const xs = list(p.prompt);
    const m = fs(p).at(-1)!;
    return range(1, 200).find((x) => cmp(median([...xs, x]), m) === 0)!;
  },
  (p) => {
    const N = ns(p)[0];
    const rows = [
      ...p.prompt.matchAll(/(\d+)분 이상 (\d+)분 미만 (x|\d+)명/g),
    ].map((m) => [Number(m[1]), Number(m[2]), m[3]] as const);
    const known = sum(
      rows.filter((r) => r[2] !== "x").map((r) => Number(r[2])),
    );
    const freq = rows.map((r) => (r[2] === "x" ? N - known : Number(r[2])));
    const lo = Number(p.prompt.match(/(\d+)분 이상인 학생/)![1]);
    const selected = sum(rows.flatMap((r, i) => (r[0] >= lo ? [freq[i]] : [])));
    return R(selected * 100, N);
  },
  (p) => {
    const N = ns(p)[0];
    const ratio = ratioAfter(p.prompt, "도수의 비가");
    return R(N * Math.max(...ratio), sum(ratio));
  },
  (p) => {
    const [ta, tb] = ratioAfter(p.prompt, "총합의 비가");
    const [fa, fb] = ratioAfter(p.prompt, "계급의 도수의 비가");
    return div(R(fb, tb), R(fa, ta));
  },
  (p) => {
    const base = list(p.prompt);
    const m = ns(p).at(-2)!;
    const mode = ns(p).at(-1)!;
    const ys: number[] = [];
    for (const x of range(1, 300))
      for (const y of range(x + 1, 300)) {
        const all = [...base, x, y];
        if (sum(all) === 5 * m && uniqueMode(all) === mode) ys.push(y);
      }
    expect(ys.length).toBe(1);
    return ys[0];
  },
  (p) => {
    const [N, ...rels] = fs(p);
    const a = rels.reduce((acc, r) => sub(acc, r), W(1));
    return mul(N, a);
  },
  (p) => {
    const [na, ma, total, M, nb] = ns(p);
    expect(na + nb).toBe(total);
    return R(M * total - ma * na, nb);
  },
  (p) => {
    const [count, m, med] = ns(p);
    // 서로 다른 자연수: 중앙값보다 작은 값들은 1, 2, …, 큰 값들은 중앙값 + 1, … 로 가장 작게
    const k = (count - 1) / 2;
    return (
      count * m - sum(range(1, k)) - med - sum(range(med + 1, med + k - 1))
    );
  },
  (p) => {
    const base = list(p.prompt);
    const [m, med] = ns(p).slice(-2);
    const s = 7 * m - sum(base);
    let best = 0;
    for (const x of range(1, s - 1)) {
      const y = s - x;
      if (x <= y && cmp(median([...base, x, y]), W(med)) === 0)
        best = Math.max(best, x * y);
    }
    return best;
  },
];

const checks: Record<string, Check> = {};
for (const r of [1, 2, 3])
  pattern.forEach(
    (c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c),
  );

function actual(p: UnitTestProblem): Fraction | number {
  if (p.answer.kind === "number") return dec(String(p.answer.value));
  if (p.answer.kind === "choice") return p.answer.correct[0];
  throw new Error(`${p.id} 정답 형식`);
}

describe("T93 중1 자료의 정리와 해석 단원 평가", () => {
  it("75문항 정답을 문장의 자료와 수로 정확히 다시 계산한다", () => {
    for (const p of allProblems(test)) {
      const check = checks[p.id];
      expect(check, p.id).toBeDefined();
      const want = check(p);
      if (p.answer.kind === "choice") expect(actual(p), p.id).toBe(want);
      else
        expect(actual(p), p.id).toEqual(
          typeof want === "number" ? W(want) : want,
        );
    }
    expect(Object.keys(checks).length).toBe(allProblems(test).length);
  });

  it("도수·사람 수를 묻는 답은 자연수다", () => {
    for (const p of allProblems(test)) {
      if (
        p.answer.kind !== "number" ||
        !/도수는 얼마일까|도수의 총합은/.test(p.prompt)
      )
        continue;
      expect(Number.isInteger(p.answer.value), p.id).toBe(true);
    }
  });

  it("풀이에 정답 값이 적혀 있다", () => {
    for (const p of allProblems(test)) {
      if (!p.solution || p.answer.kind !== "number") continue;
      expect(p.solution, p.id).toMatch(
        new RegExp(
          `(^|[^\\d.])${String(p.answer.value).replace(".", "\\.")}($|[^\\d.])`,
        ),
      );
    }
  });

  it("75문항을 채점 엔진이 모두 정답 처리한다", () => {
    for (const problem of allProblems(test))
      expect(grade(problem, correctResponse(problem)).status, problem.id).toBe(
        "correct",
      );
  });

  it("세 회와 기존 개념 학습의 지문이 띄어쓰기를 무시해도 겹치지 않는다", () => {
    const squash = (s: string) => s.replace(/\s+/g, "");
    const prompts = allProblems(test).map((p) => p.prompt);
    expect(new Set(prompts).size).toBe(prompts.length);
    const learned = new Set(
      loadAllNodes()
        .filter((nd) => test.nodes.includes(nd.id))
        .flatMap((nd) => Object.values(nd.stages).flatMap((s) => s.problems))
        .map((p) => squash(p.prompt)),
    );
    for (const problem of allProblems(test))
      expect(learned.has(squash(problem.prompt)), problem.id).toBe(false);
  });
});
