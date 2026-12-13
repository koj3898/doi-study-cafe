import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, boxNums, calc, correctResponse, firstLineExpr, joinExpr, opSeqs, perms, withOneParen } from "./unit-test-helpers";

/** T64 초5 1단원 자연수의 혼합 계산 단원 평가: 75문항 정답을 컴퓨터로 다시 구한다 */
const test = loadUnitTest("m.e5.ut.mixed-calc")!;

/** 문장제: 이야기를 식으로 옮긴 것 (문장을 고치면 식도 고칠 것) */
const WORD: Record<string, number | null> = {
  "r1-10": calc("12 × 6 ÷ 8"),
  "r1-11": calc("5000 − 850 × 3"),
  "r1-12": calc("1800 ÷ 3 + 1500"),
  "r1-15": calc("34 − 12 + 9 − 15"),
  "r1-17": calc("(45 + (45 + 15)) × 7"),
  "r1-18": calc("(24 × 6 − 18) ÷ 9"),
  // 잘못: □ + 6 − 18 = 30
  "r1-20": (() => {
    const x = [...Array(1000).keys()].find((n) => calc(`${n} + 6 − 18`) === 30)!;
    return calc(`${x} × 6 − 18`);
  })(),
  "r2-10": calc("96 ÷ 4 ÷ 6"),
  "r2-11": calc("1200 × 2 + 700 × 3"),
  "r2-12": calc("9 × 8 − 15"),
  "r2-15": calc("85 − 28 + 36 − 47"),
  // 4상자 값으로 5상자: 15상자 = 3묶음
  "r2-17": calc("3000 × 4 × (15 ÷ 5)"),
  "r2-18": calc("50000 − (2500 × 4 + 2500 × 2 × 2)"),
  // 잘못: □ × 4 − 9 = 87
  "r2-20": (() => {
    const x = [...Array(1000).keys()].find((n) => calc(`${n} × 4 − 9`) === 87)!;
    return calc(`${x} ÷ 4 + 9`);
  })(),
  "r3-10": calc("12 × 5 ÷ 15"),
  "r3-11": Math.floor((10000 - 1500 * 4) / 800),
  "r3-12": calc("45 × 3 + 27"),
  "r3-15": calc("52 − 17 + 25 − 38"),
  "r3-17": calc("(130 − 14 × 9) ÷ 4"),
  "r3-18": calc("28 ÷ 4 × 3 + 2"),
  // 잘못: (□ + 15) × 3 = 126
  "r3-20": (() => {
    const x = [...Array(1000).keys()].find((n) => calc(`(${n} + 15) × 3`) === 126)!;
    return calc(`(${x} − 15) ÷ 3`);
  })(),
};

const lines = (p: UnitTestProblem) => p.prompt.split("\n").filter(Boolean);
const target = (p: UnitTestProblem) => Number(p.prompt.split("\n")[0].split("=")[1]);

/** 문제 하나의 정답을 다시 구한다 */
function solve(p: UnitTestProblem): number | number[] {
  const pr = p.prompt;
  if (p.id in WORD) return WORD[p.id]!;
  const m = pr.match(/^(.*) [을를] 계산해 봐\.$/);
  if (m) return calc(m[1])!;
  if (pr.includes("+, −, ×, ÷ 중 하나씩")) {
    const nums = boxNums(pr);
    return opSeqs(["+", "−", "×", "÷"], nums.length - 1).filter((ops) => calc(joinExpr(nums, ops)) === target(p)).length;
  }
  if (pr.includes("+ 또는 × 를")) {
    const nums = boxNums(pr);
    return new Set(opSeqs(["+", "×"], nums.length - 1).map((ops) => calc(joinExpr(nums, ops)))).size;
  }
  if (pr.includes("괄호 ( ) 를 한 쌍")) {
    const e = firstLineExpr(pr);
    const nums = e.match(/\d+/g)!.map(Number);
    const ops = e.match(/[+−×÷]/g)!;
    const vals = withOneParen(nums, ops).map(calc).filter((v): v is number => v !== null);
    if (pr.includes("가장 큰 값")) return Math.max(...vals);
    const base = calc(e)!;
    expect(target(p)).toBe(base);
    return vals.filter((v) => v !== base).length;
  }
  if (pr.startsWith("숫자 카드")) {
    const cards = pr.match(/숫자 카드 ([\d, ]+)/)![1].split(",").map((s) => Number(s.trim()));
    const form = lines(p)[1];
    const vals = perms(cards)
      .map((c) => {
        let k = 0;
        return calc(form.replace(/□/g, () => String(c[k++])));
      })
      .filter((v): v is number => v !== null);
    return pr.includes("가장 클") ? Math.max(...vals) : Math.min(...vals);
  }
  if (pr.includes("□ 안에 알맞은 수")) {
    const form = firstLineExpr(pr);
    const xs = [...Array(2000).keys()].filter((x) => calc(form.replace("□", String(x))) === target(p));
    expect(xs, p.id).toHaveLength(1);
    return xs[0];
  }
  if (p.answer.kind === "choice") {
    const vals = p.answer.options.map(calc);
    if (pr.includes("가장 큰 식")) {
      const max = Math.max(...vals.map((v) => v ?? -1));
      return vals.flatMap((v, i) => (v === max ? [i] : []));
    }
    const t = Number(pr.match(/계산 결과가 (\d+)/)![1]);
    const base = pr.match(/^(.*) 에 괄호를/)?.[1];
    // 괄호 넣기 문제: 보기는 원래 식에 괄호만 넣은 것이어야 한다
    if (base) for (const o of p.answer.options) expect(o.replace(/[()]/g, "").replace(/\s+/g, " ").trim(), `${p.id} ${o}`).toBe(base);
    return vals.flatMap((v, i) => (v === t ? [i] : []));
  }
  throw new Error(`검증 방법이 없는 문제: ${p.id}`);
}

describe("T64 초5 자연수의 혼합 계산 단원 평가", () => {
  it("25문항 × 3회, 단원 노드 5개", () => {
    expect(test.rounds.map((r) => r.problems.length)).toEqual([25, 25, 25]);
    expect(test.nodes).toHaveLength(5);
  });

  it.each(allProblems(test).map((p) => [p.id, p] as const))("%s 정답 다시 계산", (_id, p) => {
    const want = solve(p);
    if (p.answer.kind === "choice") expect(p.answer.correct).toEqual(want);
    else if (p.answer.kind === "number") expect(p.answer.value).toBe(want);
    else throw new Error("형식");
    expect(grade(p, correctResponse(p)).status).toBe("correct");
  });

  it("세 회의 문제가 서로 겹치지 않고, 개념 학습 문제와도 겹치지 않는다", () => {
    const key = (p: { prompt: string; answer: unknown }) => p.prompt + JSON.stringify(p.answer);
    const keys = allProblems(test).map(key);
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
