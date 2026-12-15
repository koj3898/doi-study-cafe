import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { Fraction, UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";
import { R, maths, evalTex } from "./tex-eval";

const test = loadUnitTest("m.m2.ut.probability");
if (!test) throw new Error("확률 단원 평가 없음");

/**
 * 경우의 수와 확률은 공식(곱의 법칙, nCr 등) 대신 모든 경우를 실제로 늘어놓아 센다.
 * 확률은 (조건을 만족하는 경우) ÷ (모든 경우)를 정확한 분수로 계산한다.
 */
type Check = (p: UnitTestProblem) => Fraction | number;
const n1 = (s: string, re: RegExp) => Number(s.match(re)![1]);
const range = (a: number, b: number) =>
  Array.from({ length: b - a + 1 }, (_, i) => a + i);
const DICE = range(1, 6);
/** 길이 k 인 모든 순서쌍 (중복 허용) */
function tuples<T>(xs: T[], k: number): T[][] {
  if (k === 0) return [[]];
  return tuples(xs, k - 1).flatMap((t) => xs.map((x) => [...t, x]));
}
/** 서로 다른 k 개를 순서 있게 */
function arrangements<T>(xs: T[], k: number): T[][] {
  if (k === 0) return [[]];
  return xs.flatMap((x, i) =>
    arrangements([...xs.slice(0, i), ...xs.slice(i + 1)], k - 1).map((t) => [
      x,
      ...t,
    ]),
  );
}
/** 서로 다른 k 개를 순서 없이 */
function choose<T>(xs: T[], k: number): T[][] {
  if (k === 0) return [[]];
  return xs.flatMap((x, i) =>
    choose(xs.slice(i + 1), k - 1).map((t) => [x, ...t]),
  );
}
const prob = <T>(all: T[], ok: (t: T) => boolean) =>
  R(all.filter(ok).length, all.length);
const isPrime = (n: number) =>
  n > 1 && range(2, n - 1).every((k) => n % k !== 0);
/** 확률 a/b 를 '구슬 b 개 중 a 개' 로 바꾼 표본 */
const urn = (f: Fraction) => range(1, f[1]).map((i) => i <= f[0]);

const pattern: Check[] = [
  // 기본
  (p) => {
    const ks = [...p.prompt.matchAll(/(\d+)종류/g)].map((m) => Number(m[1]));
    const all = range(1, ks[0]).flatMap((a) =>
      range(1, ks[1]).flatMap((b) => range(1, ks[2]).map((c) => [a, b, c])),
    );
    return all.length;
  },
  (p) => {
    const [a, b] = [...p.prompt.matchAll(/(\d+)권/g)].map((m) => Number(m[1]));
    const books = [
      ...range(1, a).map((i) => `x${i}`),
      ...range(1, b).map((i) => `y${i}`),
    ];
    return new Set(books).size;
  },
  (p) => {
    const s = n1(p.prompt, /합이 (\d+) (?:이상|이하)/);
    const up = /이상인/.test(p.prompt);
    return tuples(DICE, 2).filter(([x, y]) => (up ? x + y >= s : x + y <= s))
      .length;
  },
  (p) => {
    const n = n1(p.prompt, /서로 다른 (\d+)권/);
    const k = /(\d+)권을 골라/.test(p.prompt)
      ? n1(p.prompt, /(\d+)권을 골라/)
      : n;
    return arrangements(range(1, n), k).length;
  },
  (p) => {
    const n = n1(p.prompt, /1부터 (\d+)까지/);
    const k = n1(p.prompt, /(\d+)의 배수가 나올/);
    return prob(range(1, n), (x) => x % k === 0);
  },
  (p) => {
    const pr = evalTex(maths(p.prompt)[0]);
    const space = urn(pr);
    return prob(space, (happened) => !happened);
  },
  (p) => {
    const n = n1(p.prompt, /동전 (\d+)개/);
    const k = n1(p.prompt, /앞면이 (\d+)개만/);
    return prob(
      tuples([0, 1], n),
      (t) => t.filter((x) => x === 1).length === k,
    );
  },
  (p) => {
    const d = n1(p.prompt, /차가 (\d+)일/);
    return prob(tuples(DICE, 2), ([x, y]) => Math.abs(x - y) === d);
  },
  // 응용
  (p) => choose(range(1, n1(p.prompt, /(\d+)명의 학생/)), 2).length,
  (p) => {
    const n = n1(p.prompt, /0부터 (\d+)까지/);
    const k = n1(p.prompt, /(\d+)장을 골라/);
    const par = p.prompt.match(/자리 (짝수|홀수|자연수)/)![1];
    return arrangements(range(0, n), k).filter(
      (t) =>
        t[0] !== 0 &&
        (par === "자연수" || (t[k - 1] % 2 === 0) === (par === "짝수")),
    ).length;
  },
  (p) => {
    const n = n1(p.prompt, /포함한 (\d+)명/);
    const near = /서로 이웃하여/.test(p.prompt);
    return arrangements(range(0, n - 1), n).filter(
      (t) => (Math.abs(t.indexOf(0) - t.indexOf(1)) === 1) === near,
    ).length;
  },
  (p) => {
    const n = n1(p.prompt, /1부터 (\d+)까지/);
    const [a, b] = p.prompt
      .match(/(\d+)의 배수 또는 (\d+)의 배수/)!
      .slice(1)
      .map(Number);
    return prob(range(1, n), (x) => x % a === 0 || x % b === 0);
  },
  (p) => {
    const [pa, pb] = maths(p.prompt).map((m) => evalTex(m));
    return prob(cross(urn(pa), urn(pb)), ([x, y]) => x && y);
  },
  (p) => {
    const m = n1(p.prompt, /주사위 (\d+)개/);
    const what = p.prompt.match(/적어도 한 개는 (.+?)이 나올/)![1];
    const ok: Record<string, (x: number) => boolean> = {
      "6의 눈": (x) => x === 6,
      "짝수의 눈": (x) => x % 2 === 0,
      "3의 배수의 눈": (x) => x % 3 === 0,
    };
    return prob(tuples(DICE, m), (t) => t.some(ok[what]));
  },
  (p) => {
    const r = n1(p.prompt, /빨간 공 (\d+)개/);
    const b = n1(p.prompt, /파란 공 (\d+)개/);
    const balls = [...Array(r).fill("R"), ...Array(b).fill("B")];
    return prob(choose(range(0, r + b - 1), 2), (t) =>
      t.every((i) => balls[i] === "R"),
    );
  },
  // 복합
  (p) => {
    const n = n1(p.prompt, /제비 (\d+)개/);
    const w = n1(p.prompt, /당첨 제비가 (\d+)개/);
    // 제비 0..w−1 이 당첨. 갑, 을 이 서로 다른 제비를 차례로 뽑는다
    return prob(arrangements(range(0, n - 1), 2), ([g, e]) => g >= w && e < w);
  },
  (p) => {
    const a = n1(p.prompt, /가로로 (\d+)칸/);
    const b = n1(p.prompt, /세로로 (\d+)칸/);
    const via = p.prompt.match(/오른쪽으로 (\d+)칸, 위쪽으로 (\d+)칸 간 곳/);
    // 오른쪽(0)·위쪽(1) 이동을 모두 늘어놓고 a 번·b 번인 것만
    return tuples([0, 1], a + b).filter((t) => {
      if (t.filter((x) => x === 0).length !== a) return false;
      if (!via) return true;
      const [px, py] = [Number(via[1]), Number(via[2])];
      let x = 0;
      let y = 0;
      let hit = x === px && y === py;
      for (const s of t) {
        if (s === 0) x++;
        else y++;
        if (x === px && y === py) hit = true;
      }
      return hit;
    }).length;
  },
  (p) => {
    const bo = n1(p.prompt, /남학생 (\d+)명/);
    const gi = n1(p.prompt, /여학생 (\d+)명/);
    // 0..gi−1 이 여학생
    return arrangements(range(0, bo + gi - 1), bo + gi).filter((t) => {
      const pos = t.flatMap((x, i) => (x < gi ? [i] : []));
      return pos[pos.length - 1] - pos[0] === gi - 1;
    }).length;
  },
  (p) => {
    const op = p.prompt.match(/두 눈의 (합|곱)/)![1];
    const cond = p.prompt.match(/(?:합|곱)이 (소수|홀수|\d+의 배수)일/)![1];
    const f = (x: number, y: number) => (op === "합" ? x + y : x * y);
    const t = (z: number) =>
      cond === "소수"
        ? isPrime(z)
        : cond === "홀수"
          ? z % 2 === 1
          : z % Number(cond.replace("의 배수", "")) === 0;
    return prob(tuples(DICE, 2), ([x, y]) => t(f(x, y)));
  },
  (p) => {
    const players = n1(p.prompt, /(\d+)명이 가위바위보/);
    const rounds = /한 번 할 때/.test(p.prompt)
      ? 1
      : n1(p.prompt, /가위바위보를 (\d+)번/);
    const game = (g: number[]) => new Set(g).size !== 2; // 비김
    // 모든 판의 결과를 한꺼번에 늘어놓는다
    const allGames = tuples(tuples([0, 1, 2], players), rounds);
    return prob(allGames, (gs) => gs.every(game));
  },
  // 영재
  (p) => {
    const n = n1(p.prompt, /1부터 (\d+)까지/);
    const [a, b] = p.prompt
      .match(/(\d+)(?:으로|로)도 (\d+)(?:으로|로)도/)!
      .slice(1)
      .map(Number);
    return range(1, n).filter((x) => x % a !== 0 && x % b !== 0).length;
  },
  (p) => {
    type P2 = [number, number];
    let pts: P2[];
    if (/원 위에/.test(p.prompt)) {
      const n = n1(p.prompt, /점 (\d+)개가/);
      pts = range(0, n - 1).map((k) => [
        Math.cos((2 * Math.PI * k) / n + 0.3),
        Math.sin((2 * Math.PI * k) / n + 0.3),
      ]);
    } else {
      const a = n1(p.prompt, /l 위에 서로 다른 점 (\d+)개/);
      const b = n1(p.prompt, /m 위에 서로 다른 점 (\d+)개/);
      pts = [
        ...range(1, a).map((k): P2 => [k * 1.7, 0]),
        ...range(1, b).map((k): P2 => [k * 1.3 - 0.4, 2]),
      ];
    }
    return choose(pts, 3).filter(([A, B, C]) => {
      const cr = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
      return Math.abs(cr) > 1e-9;
    }).length;
  },
  (p) => {
    const conds: [RegExp, (a: number, b: number) => boolean][] = [
      [/ax = b의 해가 정수/, (a, b) => b % a === 0],
      [
        /y = ax − b의 그래프가 점 \((\d+), (\d+)\)를 지날/,
        (a, b) => {
          const [, x, y] = p.prompt.match(/점 \((\d+), (\d+)\)/)!;
          return a * Number(x) - b === Number(y);
        },
      ],
      [
        /a \+ 2b의 값이 (\d+) 이하/,
        (a, b) => a + 2 * b <= n1(p.prompt, /a \+ 2b의 값이 (\d+) 이하/),
      ],
    ];
    const hit = conds.filter(([re]) => re.test(p.prompt));
    expect(hit.length, p.id).toBe(1);
    return prob(tuples(DICE, 2), ([a, b]) => hit[0][1](a, b));
  },
  // 올림피아드
  (p) => {
    const die = /주사위를/.test(p.prompt);
    const T = n1(p.prompt, /(\d+)번까지만/);
    const who = p.prompt.match(/던질 때 (A|B)가 이길/)![1];
    const faces = die ? DICE : [1, 2]; // 6 또는 앞면(1)이 이기는 면
    const win = die ? 6 : 1;
    return prob(tuples(faces, T), (seq) => {
      const first = seq.indexOf(win);
      return first >= 0 && first % 2 === (who === "A" ? 0 : 1);
    });
  },
  (p) => {
    const nums = arrangements([1, 2, 3, 4, 5], 5)
      .map((t) => Number(t.join("")))
      .sort((a, b) => a - b);
    if (/의 배수는/.test(p.prompt)) {
      const k = n1(p.prompt, /(\d+)의 배수는/);
      return nums.filter((x) => x % k === 0).length;
    }
    if (/번째 수/.test(p.prompt)) return nums[n1(p.prompt, /(\d+)번째 수/) - 1];
    return nums.filter((x) => {
      const d = String(x).split("").map(Number);
      return d.every((v, i) => i === 0 || Math.abs(v - d[i - 1]) !== 1);
    }).length;
  },
];

/** 두 표본의 모든 짝 */
function cross<T, U>(xs: T[], ys: U[]): [T, U][] {
  return xs.flatMap((x) => ys.map((y) => [x, y] as [T, U]));
}

const checks: Record<string, Check> = {};
for (const r of [1, 2, 3])
  pattern.forEach(
    (c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c),
  );

function actual(p: UnitTestProblem): Fraction | number {
  if (p.answer.kind === "number") return p.answer.value;
  if (p.answer.kind === "fraction")
    return R(p.answer.value[0], p.answer.value[1]);
  throw new Error(`${p.id} 정답 형식`);
}

describe("T102 중2 확률 단원 평가", () => {
  it("75문항 정답을 모든 경우를 늘어놓아 세어 확인한다", () => {
    for (const p of allProblems(test)) {
      const check = checks[p.id];
      expect(check, p.id).toBeDefined();
      expect(actual(p), p.id).toEqual(check(p));
    }
    expect(Object.keys(checks).length).toBe(allProblems(test).length);
  });

  it("확률 답은 0과 1 사이의 기약분수이고 문장에 기약분수라고 적혀 있다", () => {
    for (const p of allProblems(test)) {
      if (p.answer.kind !== "fraction") continue;
      const [n, d] = p.answer.value;
      expect(R(n, d), p.id).toEqual([n, d]);
      expect(n > 0 && n < d, p.id).toBe(true);
      expect(p.prompt, p.id).toContain("기약분수");
    }
  });

  it("풀이에 정답 값이 적혀 있다", () => {
    for (const p of allProblems(test)) {
      if (!p.solution) continue;
      if (p.answer.kind === "number")
        expect(p.solution, p.id).toMatch(
          new RegExp(`(^|[^\\d.])${p.answer.value}($|[^\\d.])`),
        );
      if (p.answer.kind === "fraction")
        expect(p.solution, p.id).toContain(
          `\\frac{${p.answer.value[0]}}{${p.answer.value[1]}}`,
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
    const prompts = allProblems(test).map((p) => squash(p.prompt));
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
