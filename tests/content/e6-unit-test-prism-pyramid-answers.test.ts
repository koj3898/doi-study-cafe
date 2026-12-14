import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { UnitTestProblem } from "@/lib/content/types";
import { grade } from "@/lib/engine/grade";
import { allProblems, correctResponse } from "./unit-test-helpers";

const test = loadUnitTest("m.e6.ut.prism-pyramid");
if (!test) throw new Error("각기둥과 각뿔 단원 평가 없음");

/* ---------- 입체도형을 꼭짓점·모서리·면으로 직접 만들어 센다 ---------- */

type Kind = "기둥" | "뿔";
type Solid = { V: number; E: [number, number][]; F: number[][] };

function build(n: number, kind: Kind): Solid {
  const base = Array.from({ length: n }, (_, i) => i);
  const ring = (vs: number[]) => vs.map((v, i) => [v, vs[(i + 1) % vs.length]] as [number, number]);
  if (kind === "기둥") {
    const top = base.map((i) => i + n);
    const sides = base.map((i) => [i, (i + 1) % n, ((i + 1) % n) + n, i + n]);
    return { V: 2 * n, E: [...ring(base), ...ring(top), ...base.map((i) => [i, i + n] as [number, number])], F: [base, top, ...sides] };
  }
  const apex = n;
  return { V: n + 1, E: [...ring(base), ...base.map((i) => [i, apex] as [number, number])], F: [base, ...base.map((i) => [i, (i + 1) % n, apex])] };
}
const faces = (n: number, k: Kind) => build(n, k).F.length;
const edges = (n: number, k: Kind) => build(n, k).E.length;
const verts = (n: number, k: Kind) => build(n, k).V;
const all = (n: number, k: Kind) => faces(n, k) + edges(n, k) + verts(n, k);
/** 모서리도 아니고 한 면 위에도 있지 않은 선분 수 */
function spaceDiagonals(n: number, k: Kind): number {
  const s = build(n, k);
  const isEdge = (a: number, b: number) => s.E.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  let c = 0;
  for (let a = 0; a < s.V; a++)
    for (let b = a + 1; b < s.V; b++) if (!isEdge(a, b) && !s.F.some((f) => f.includes(a) && f.includes(b))) c++;
  return c;
}
function nonEdges(n: number, k: Kind): number {
  const s = build(n, k);
  return (s.V * (s.V - 1)) / 2 - s.E.length;
}
const NS = Array.from({ length: 28 }, (_, i) => i + 3);
/** 조건을 만족하는 밑면 변의 수 (하나뿐이어야 한다) */
function onlyN(ok: (n: number) => boolean): number {
  const xs = NS.filter(ok);
  expect(xs).toHaveLength(1);
  return xs[0];
}
function onlyPair(ok: (p: number, q: number) => boolean): [number, number] {
  const xs = NS.flatMap((p) => NS.filter((q) => ok(p, q)).map((q) => [p, q] as [number, number]));
  expect(xs).toHaveLength(1);
  return xs[0];
}

/* ---------- 문제 문장 읽기 ---------- */

const KO: Record<string, number> = { 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9, 십: 10 };
/** 문장의 "□각기둥/□각뿔" 을 차례로 읽는다 */
const solids = (s: string) => [...s.matchAll(/(삼|사|오|육|칠|팔|구|십)각(기둥|뿔)/g)].map((m) => ({ n: KO[m[1]], k: m[2] as Kind }));
/** 문장의 자연수 (끝의 □각형 안내는 뺀다) */
const ints = (s: string) => (s.replace(/ \(□각형이면[^)]*\)$/, "").match(/\d+/g) ?? []).map(Number);
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

type Ctx = { s: { n: number; k: Kind }[]; i: number[]; p: UnitTestProblem };
type Check = (c: Ctx) => number;

