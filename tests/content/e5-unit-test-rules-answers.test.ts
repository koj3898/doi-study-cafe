import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { grade } from "@/lib/engine/grade";
import { allProblems, calc, correctResponse } from "./unit-test-helpers";

/** T64 초5 3단원 규칙과 대응 단원 평가: 75문항 정답을 하나씩 따라가며 다시 구한다 (문제를 고치면 아래 식도 고칠 것) */
const test = loadUnitTest("m.e5.ut.rules")!;
/** a 부터 b 까지 (b 포함) */
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
/** 순서 start 일 때 first, 한 번에 step 씩 늘어날 때 순서 n 의 값 */
function walk(start: number, first: number, step: number, n: number): number {
  let v = first;
  for (let i = start; i < n; i++) v += step;
  return v;
}
/** f(x) = y 인 가장 작은 0 이상 정수 x */
const inv = (f: (x: number) => number, y: number) => range(0, 10000).find((x) => f(x) === y)!;
/** n × n 격자의 성냥개비 수: 칸마다 네 변을 모아 겹치는 것은 한 번만 센다 */
function gridMatches(n: number): number {
  const seg = new Set<string>();
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) for (const s of [`h${r},${c}`, `h${r + 1},${c}`, `v${r},${c}`, `v${r},${c + 1}`]) seg.add(s);
  return seg.size;
}
/** 1 부터 a, b 를 번갈아 더할 때 k 번째 수 */
function alt(start: number, a: number, b: number, k: number): number {
  let v = start;
  for (let t = 1; t < k; t++) v += t % 2 === 1 ? a : b;
  return v;
}
/** 한 변에 n 개인 정사각형 테두리의 바둑돌 수 */
const border = (n: number) => range(0, n - 1).flatMap((r) => range(0, n - 1).filter((c) => r === 0 || c === 0 || r === n - 1 || c === n - 1)).length;
/** cols 칸 줄에 지그재그로 쓸 때 pos 가 있는 칸 (왼쪽부터 0) */
function zigzag(cols: number, pos: number): number {
  let n = 0;
  for (let row = 0; ; row++) {
    const order = row % 2 === 0 ? range(0, cols - 1) : range(0, cols - 1).reverse();
    for (const c of order) if (++n === pos) return c;
  }
}
/** "△ = □ × 4 + 1" 같은 식이 표의 모든 짝에 맞는지 (왼쪽 기호 = 오른쪽 식) */
function fits(eq: string, xs: number[], ys: number[]): boolean {
  const [lhs, rhs] = eq.split("=").map((s) => s.trim());
  const syms = [...new Set(eq.match(/[□△○◇☆♡]/g)!)];
  const [x, y] = syms; // 첫 기호 = 표의 위(순서), 둘째 = 아래(값): 표는 □·○·☆ 가 위
  const top = ["□", "○", "☆"].includes(x!) ? x! : y!;
  return xs.every((xv, k) => {
    const val = (s: string) => (s === top ? xv : ys[k]!);
    const r = calc(rhs!.replace(/[□△○◇☆♡]/g, (s) => String(val(s))));
    return r !== null && r === val(lhs!);
  });
}

