import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";
import {
  affineCoefs,
  eqCoefs,
  intRoots,
  intRootsOf,
  realRoots,
  rootCount,
} from "./quad-solve";

const test = loadUnitTest("m.m3.ut.quadratic-equations");
if (!test) throw new Error("이차방정식 단원 평가 없음");

/**
 * 해는 정수를 모두 대입하거나(정수 해) 이분법으로 찾고(실수 해), 근의 공식은 쓰지 않는다.
 * 문장제는 조건을 그대로 코드로 옮겨 모든 경우를 대입한다.
 */
type Check = (p: UnitTestProblem) => number;
const maths = (s: string) => [...s.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
const m0 = (p: UnitTestProblem) => maths(p.prompt)[0];
const minus = (s: string) => s.replaceAll("−", "-");
const n1 = (s: string, re: RegExp) => Number(minus(s).match(re)![1]);
const range = (a: number, b: number) =>
  Array.from({ length: b - a + 1 }, (_, i) => a + i);
const close = (a: number, b: number) => Math.abs(a - b) < 1e-7;
const round6 = (x: number) => Math.round(x * 1e6) / 1e6;
const only = (xs: number[]) => {
  const s = [...new Set(xs)];
  if (s.length !== 1) throw new Error(`값이 하나가 아님: ${s.join(", ")}`);
  return s[0];
};
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** 방정식이 계수까지 같은지 */
const sameCoefs = (p: number[], q: number[]) =>
  p.length === q.length && p.every((c, i) => Math.abs(c - q[i]) < 1e-9);

const pattern: Check[] = [
  // 기본
  (p) => Math.max(...intRoots(m0(p))),
  (p) => {
    const r = n1(p.prompt, /^x = (-?\d+)/);
    const f = affineCoefs(m0(p), ["a"]);
    return only(range(-50, 50).filter((a) => intRootsOf(f([a])).includes(r)));
  },
  (p) => Math.min(...intRoots(m0(p))),
  (p) => sum(intRoots(m0(p))),
  (p) => Math.max(...intRoots(m0(p))),
  (p) => {
    const f = affineCoefs(m0(p), ["k"]);
    return only(range(1, 100).filter((k) => rootCount(f([k])) === 1));
  },
  (p) => {
    const target = eqCoefs(m0(p));
    return only(
      range(-30, 30).flatMap((a) => {
        const g = affineCoefs(`(x + a)^2 = b`.replace("a", `(${a})`), ["b"]);
        return range(-100, 100)
          .filter((b) => sameCoefs(g([b]), target))
          .map((b) => a + b);
      }),
    );
  },
  (p) => round6(sum(realRoots(m0(p)))),
  // 응용
  (p) => {
    const rs = realRoots(m0(p));
    expect(rs.length, p.id).toBe(2);
    return round6(p.prompt.includes("큰 것") ? rs[1] : rs[0]);
  },
  (p) => {
    const rs = realRoots(m0(p));
    const pp = (rs[0] + rs[1]) / 2;
    const q = ((rs[1] - rs[0]) / 2) ** 2;
    expect(close(pp, Math.round(pp)) && close(q, Math.round(q)), p.id).toBe(
      true,
    );
    return Math.round(pp) + Math.round(q);
  },
  (p) => {
    const rs = realRoots(m0(p));
    const d = n1(maths(p.prompt)[1], /\}\{(\d+)\}$/);
    const s = (((rs[1] - rs[0]) * d) / 2) ** 2;
    expect(close(s, Math.round(s)), p.id).toBe(true);
    return Math.round(s);
  },
  (p) => {
    const r = n1(p.prompt, /^x = (-?\d+)/);
    const f = affineCoefs(m0(p), ["k"]);
    const k = only(
      range(-50, 50).filter((k) => intRootsOf(f([k])).includes(r)),
    );
    return only(intRootsOf(f([k])).filter((x) => x !== r));
  },
  (p) => {
    const f = affineCoefs(m0(p), ["k"]);
    return range(1, 500).filter((k) => rootCount(f([k])) === 2).length;
  },
  (p) => {
    const N = n1(p.prompt, /곱이 (\d+)일 때/);
    return only(
      range(1, 100)
        .filter((x) => x * (x + 1) === N)
        .map((x) => x + 1),
    );
  },
  (p) => {
    const D = n1(p.prompt, /대각선이 모두 (\d+)개/);
    // n 각형의 대각선: 이웃하지 않는 꼭짓점 쌍을 센다
    return only(
      range(4, 100).filter((n) => {
        let c = 0;
        for (let i = 0; i < n; i++)
          for (let j = i + 2; j < n; j++) if (!(i === 0 && j === n - 1)) c++;
        return c === D;
      }),
    );
  },
  // 복합
  (p) => {
    const a = n1(p.prompt, /가로 (\d+) m/);
    const b = n1(p.prompt, /세로 (\d+) m/);
    const S = n1(p.prompt, /넓이가 (\d+) m²/);
    // 길을 한쪽으로 모은 뒤 1 m 칸을 직접 센다
    return only(
      range(1, Math.min(a, b) - 1).filter((w) => {
        let cells = 0;
        for (let i = 0; i < a; i++)
          for (let j = 0; j < b; j++) if (i >= w && j >= w) cells++;
        return cells === S;
      }),
    );
  },
  (p) => {
    const v = n1(p.prompt, /\((\d+)t - 5t²\)/);
    const H = n1(p.prompt, /높이가 (\d+) m가/);
    const ts = range(1, 100).filter((t) => v * t - 5 * t * t === H);
    expect(ts.length, p.id).toBe(2);
    return p.prompt.includes("처음으로") ? ts[0] : ts[1];
  },
  (p) => {
    const [r, s] = minus(p.prompt)
      .match(/두 해가 (-?\d+), (-?\d+)일 때/)!
      .slice(1)
      .map(Number);
    const f = affineCoefs(m0(p), ["a", "b"]);
    return only(
      range(-50, 50).flatMap((a) =>
        range(-100, 100)
          .filter((b) => {
            const xs = intRootsOf(f([a, b]), -20, 20);
            return xs.length === 2 && xs.includes(r) && xs.includes(s);
          })
          .map((b) => a + b),
      ),
    );
  },
  (p) => {
    const [a, b] = realRoots(m0(p));
    return Math.round(a * a + b * b);
  },
  (p) => {
    const [d1, d2] = [...p.prompt.matchAll(/x \+ (\d+)/g)].map((m) =>
      Number(m[1]),
    );
    return only(
      range(1, 300).filter((x) => x * x + (x + d1) ** 2 === (x + d2) ** 2),
    );
  },
  // 영재
  (p) => {
    // 실수 해가 있고 그 해가 모두 정수(중근 포함)인 k 를 센다
    const f = affineCoefs(m0(p), ["k"]);
    return range(-200, 200).filter((k) => {
      const c = f([k]);
      const n = rootCount(c);
      return n > 0 && intRootsOf(c, -100, 100).length === n;
    }).length;
  },
  (p) => only(realRoots(m0(p)).map((a) => round6(a * a + 1 / (a * a)))),
  (p) => sum(intRoots(m0(p)).filter((x) => x > 0)),
  // 올림피아드
  (p) => {
    const f = affineCoefs(m0(p), ["k"]);
    return sum(
      range(1, 300).filter((k) => {
        const c = f([k]);
        const n = rootCount(c);
        return n > 0 && intRootsOf(c, 1, 400).length === n;
      }),
    );
  },
  (p) => {
    const N = n1(p.prompt, /처음으로 (\d+)보다/);
    let s = 0;
    for (let n = 1; ; n++) if ((s += n) > N) return n;
  },
];

