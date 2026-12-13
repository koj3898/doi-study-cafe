import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { grade } from "@/lib/engine/grade";
import { answerOf, fr, Fr, range, permutations, product, combinations, divisorCount } from "./olympiad-helpers";

/** T60 초5 올림피아드 4층 정답 검증: 손으로 믿지 않고 계산·완전 탐색으로 다시 구한다 */
const a = (node: string, id: string) => answerOf(loadNode(node), id);

describe("초5 올림피아드 4층", () => {
  it("1 혼합 계산", () => {
    let best = -Infinity;
    for (const [p, q, r, s, t] of permutations([1, 2, 3, 4, 5])) {
      const v = Fr.sub(fr(p + q * r), fr(s, t));
      if (v.d === 1) best = Math.max(best, v.n);
    }
    expect(a("m.e5.mixed.all", "g4-1")).toBe(best);
    // 연산 우선순위대로 계산: 곱셈 덩어리를 먼저 만든다
    const evalOps = (nums: number[], ops: string[]) => {
      const terms: number[] = [nums[0]!];
      const signs: number[] = [1];
      ops.forEach((op, i) => {
        if (op === "*") terms[terms.length - 1]! *= nums[i + 1]!;
        else {
          terms.push(nums[i + 1]!);
          signs.push(op === "+" ? 1 : -1);
        }
      });
      return terms.reduce((s, x, i) => s + signs[i]! * x, 0);
    };
    expect(a("m.e5.mixed.all", "g4-2")).toBe(product(["+", "-", "*"], 4).filter((ops) => evalOps([1, 2, 3, 4, 5], ops) === 15).length);
    // 2 × 3 + 4 × 5 − 6 의 수 사이 구간을 괄호로 묶기
    const nums = [2, 3, 4, 5, 6];
    const ops = ["*", "+", "*", "-"];
    const evalExpr = evalOps;
    let maxV = -Infinity;
    for (let i = 0; i < 5; i++)
      for (let j = i + 1; j < 5; j++) {
        const inner = evalExpr(nums.slice(i, j + 1), ops.slice(i, j));
        maxV = Math.max(maxV, evalExpr([...nums.slice(0, i), inner, ...nums.slice(j + 1)], [...ops.slice(0, i), ...ops.slice(j)]));
      }
    expect(a("m.e5.mixed.all", "g4-3")).toBe(maxV);
  });

  it("2 약수와 배수", () => {
    expect(a("m.e5.multiple.lcm", "g4-1")).toBe(range(1, 100).filter((n) => divisorCount(n) === 6).length);
    expect(a("m.e5.multiple.lcm", "g4-2")).toBe(range(1, 200).filter((n) => n % 2 && n % 3 && n % 5).length);
    expect(a("m.e5.multiple.lcm", "g4-3")).toBe(range(1, 10000).find((n) => range(2, 6).every((k) => n % k === k - 1) && n % 7 === 0));
  });

  it("3 규칙과 대응", () => {
    expect(a("m.e5.rule.pattern", "g4-1")).toBe(range(1, 50).find((w) => 7 * w + (w + 1) * 6 === 97));
    expect(a("m.e5.rule.pattern", "g4-2")).toBe(range(2, 50).find((n) => 6 * n - 6 === 90));
    const seq = range(1, 20).flatMap((n) => Array<number>(n).fill(n));
    expect(a("m.e5.rule.pattern", "g4-3")).toBe(seq.slice(0, 100).reduce((s, x) => s + x, 0));
  });

  it("4 약분과 통분", () => {
    const lo = fr(3, 7), hi = fr(4, 9);
    let found: Fr | undefined;
    for (const d of range(1, 100)) {
      const n = range(1, d).find((k) => Fr.lt(lo, fr(k, d)) && Fr.lt(fr(k, d), hi));
      if (n !== undefined) { found = fr(n, d); break; }
    }
    const node = loadNode("m.e5.frac.compare");
    expect(found).toEqual(fr(7, 16));
    const p1 = node.gifted!.tiers.find((t) => t.tier === 4)!.problems[0]!;
    expect(grade(p1, { kind: "fraction", value: [7, 16] }).status).toBe("correct");
    expect(grade(p1, { kind: "fraction", value: [7, 15] }).status).toBe("wrong");
    const gcd = (x: number, y: number): number => (y ? gcd(y, x % y) : x);
    expect(a("m.e5.frac.compare", "g4-2")).toBe(range(1, 59).filter((k) => k * 3 > 60 && k * 4 < 180 && gcd(k, 60) === 1).length);
    const opts = [fr(12, 13), fr(23, 25), fr(34, 37), fr(45, 49)];
    const maxI = opts.reduce((bi, x, i) => (Fr.lt(opts[bi]!, x) ? i : bi), 0);
    expect(a("m.e5.frac.compare", "g4-3")).toEqual([maxI]);
  });

  it("5 분수의 덧셈과 뺄셈", () => {
    const sum = range(0, 6).reduce((s, i) => Fr.add(s, fr(3, (3 * i + 1) * (3 * i + 4))), fr(0));
    expect((3 * 6 + 1) * (3 * 6 + 4)).toBe(19 * 22);
    expect(a("m.e5.frac.sub-mixed", "g4-1")).toEqual(sum);
    const pairs = range(1, 100).flatMap((x) => range(x, 1000).filter((y) => Fr.eq(Fr.add(fr(1, x), fr(1, y)), fr(1, 6))));
    expect(a("m.e5.frac.sub-mixed", "g4-2")).toBe(pairs.length);
    let best: Fr | undefined;
    for (const [p, q, r, s] of permutations(range(1, 9), 4)) {
      if (p >= q || r >= s) continue;
      const v = Fr.sub(fr(p, q), fr(r, s));
      if (v.n > 0 && (!best || Fr.lt(v, best))) best = v;
    }
    expect(a("m.e5.frac.sub-mixed", "g4-3")).toEqual(best);
  });

  it("6 다각형의 둘레와 넓이", () => {
    // 직사각형 안 점: 가로 8, 세로 6 에서 여러 점 P 로 위·아래 삼각형 넓이 합 확인
    for (const y of [1, 2.5, 5]) expect((8 * y) / 2 + (8 * (6 - y)) / 2).toBe(48 / 2);
    expect(a("m.e5.area.trapezoid-rhombus", "g4-1")).toBe(24);
    // 사다리꼴: AOB = COD = s, s·s = 4·9
    const s = range(1, 50).find((k) => k * k === 4 * 9)!;
    expect(a("m.e5.area.trapezoid-rhombus", "g4-2")).toBe(4 + 9 + 2 * s);
    // 좌표로 안쪽 사각형 넓이(신발끈 공식)
    const pts = [[3, 0], [10, 3], [7, 10], [0, 7]] as const;
    const area = Math.abs(pts.reduce((acc, [x1, y1], i) => { const [x2, y2] = pts[(i + 1) % 4]!; return acc + x1 * y2 - x2 * y1; }, 0)) / 2;
    expect(a("m.e5.area.trapezoid-rhombus", "g4-3")).toBe(area);
  });

  it("7 수의 범위와 어림하기", () => {
    const roundHalf = (n: number, unit: number) => Math.floor((n + unit / 2) / unit) * unit;
    expect(a("m.e5.round.choose", "g4-1")).toBe(range(1, 9999).filter((n) => roundHalf(n, 100) === 3500 && Math.ceil(n / 10) * 10 === 3460).length);
    expect(a("m.e5.round.choose", "g4-2")).toBe(
      range(1000, 9999).filter((n) => new Set(String(n)).size === 4 && roundHalf(n, 1000) === 5000 && Math.floor(n / 100) * 100 === 4700).length,
    );
    expect(a("m.e5.round.choose", "g4-3")).toEqual(range(1, 999).filter((n) => Math.floor(n / 7 + 0.5) === 12 && Math.floor(n / 13 + 0.5) === 7 && 2 * n >= 23 * 7 && 2 * n < 25 * 7));
  });

  it("8 분수의 곱셈", () => {
    let x = fr(1);
    let k = 1;
    while (!Fr.eq(x, fr(8)) && k < 100) { k++; x = Fr.mul(x, fr(k + 1, k)); }
    expect(a("m.e5.fmul.mixed", "g4-1")).toBe(k);
    expect(a("m.e5.fmul.mixed", "g4-2")).toBe(range(1, 1000).find((h) => Fr.eq(Fr.mul(fr(h), fr(27, 125)), fr(54))));
    expect(a("m.e5.fmul.mixed", "g4-3")).toBe(range(1, 1000).find((t) => Fr.eq(Fr.mul(fr(t), fr(2 * 3 * 3, 3 * 4 * 5)), fr(54))));
  });

  it("9 합동과 대칭", () => {
    const rot: Record<string, string> = { "0": "0", "1": "1", "8": "8", "6": "9", "9": "6" };
    const ok = range(1000, 9999).filter((n) => { const s = String(n); return [...s].every((c) => c in rot) && [...s].reverse().map((c) => rot[c]).join("") === s; });
    expect(a("m.e5.sym.point", "g4-1")).toBe(ok.length);
    expect(a("m.e5.sym.point", "g4-2")).toBe(7 * 7 - 4 * ((3 * 4) / 2));
    let count = 0;
    for (let mask = 1; mask < 1 << 9; mask++) {
      const on = (i: number) => (mask >> i) & 1;
      if (range(0, 8).every((i) => on(i) === on(8 - i))) count++;
    }
    expect(a("m.e5.sym.point", "g4-3")).toBe(count);
  });

  it("10 소수의 곱셈", () => {
    const v = Fr.mul(Fr.pow(fr(1, 4), 10), Fr.pow(fr(2, 5), 5));
    // 분모가 10의 거듭제곱이 되게 하는 가장 작은 자릿수
    const places = range(0, 40).find((k) => BigInt(10) ** BigInt(k) % BigInt(v.d) === BigInt(0));
    expect(a("m.e5.dmul.point-position", "g4-1")).toBe(places);
    expect(a("m.e5.dmul.point-position", "g4-2")).toBe(range(1, 99).filter((k) => (k * k) % 10 === 9 && k * k < 2000).length);
    let x = fr(1), n = 0;
    while (!Fr.lt(fr(2), x)) { x = Fr.mul(x, fr(11, 10)); n++; }
    expect(a("m.e5.dmul.point-position", "g4-3")).toBe(n);
  });

  it("11 직육면체", () => {
    const [L, W, H] = [5, 4, 3];
    let two = 0;
    for (const i of range(0, L - 1)) for (const j of range(0, W - 1)) for (const k of range(0, H - 1)) {
      const f = Number(i === 0 || i === L - 1) + Number(j === 0 || j === W - 1) + Number(k === 0 || k === H - 1);
      if (f === 2) two++;
    }
    expect(a("m.e5.cuboid.net", "g4-1")).toBe(two);
    // 주사위 3개: 가운데는 마주 보는 두 면(합 7), 양 끝은 한 면씩 가린다. 가린 면을 모두 시도
    let best = 0;
    for (const e1 of range(1, 6)) for (const e2 of range(1, 6)) for (const m of range(1, 6)) best = Math.max(best, 63 - e1 - e2 - (m + (7 - m)));
    expect(a("m.e5.cuboid.net", "g4-2")).toBe(best);
    let total = 0;
    for (const x of [1, 6]) for (const y of [2, 5]) for (const z of [3, 4]) total += x * y * z;
    expect(a("m.e5.cuboid.net", "g4-3")).toBe(total);
  });

  it("12 평균과 가능성", () => {
    const n = range(1, 100).find((k) => 80 * k + 100 === 81 * (k + 1))!;
    expect(a("m.e5.chance.number", "g4-1")).toBe(80 * (n + 2) - 81 * (n + 1));
    expect(a("m.e5.chance.number", "g4-2")).toBe(combinations(range(1, 30), 3).filter((t) => t[0]! + t[1]! + t[2]! === 30).length);
    expect(a("m.e5.chance.number", "g4-3")).toBe(product(range(1, 6), 2).filter(([x, y]) => (x! + y!) % 3 === 0 || (x! * y!) % 4 === 0).length);
  });
});