const CHECK: Record<string, () => number | number[] | undefined> = {
  "r1-01": () => walk(1, 6, 6, 9),
  "r1-02": () => 17 + 8,
  "r1-03": () => inv((x) => x * 7, 63),
  "r1-04": () => ['△ = □ + 5', '△ = □ × 5', '□ = △ × 5', '△ = □ − 5'].flatMap((o, j) => (fits(o, [1, 2, 3], [5, 10, 15]) ? [j] : [])),
  "r1-05": () => walk(1, 4, 4, 13),
  "r1-06": () => inv((x) => x + 4, 16),
  "r1-07": () => walk(1, 5, 5, 11),
  "r1-08": () => walk(1, 70, 70, 6),
  "r1-09": () => walk(1, 5, 3, 15),
  "r1-10": () => walk(1, 4, 3, 12),
  "r1-11": () => inv((x) => x * 4 - 3, 49),
  "r1-12": () => ['△ = □ + 4', '△ = □ × 4 + 1', '△ = □ × 5', '△ = □ × 3 + 2'].flatMap((o, j) => fits(o, [1, 2, 3], [5, 9, 13]) ? [j] : []),
  "r1-13": () => (walk(1, 3, 1, 9) * 5),
  "r1-14": () => walk(1, 4, 2, 14),
  "r1-15": () => walk(0, 12, 3, 9),
  "r1-16": () => Math.max(...range(1, 200).filter((n) => walk(1, 4, 3, n) <= 50)),
  "r1-17": () => range(1, 200).find((n) => walk(1, 4, 2, n) >= 31),
  "r1-18": () => range(1, 364).find((d) => 300 + 50 * d === 2 * 40 * d),
  "r1-19": () => range(1, 12).reduce((s, x) => s + x, 0),
  "r1-20": () => (inv((c) => c + 1, 96 / 8) * 2),
  "r1-21": () => inv((x) => (x * 3 + 4) * 2, 50),
  "r1-22": () => gridMatches(5),
  "r1-23": () => alt(1, 3, 1, 20),
  "r1-24": () => range(2, 999).find((n) => border(n) === 48),
  "r1-25": () => [zigzag(5, 37)],
  "r2-01": () => walk(1, 8, 8, 7),
  "r2-02": () => 25 + 12,
  "r2-03": () => inv((x) => x * 6, 54),
  "r2-04": () => ['◇ = ○ × 9', '◇ = ○ + 9', '○ = ◇ × 9', '◇ = ○ ÷ 9'].flatMap((o, j) => (fits(o, [1, 2, 3], [9, 18, 27]) ? [j] : [])),
  "r2-05": () => walk(1, 3, 3, 11),
  "r2-06": () => inv((x) => x + 6, 21),
  "r2-07": () => walk(1, 4, 4, 15),
  "r2-08": () => walk(1, 65, 65, 4),
  "r2-09": () => walk(1, 8, 5, 12),
  "r2-10": () => walk(1, 4, 3, 20),
  "r2-11": () => inv((x) => x * 6 - 5, 49),
  "r2-12": () => ['◇ = ○ × 3 + 4', '◇ = ○ + 6', '◇ = ○ × 4 + 3', '◇ = ○ × 7'].flatMap((o, j) => fits(o, [1, 2, 3], [7, 10, 13]) ? [j] : []),
  "r2-13": () => (walk(1, 3, 1, 14) * 3),
  "r2-14": () => walk(1, 4, 2, 25),
  "r2-15": () => walk(0, 30, 4, 12),
  "r2-16": () => Math.max(...range(1, 200).filter((n) => walk(1, 4, 3, n) <= 65)),
  "r2-17": () => range(1, 200).find((n) => walk(1, 4, 2, n) >= 47),
  "r2-18": () => range(1, 364).find((d) => 480 + 20 * d === 2 * 30 * d),
  "r2-19": () => range(1, 15).reduce((s, x) => s + x, 0),
  "r2-20": () => (inv((c) => c + 1, 120 / 6) * 2),
  "r2-21": () => inv((x) => (x * 4 + 3) * 2, 70),
  "r2-22": () => gridMatches(7),
  "r2-23": () => alt(1, 2, 5, 15),
  "r2-24": () => range(2, 999).find((n) => border(n) === 76),
  "r2-25": () => [zigzag(4, 30)],
  "r3-01": () => walk(1, 9, 9, 8),
  "r3-02": () => 28 + 15,
  "r3-03": () => inv((x) => x * 8, 96),
  "r3-04": () => ['♡ = ☆ − 6', '☆ = ♡ × 6', '♡ = ☆ + 6', '♡ = ☆ × 6'].flatMap((o, j) => (fits(o, [1, 2, 3], [6, 12, 18]) ? [j] : [])),
  "r3-05": () => walk(1, 4, 4, 17),
  "r3-06": () => inv((x) => x + 5, 19),
  "r3-07": () => walk(1, 6, 6, 12),
  "r3-08": () => walk(1, 80, 80, 7),
  "r3-09": () => walk(1, 9, 4, 20),
  "r3-10": () => walk(1, 4, 3, 30),
  "r3-11": () => inv((x) => x * 7 - 4, 80),
  "r3-12": () => ['♡ = ☆ × 2 + 5', '♡ = ☆ × 5 + 2', '♡ = ☆ + 6', '♡ = ☆ × 7'].flatMap((o, j) => fits(o, [1, 2, 3], [7, 12, 17]) ? [j] : []),
  "r3-13": () => (walk(1, 3, 1, 11) * 6),
  "r3-14": () => walk(1, 4, 2, 32),
  "r3-15": () => walk(0, 25, 6, 15),
  "r3-16": () => Math.max(...range(1, 200).filter((n) => walk(1, 4, 3, n) <= 80)),
  "r3-17": () => range(1, 200).find((n) => walk(1, 4, 2, n) >= 59),
  "r3-18": () => range(1, 364).find((d) => 420 + 30 * d === 2 * 50 * d),
  "r3-19": () => range(1, 20).reduce((s, x) => s + x, 0),
  "r3-20": () => (inv((c) => c + 1, 150 / 5) * 2),
  "r3-21": () => inv((x) => (x * 5 + 2) * 2, 84),
  "r3-22": () => gridMatches(9),
  "r3-23": () => alt(1, 4, 2, 25),
  "r3-24": () => range(2, 999).find((n) => border(n) === 100),
  "r3-25": () => [zigzag(6, 50)],
};

describe("T64 초5 규칙과 대응 단원 평가", () => {
  it("모든 문항에 검증 식이 있다", () => {
    expect(allProblems(test).map((p) => p.id).sort()).toEqual(Object.keys(CHECK).sort());
  });

  it.each(allProblems(test).map((p) => [p.id, p] as const))("%s 정답 다시 구하기", (id, p) => {
    const want = CHECK[id]!();
    const a = p.answer;
    if (a.kind === "number") expect(a.value).toBe(want);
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