const F0: Check = ({ s }) => faces(s[0].n, s[0].k);
const E0: Check = ({ s }) => edges(s[0].n, s[0].k);
const V0: Check = ({ s }) => verts(s[0].n, s[0].k);
/** 두 밑면을 잇는 모서리 (각기둥에서 밑면에 속하지 않는 모서리) */
const lateral: Check = ({ s }) => {
  const sol = build(s[0].n, s[0].k);
  return sol.E.filter(([a, b]) => !sol.F[0].includes(a) || !sol.F[0].includes(b)).filter(([a, b]) => s[0].k === "뿔" || !(sol.F[1].includes(a) && sol.F[1].includes(b))).length;
};
/** 보기 중 조건에 맞는 것 (하나뿐이어야 한다) */
const pick = (ok: (n: number, k: Kind) => boolean): Check => ({ p }) => {
  if (p.answer.kind !== "choice") throw new Error(p.id);
  const hits = p.answer.options.map((o, i) => [solids(o)[0], i] as const).filter(([x]) => ok(x.n, x.k));
  expect(hits).toHaveLength(1);
  return hits[0][1];
};
const isTriSides = (n: number, k: Kind) => build(n, k).F.slice(k === "기둥" ? 2 : 1).every((f) => f.length === 3);
const isRectSides = (n: number, k: Kind) => k === "기둥" && build(n, k).F.slice(2).every((f) => f.length === 4);
/** 정다각형 밑면 한 변 a, 높이(옆 모서리) h: 모든 모서리 길이의 합 */
const edgeLen = ({ s, i }: Ctx) => {
  const { n, k } = s[0];
  return n * i[0] * (k === "기둥" ? 2 : 1) + n * i[1];
};
const sideArea = ({ s, i }: Ctx) => s[0].n * i[0] * i[1];
/** 정다각형 밑면 한 변 a, 모서리 합 L 에서 옆 모서리 길이 */
const heightFrom = ({ s, i }: Ctx) => {
  const { n, k } = s[0];
  const rest = i[1] - n * i[0] * (k === "기둥" ? 2 : 1);
  expect(rest % n).toBe(0);
  return rest / n;
};
const bandPerimeter = ({ s, i }: Ctx) => 2 * (s[0].n * i[0] + i[1]);

const checks: Record<string, Check> = {
  // 1회
  "r1-01": F0, "r1-02": V0, "r1-03": E0, "r1-04": F0,
  "r1-05": pick(isTriSides),
  "r1-06": ({ s }) => faces(s[0].n, "뿔") - 1,
  "r1-07": E0, "r1-08": lateral,
  "r1-09": ({ i }) => onlyN((n) => edges(n, "기둥") === i[0]),
  "r1-10": ({ i }) => onlyN((n) => faces(n, "뿔") === i[0]),
  "r1-11": ({ i }) => onlyN((n) => verts(n, "기둥") === i[0]),
  "r1-12": edgeLen, "r1-13": edgeLen, "r1-14": sideArea,
  "r1-15": pick((n, k) => edges(n, k) === 12),
  "r1-16": ({ i }) => edges(onlyN((n) => faces(n, "기둥") + verts(n, "기둥") === i[0]), "기둥"),
  "r1-17": ({ i }) => faces(onlyN((n) => edges(n, "뿔") === i[0]), "기둥"),
  "r1-18": heightFrom, "r1-19": bandPerimeter,
  "r1-20": ({ s }) => sum(s.map((x) => all(x.n, x.k))),
  "r1-21": ({ i }) => faces(onlyN((n) => verts(n, "기둥") + edges(n, "기둥") === i[0]), "기둥"),
  "r1-22": ({ i }) => onlyN((n) => edges(n, "기둥") + edges(n, "뿔") === i[0]),
  "r1-23": ({ s }) => sum(range(s[0].n, s[s.length - 1].n).map((n) => faces(n, "기둥"))),
  "r1-24": ({ i }) => onlyPair((p, q) => verts(p, "기둥") === verts(q, "뿔") && edges(p, "기둥") + edges(q, "뿔") === i[0])[1],
  "r1-25": ({ s }) => spaceDiagonals(s[0].n, s[0].k),
  // 2회
  "r2-01": F0, "r2-02": V0, "r2-03": E0, "r2-04": E0,
  "r2-05": pick((n, k) => k === "기둥"),
  "r2-06": ({ s }) => faces(s[0].n, "기둥") - 2,
  "r2-07": F0, "r2-08": lateral,
  "r2-09": ({ i }) => onlyN((n) => edges(n, "기둥") === i[0]),
  "r2-10": ({ i }) => onlyN((n) => edges(n, "뿔") === i[0]),
  "r2-11": ({ i }) => onlyN((n) => faces(n, "뿔") === i[0]),
  "r2-12": edgeLen, "r2-13": edgeLen, "r2-14": sideArea,
  "r2-15": pick((n, k) => verts(n, k) === 8),
  "r2-16": ({ i }) => verts(onlyN((n) => faces(n, "기둥") + edges(n, "기둥") === i[0]), "기둥"),
  "r2-17": ({ i }) => edges(onlyN((n) => verts(n, "기둥") === i[0]), "뿔"),
  "r2-18": heightFrom, "r2-19": bandPerimeter,
  "r2-20": ({ s }) => sum(s.map((x) => all(x.n, x.k))),
  "r2-21": ({ i }) => edges(onlyN((n) => all(n, "뿔") === i[0]), "뿔"),
  "r2-22": ({ i }) => onlyN((n) => faces(n, "기둥") + faces(n, "뿔") === i[0]),
  "r2-23": ({ s }) => sum(range(s[0].n, s[s.length - 1].n).map((n) => edges(n, "뿔"))),
  "r2-24": ({ i }) => onlyPair((p, q) => faces(p, "기둥") === faces(q, "뿔") && verts(p, "기둥") + verts(q, "뿔") === i[0])[1],
  "r2-25": ({ s }) => spaceDiagonals(s[0].n, s[0].k),
  // 3회
  "r3-01": V0, "r3-02": F0, "r3-03": E0, "r3-04": E0,
  "r3-05": pick(isRectSides),
  "r3-06": F0, "r3-07": V0,
  "r3-08": ({ s }) => {
    const sol = build(s[0].n, "뿔");
    const apex = sol.V - 1;
    return sol.E.filter((e) => e.includes(apex)).length;
  },
  "r3-09": ({ i }) => onlyN((n) => verts(n, "기둥") === i[0]),
  "r3-10": ({ i }) => onlyN((n) => verts(n, "뿔") === i[0]),
  "r3-11": ({ i }) => onlyN((n) => faces(n, "기둥") === i[0]),
  "r3-12": edgeLen, "r3-13": edgeLen, "r3-14": sideArea,
  "r3-15": pick((n, k) => faces(n, k) === 9),
  "r3-16": ({ i }) => edges(onlyN((n) => faces(n, "뿔") + verts(n, "뿔") === i[0]), "뿔"),
  "r3-17": ({ i }) => verts(onlyN((n) => edges(n, "뿔") === i[0]), "기둥"),
  "r3-18": heightFrom, "r3-19": bandPerimeter,
  "r3-20": ({ s }) => sum(s.map((x) => all(x.n, x.k))),
  "r3-21": ({ i }) => faces(onlyN((n) => all(n, "기둥") === i[0]), "기둥"),
  "r3-22": ({ i }) => onlyN((n) => edges(n, "기둥") - edges(n, "뿔") === i[0]),
  "r3-23": ({ s }) => sum(range(s[0].n, s[s.length - 1].n).map((n) => verts(n, "기둥"))),
  "r3-24": ({ i }) => onlyPair((p, q) => edges(p, "기둥") === edges(q, "뿔") && faces(p, "기둥") + faces(q, "뿔") === i[0])[0],
  "r3-25": ({ s }) => nonEdges(s[0].n, s[0].k),
};