const checks: Record<string, Check> = {};
for (const r of [1, 2, 3])
  pattern.forEach(
    (c, i) => (checks[`r${r}-${String(i + 1).padStart(2, "0")}`] = c),
  );

describe("T105 중3 이차방정식 단원 평가", () => {
  it("75문항 정답을 해 대입·이분법·모든 경우 세기로 다시 구한다", () => {
    for (const p of allProblems(test)) {
      const check = checks[p.id];
      expect(check, p.id).toBeDefined();
      if (p.answer.kind !== "number") throw new Error(`${p.id} 정답 형식`);
      expect(p.answer.value, p.id).toBe(check(p));
    }
    expect(Object.keys(checks).length).toBe(allProblems(test).length);
  });

  it("음수 답에는 부호 입력 안내가 있다", () => {
    for (const p of allProblems(test)) {
      if (p.answer.kind !== "number") continue;
      if (p.answer.value < 0) expect(p.answer.signed, p.id).toBe(true);
      if (p.answer.signed)
        expect(p.prompt, p.id).toContain(
          "(음수는 부호 버튼 −, 양수는 + 로 답해.)",
        );
    }
  });

  it("풀이에 정답 값이 적혀 있다", () => {
    for (const p of allProblems(test)) {
      if (!p.solution || p.answer.kind !== "number") continue;
      expect(minus(p.solution), p.id).toMatch(
        new RegExp(`(^|[^\\d.])${p.answer.value}($|[^\\d.])`),
      );
    }
  });

  it("75문항을 채점 엔진이 모두 정답 처리한다", () => {
    for (const problem of allProblems(test))
      expect(grade(problem, correctResponse(problem)).status, problem.id).toBe(
        "correct",
      );
  });

  it("세 회와 개념 학습의 지문이 띄어쓰기를 무시해도 겹치지 않는다", () => {
    const squash = (s: string) => s.replace(/\s+/g, "");
    const prompts = allProblems(test).map((p) => squash(p.prompt));
    expect(new Set(prompts).size).toBe(prompts.length);
    const learned = new Set(
      loadAllNodes()
        .filter((nd) => test.nodes.includes(nd.id))
        .flatMap((nd) => [
          ...Object.values(nd.stages).flatMap((s) => s.problems),
          ...(nd.gifted?.tiers.flatMap((t) => t.problems) ?? []),
        ])
        .map((p) => squash(p.prompt)),
    );
    for (const problem of allProblems(test))
      expect(learned.has(squash(problem.prompt)), problem.id).toBe(false);
  });
});