function actual(p: UnitTestProblem): number {
  if (p.answer.kind === "number") return p.answer.value;
  if (p.answer.kind === "choice") return p.answer.correct[0];
  throw new Error(`${p.id} 정답 형식`);
}

describe("T73 초6 각기둥과 각뿔 단원 평가", () => {
  it("입체도형을 꼭짓점·모서리·면으로 만들어 세면 알려진 규칙과 같다", () => {
    for (const n of NS) {
      expect([faces(n, "기둥"), edges(n, "기둥"), verts(n, "기둥")]).toEqual([n + 2, 3 * n, 2 * n]);
      expect([faces(n, "뿔"), edges(n, "뿔"), verts(n, "뿔")]).toEqual([n + 1, 2 * n, n + 1]);
      expect(spaceDiagonals(n, "기둥")).toBe(n * (n - 3));
    }
  });

  it("75문항 정답을 문장의 도형 이름과 수로 다시 계산한다", () => {
    for (const p of allProblems(test)) {
      const check = checks[p.id];
      expect(check, p.id).toBeDefined();
      expect(actual(p), p.id).toBe(check({ s: solids(p.prompt), i: ints(p.prompt), p }));
    }
    expect(Object.keys(checks).length).toBe(allProblems(test).length);
  });

  it("75문항을 채점 엔진이 모두 정답 처리한다", () => {
    for (const problem of allProblems(test)) expect(grade(problem, correctResponse(problem)).status, problem.id).toBe("correct");
  });

  it("세 회와 기존 개념 학습의 지문이 겹치지 않는다", () => {
    const prompts = allProblems(test).map((p) => p.prompt);
    expect(new Set(prompts).size).toBe(prompts.length);
    const learned = new Set(
      loadAllNodes()
        .filter((nd) => test.nodes.includes(nd.id))
        .flatMap((nd) => Object.values(nd.stages).flatMap((s) => s.problems))
        .map((p) => p.prompt),
    );
    for (const problem of allProblems(test)) expect(learned.has(problem.prompt), problem.id).toBe(false);
  });
});
