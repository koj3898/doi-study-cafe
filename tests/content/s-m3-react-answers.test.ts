import { describe, expect, it } from "vitest";
import type { Problem } from "@/lib/content/types";
import { checkUnit, circled, nums, pick, unitProblems } from "./science-key";

/**
 * 중3 화학 반응의 규칙성 (T147) 정답 검증.
 * 화학 반응식은 화학식(아래 첨자 ₀~₉)을 풀어 원자 수를 세고, □ 계수는 1부터 넣어 보며 양쪽 원자 수가 같아지는 값을 찾는다.
 * 분자 수·기체 부피는 계수의 비로, 질량은 질량 보존과 일정 성분비(구리 : 산소 = 4 : 1, 마그네슘 : 산소 = 3 : 2, 수소 : 산소 = 1 : 8)로,
 * 남는 양은 먼저 다 쓰이는 쪽을 찾아 다시 계산한다. 구리 가열 기록표는 성분비가 4 : 1로 일정한지, 온도 기록표는 오르면 발열·내리면 흡열로 다시 읽는다.
 * 사실 표는 2022 개정 중학교 과학 3 「화학 반응의 규칙성」 내용으로 검토했다.
 */
const n = nums;
const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
type Table = { caption: string; headers: string[]; rows: string[][] };
const cfg = (p: Problem) => p.visual?.config as Table;
const names = (p: Problem) => cfg(p).headers.slice(1);
const optsOf = (p: Problem) =>
  p.answer.kind === "choice" ? p.answer.options : [];
const leftOf = (p: Problem) => (p.answer.kind === "match" ? p.answer.left : []);
function bad(x: string): never {
  throw new Error(`사실 표에 없는 항목: ${x}`);
}
const at = (p: Problem) => (row: string, col: string) => {
  const r = cfg(p).rows.find((x) => x[0] === row) ?? bad(row);
  const i = names(p).indexOf(col);
  if (i < 0) bad(col);
  return r[1 + i];
};
const num = (p: Problem) => (row: string, col: string) =>
  Number(at(p)(row, col));
const fact = (table: Record<string, boolean>) => (x: string) =>
  x in table ? table[x] : bad(x);
const look = (table: Record<string, string>) => (x: string) =>
  x in table ? table[x] : bad(x);
const pairs = (keys: string[], f: (k: string) => string) =>
  keys.map((k) => [k, f(k)]);
const only = (opts: string[], want: string) => {
  const hit = opts.filter((o) => o === want);
  if (hit.length !== 1) throw new Error(`보기에 ${want} 가 없음`);
  return hit;
};
const one = <T>(xs: T[]) => {
  if (xs.length !== 1) throw new Error(`하나가 아님: ${xs.join(", ")}`);
  return xs[0];
};

/* ---------- 화학식과 반응식 ---------- */
type Count = Record<string, number>;
const SUB = "₀₁₂₃₄₅₆₇₈₉";
const subNum = (s: string) =>
  s === "" ? 1 : Number([...s].map((c) => SUB.indexOf(c)).join(""));
const add = (a: Count, b: Count, k = 1) => {
  for (const [e, v] of Object.entries(b)) a[e] = (a[e] ?? 0) + v * k;
  return a;
};
/** "C₃H₈" → {C: 3, H: 8} */
const formula = (f: string): Count => {
  const out: Count = {};
  for (const m of f.matchAll(/([A-Z][a-z]?)([₀-₉]*)/g))
    add(out, { [m[1]]: subNum(m[2]) });
  return out;
};
/** "2H₂O" → [2, "H₂O"] */
const term = (t: string): [number, string] => {
  const m = t.trim().match(/^(\d*)(.+)$/) ?? bad(t);
  return [m[1] === "" ? 1 : Number(m[1]), m[2]];
};
const side = (s: string): Count =>
  s.split("+").reduce((acc, t) => {
    const [c, f] = term(t);
    return add(acc, formula(f), c);
  }, {} as Count);
const sides = (eq: string) => {
  const [l, r] = eq.split("→");
  return [l, r] as const;
};
const balanced = (eq: string) => {
  const [l, r] = sides(eq).map(side);
  const keys = new Set([...Object.keys(l), ...Object.keys(r)]);
  return [...keys].every((k) => l[k] === r[k]);
};
/** □ 를 1부터 넣어 맞는 계수 */
const solveBox = (eq: string) => {
  for (let c = 1; c <= 20; c++)
    if (balanced(eq.replace("□", String(c)))) return c;
  return bad(eq);
};
const coef = (eq: string, f: string) => {
  for (const t of eq.replace("→", "+").split("+")) {
    const [c, g] = term(t);
    if (g === f) return c;
  }
  return bad(f);
};
/** 지문 앞머리의 반응식 ("… 에서" 앞), 또는 괄호 속 반응식 */
const eqOf = (s: string) =>
  s.includes("(") && /\(([^)]*→[^)]*)\)/.test(s)
    ? s.match(/\(([^)]*→[^)]*)\)/)![1]
    : s.split(" 에서")[0];
const after = (s: string) => n(s.split(" 에서")[1] ?? s);
const termIn = (s: string) =>
  s.match(/(\d*(?:[A-Z][a-z]?[₀-₉]*)+)에서/)?.[1] ?? bad(s);
const ELEM: Record<string, string> = {
  수소: "H",
  산소: "O",
  알루미늄: "Al",
  질소: "N",
  탄소: "C",
};
const elemIn = (s: string) =>
  ELEM[
    one(
      Object.keys(ELEM).filter((k) => s.split("에서")[1].includes(`${k} 원자`)),
    )
  ];
const atomsIn = (t: string, e: string) => {
  const [c, f] = term(t);
  return c * (formula(f)[e] ?? 0);
};
const WATER = "2H₂ + O₂ → 2H₂O";

/* ---------- 질량 규칙 ---------- */
/** 원소 : 산소 질량 비 */
const RATIO: Record<string, [number, number]> = {
  구리: [4, 1],
  마그네슘: [3, 2],
  수소: [1, 8],
};
const ox = (el: string, m: number) => (m * RATIO[el][1]) / RATIO[el][0];
const el4ox = (el: string, o: number) => (o * RATIO[el][0]) / RATIO[el][1];
const compound = (el: string, m: number) => m + ox(el, m);
/** 원소 a g 과 산소 b g: 남는 [원소, 산소] */
const leftover = (el: string, a: number, b: number): [number, number] => {
  const need = ox(el, a);
  return need <= b ? [0, r6(b - need)] : [r6(a - el4ox(el, b)), 0];
};

/* ---------- 구리 가열 기록표 ---------- */
const cuMass = (p: Problem) => names(p).map(Number);
const cuoOf = (p: Problem) => (cu: number) =>
  num(p)("생긴 산화 구리(II)의 질량(g)", String(cu));
/* ---------- 온도 기록표 ---------- */
const dT = (p: Problem) => (r: string) =>
  num(p)("10분 뒤 온도(℃)", r) - num(p)("처음 온도(℃)", r);

const CHEM: Record<string, boolean> = {
  "우유가 상한다": true,
  "유리창에 김이 서린다": false,
  "철이 녹슨다": true,
  "소금이 물에 녹는다": false,
  "나무가 탄다": true,
};
const EXO: Record<string, boolean> = {
  손난로: true,
  "냉찜질 팩": false,
  "발열 도시락": true,
  광합성: false,
  연소: true,
};
const KIND: Record<string, string> = {
  "얼음이 녹는다": "물리 변화",
  "종이가 탄다": "발열 반응인 화학 변화",
  광합성: "흡열 반응인 화학 변화",
};
const LAW: Record<string, string> = {
  "질량 보존 법칙": "반응 전후 질량 합이 같다",
  "일정 성분비 법칙": "화합물의 성분 질량 비가 일정하다",
  "기체 반응 법칙": "기체 부피 사이에 간단한 정수비가 성립한다",
};
const USE: Record<string, string> = {
  "철 가루의 산화": "손난로",
  "수산화 바륨과 염화 암모늄의 반응": "냉각 팩",
  "산화 칼슘과 물의 반응": "발열 도시락",
};

const NODES = [
  "s.m3.react.change",
  "s.m3.react.equation",
  "s.m3.react.law",
  "s.m3.react.energy",
];
const problems = unitProblems(NODES, "s.m3.ut.react");
const Ch = "s.m3.react.change/",
  Eq = "s.m3.react.equation/",
  Lw = "s.m3.react.law/",
  En = "s.m3.react.energy/";
const get = (id: string) => problems.get(id) ?? bad(id);

describe("화학 반응의 규칙성 정답 (개념 노드와 단원 평가)", () => {
  it("반응식 도구와 기록표: 원자 수 세기, 성분비 4 : 1, 온도 변화", () => {
    expect(formula("C₃H₈")).toEqual({ C: 3, H: 8 });
    expect(balanced(WATER)).toBe(true);
    expect(balanced("H₂ + O₂ → H₂O")).toBe(false);
    const t = get(Eq + "r1");
    expect(num(t)("수소(H)", names(t)[0])).toBe(side(sides(WATER)[0]).H);
    expect(num(t)("산소(O)", names(t)[1])).toBe(side(sides(WATER)[1]).O);
    const c = get(Lw + "r1");
    for (const cu of cuMass(c))
      expect(r6(cu / (cuoOf(c)(cu) - cu)), String(cu)).toBe(4);
    const e = get(En + "r1");
    expect(
      names(e)
        .map(dT(e))
        .every((d) => d !== 0),
    ).toBe(true);
  });

  it("기록표 다시 읽기, 지문의 수로 다시 계산, 사실 표, 정답 글", () => {
    checkUnit(problems, {
      numbers: {
        // 원자 세기
        [Eq + "c3"]: (s) => atomsIn(termIn(s), elemIn(s)),
        "r1-09": (s) => atomsIn(termIn(s), elemIn(s)),
        "r2-09": (s) => atomsIn(termIn(s), elemIn(s)),
        "r3-09": (s) => atomsIn(termIn(s), elemIn(s)),
        [Eq + "r3"]: () =>
          Object.values(formula("H₂O")).reduce((a, b) => a + b, 0),
        // 계수 구하기
        [Eq + "a1"]: (s) => solveBox(eqOf(s)),
        [Eq + "a2"]: (s) => solveBox(eqOf(s)),
        [Eq + "g2-1"]: (s) => solveBox(eqOf(s)),
        [Eq + "g2-2"]: (s) => solveBox(eqOf(s)),
        [Eq + "g2-3"]: () => {
          const e = eqOf(get(Eq + "g2-2").prompt);
          return side(sides(e.replace("□", String(solveBox(e))))[1]).O;
        },
        // 계수의 비
        [Eq + "a3"]: (s) =>
          (after(s)[0] * coef(eqOf(s), "H₂O")) / coef(eqOf(s), "CH₄"),
        [Eq + "a5"]: (s) =>
          (after(s)[0] * coef(eqOf(s), "O₂")) / coef(eqOf(s), "H₂"),
        [Eq + "d1"]: (s) =>
          (after(s)[0] * coef(eqOf(s), "H₂")) / coef(eqOf(s), "NH₃"),
        [Eq + "g3-1"]: (s) =>
          (after(s)[0] * coef(eqOf(s), "O₂")) / coef(eqOf(s), "CO"),
        [Eq + "g3-2"]: () => {
          const s = get(Eq + "g3-1").prompt;
          return (after(s)[0] * coef(eqOf(s), "CO₂")) / coef(eqOf(s), "CO");
        },
        "r1-13": (s) =>
          (after(s)[0] * coef(eqOf(s), "H₂O")) / coef(eqOf(s), "O₂"),
        "r2-13": (s) =>
          (after(s)[0] * coef(eqOf(s), "O₂")) / coef(eqOf(s), "CH₄"),
        "r3-13": (s) =>
          (after(s)[0] * coef(eqOf(s), "CO₂")) / coef(eqOf(s), "C₃H₈"),
        // 기체 부피
        [Lw + "a5"]: (s) => (n(s)[0] * coef(WATER, "O₂")) / coef(WATER, "H₂"),
        "r1-23": (s) => (n(s)[0] * coef(WATER, "O₂")) / coef(WATER, "H₂"),
        [Lw + "g2-3"]: (s) =>
          n(s)[1] - (n(s)[0] * coef(WATER, "O₂")) / coef(WATER, "H₂"),
        [Lw + "g4-3"]: (s) =>
          n(s)[1] - (n(s)[0] * coef(WATER, "O₂")) / coef(WATER, "H₂"),
        "r2-23": (s) => {
          const h = Math.min(n(s)[0], (n(s)[1] * 2) / 1);
          return (h * coef(WATER, "H₂O")) / coef(WATER, "H₂");
        },
        "r3-23": (s) => (n(s)[0] * coef(eqOf(s), "NH₃")) / coef(eqOf(s), "N₂"),
        "r2-25": (s) => {
          const e = eqOf(s);
          const [co, o2] = n(s);
          const usedO2 = Math.min(o2, (co * coef(e, "O₂")) / coef(e, "CO"));
          const usedCO = (usedO2 * coef(e, "CO")) / coef(e, "O₂");
          const co2 = (usedCO * coef(e, "CO₂")) / coef(e, "CO");
          return co - usedCO + (o2 - usedO2) + co2;
        },
        // 질량
        [Lw + "c2"]: (s) => n(s)[0] + n(s)[1],
        [Lw + "p1"]: (s) => ox("구리", n(s)[0]),
        [Lw + "a2"]: (s) => ox("마그네슘", n(s)[0]),
        [Lw + "a3"]: (s) => leftover("구리", n(s)[0], n(s)[1])[0],
        [Lw + "d1"]: (s) => compound("구리", el4ox("구리", n(s)[1])),
        [Lw + "d2"]: (s) => leftover("수소", n(s)[0], n(s)[1])[0],
        [Lw + "g2-1"]: (s) => leftover("마그네슘", n(s)[0], n(s)[1])[0],
        [Lw + "g2-2"]: () => {
          const [a, b] = n(get(Lw + "g2-1").prompt);
          return compound("마그네슘", a - leftover("마그네슘", a, b)[0]);
        },
        [Lw + "g3-2"]: (s) => r6(n(s)[0] - n(s)[1]),
        [Lw + "g4-1"]: (s) => {
          const [total, o] = n(s);
          const kc = RATIO.구리[1] / RATIO.구리[0];
          const km = RATIO.마그네슘[1] / RATIO.마그네슘[0];
          return r6((o - km * total) / (kc - km));
        },
        [Lw + "g4-2"]: (s) => (n(s)[0] * 8) / 9,
        "r1-11": (s) => compound("구리", n(s)[0]),
        "r1-22": (s) => leftover("구리", n(s)[0], n(s)[1])[1],
        "r1-24": (s) => (n(s)[0] * 1) / 9,
        "r1-25": (s) => r6((n(s)[0] * 4) / 5),
        "r2-11": (s) => compound("마그네슘", n(s)[0]),
        "r2-22": (s) => leftover("수소", n(s)[0], n(s)[1])[0],
        "r2-24": (s) => {
          const [cu, o] = n(s);
          return el4ox("마그네슘", o - ox("구리", cu));
        },
        "r3-11": (s) => (n(s)[0] * 3) / 5,
        "r3-22": (s) => r6(compound("구리", n(s)[0])),
        "r3-24": (s) => (n(s)[0] * 8) / 9,
        "r3-25": (s) => r6(n(s)[0] + n(s)[1] - n(s)[2]),
      },
      facts: {
        // 물 생성 반응식 기록표
        [Eq + "r1"]: () => side(sides(WATER)[0]).H,
        [Eq + "g1-1"]: () => side(sides(WATER)[1]).O,
        [Eq + "g1-2"]: () =>
          Object.values(side(sides(WATER)[0])).reduce((a, b) => a + b, 0),
        [Eq + "g1-3"]: (s) => coef(WATER, "H₂") * n(s)[0],
        // 구리 가열 기록표
        [Lw + "r1"]: (s, p) => r6(cuoOf(p)(n(s)[0]) - n(s)[0]),
        [Lw + "r3"]: (s, p) => r6(n(s)[0] / (cuoOf(p)(n(s)[0]) - n(s)[0])),
        [Lw + "a1"]: (s, p) =>
          r6((n(s)[0] * cuoOf(p)(cuMass(p)[0])) / cuMass(p)[0]),
        [Lw + "g1-1"]: (s, p) => r6(cuoOf(p)(n(s)[0]) - n(s)[0]),
        [Lw + "g1-2"]: (_s, p) =>
          r6(cuoOf(p)(cuMass(p)[1]) / cuoOf(p)(cuMass(p)[0])),
        [Lw + "g1-3"]: (s, p) => {
          const cu = one(cuMass(p).filter((c) => cuoOf(p)(c) === n(s)[0]));
          return r6(n(s)[0] - cu);
        },
        // 온도 기록표
        [En + "r1"]: (_s, p) =>
          only(optsOf(p), one(names(p).filter((r) => dT(p)(r) < 0))),
        [En + "r2"]: (_s, p) => dT(p)("A"),
        [En + "r3"]: (_s, p) =>
          only(optsOf(p), dT(p)("C") > 0 ? "발열 반응" : "흡열 반응"),
        [En + "a3"]: (_s, p) => -dT(p)("B"),
        [En + "a5"]: (_s, p) =>
          only(
            optsOf(p),
            [...names(p)].sort(
              (a, b) => Math.abs(dT(p)(b)) - Math.abs(dT(p)(a)),
            )[0],
          ),
        [En + "g1-1"]: (_s, p) =>
          only(
            optsOf(p),
            names(p)
              .filter((r) => dT(p)(r) > 0)
              .join("와 "),
          ),
        [En + "g1-2"]: (_s, p) => dT(p)("C"),
        [En + "g1-3"]: (_s, p) =>
          num(p)("10분 뒤 온도(℃)", "A") - num(p)("10분 뒤 온도(℃)", "B"),
        // 짝짓기·고르기
        "r1-08": (_s, p) => pairs(leftOf(p), look(KIND)),
        "r2-08": (_s, p) => pairs(leftOf(p), look(LAW)),
        "r3-08": (_s, p) => pairs(leftOf(p), look(USE)),
        "r1-21": (s) => pick(circled(s), fact(CHEM)),
        "r2-21": (s) => pick(circled(s), fact(EXO)),
        "r3-21": (s) => pick(circled(s), balanced),
      },
      key: {
        [Ch + "c1"]: ["나무가 탄다"],
        [Ch + "c2"]: ["물리 변화"],
        [Ch + "c3"]: ["새로운 물질이 생겨 성질이 달라진다"],
        [Ch + "p1"]: ["물 분자 사이의 거리가 멀어진다"],
        [Ch + "p2"]: ["원자의 종류와 수"],
        [Ch + "r1"]: ["검은색"],
        [Ch + "r2"]: ["없다"],
        [Ch + "r3"]: ["새로운 물질이 생긴 화학 변화"],
        [Ch + "a1"]: ["화학 변화"],
        [Ch + "a2"]: ["물리 변화"],
        [Ch + "a3"]: ["화학 변화"],
        [Ch + "a4"]: ["물리 변화"],
        [Ch + "a5"]: ["화학 변화"],
        [Ch + "d1"]: ["촛농이 녹는다"],
        [Ch + "d2"]: ["이산화 탄소와 물"],
        [Ch + "g1-1"]: ["강철솜"],
        [Ch + "g1-2"]: ["강철솜과 다른 물질이다"],
        [Ch + "g1-3"]: ["강철솜"],
        [Ch + "g2-1"]: ["우유가 상해 시큼해진다"],
        [Ch + "g2-2"]: ["새로운 기체가 생긴 화학 변화"],
        [Ch + "g2-3"]: ["원자의 종류와 수"],
        [Ch + "g3-1"]: ["4개로 같다"],
        [Ch + "g3-2"]: ["물 분자는 그대로이고 배열이 흐트러진다"],
        [Ch + "g3-3"]: ["생긴 기체가 공기 중으로 날아가서"],
        [En + "c1"]: ["발열 반응"],
        [En + "c2"]: ["낮아진다"],
        [En + "c3"]: ["광합성"],
        [En + "p1"]: ["반응물이 더 크다"],
        [En + "p2"]: ["방향이 반대인 흡열 반응이다"],
        [En + "a1"]: ["흡열 반응"],
        [En + "a2"]: ["산화 칼슘과 물이 반응할 때 열이 나서"],
        [En + "a4"]: ["흡열 반응"],
        [En + "d1"]: ["반응을 시작하려면 처음에 에너지가 필요해서"],
        [En + "d2"]: ["빛에너지를 흡수해 양분을 만들어서"],
        [En + "g2-1"]: ["광합성"],
        [En + "g2-2"]: ["낮아진다"],
        [En + "g2-3"]: ["물건을 차갑게 하는 냉각 팩"],
        [En + "g3-1"]: ["오른다"],
        [En + "g3-2"]: ["철 가루가 공기 중 산소와 만나야 반응해서"],
        [En + "g3-3"]: [
          "흡열 반응으로 저장한 에너지를 발열 반응으로 꺼내 쓴다",
        ],
        [Eq + "c1"]: ["생성물"],
        [Eq + "c2"]: ["H₂O의 아래 첨자"],
        [Eq + "p1"]: ["2 : 1 : 2"],
        [Eq + "p2"]: ["질량의 비"],
        [Eq + "r2"]: ["반응 전후 원자의 종류와 수가 같다"],
        [Eq + "a4"]: ["CH₄와 O₂"],
        [Eq + "d2"]: ["H₂O₂"],
        [Eq + "g3-3"]: ["계수의 비는 분자 수의 비이지 질량의 비가 아니어서"],
        [Lw + "c1"]: ["원자의 종류와 수가 변하지 않아서"],
        [Lw + "c3"]: ["공기 중의 산소와 결합해서"],
        [Lw + "p2"]: ["1 : 8"],
        [Lw + "r2"]: ["4 : 1"],
        [Lw + "a4"]: ["같다"],
        [Lw + "g3-1"]: ["생긴 이산화 탄소가 빠져나가서"],
        [Lw + "g3-3"]: ["같다"],
        "r1-01": ["화학 변화"],
        "r1-02": ["버터가 녹는다"],
        "r1-03": ["계수"],
        "r1-04": ["질량 보존 법칙"],
        "r1-05": ["발열 반응"],
        "r1-06": ["4 : 1"],
        "r1-07": ["원자의 종류와 수"],
        "r1-10": ["늘어난다"],
        "r1-12": [
          "반응물과 생성물이 무엇인지 정한다",
          "반응물과 생성물을 화학식으로 쓴다",
          "양쪽 원자 수가 같도록 계수를 붙인다",
        ],
        "r1-14": ["발열 반응"],
        "r1-15": ["일정 성분비 법칙"],
        "r1-16": ["생긴 기체가 빠져나가서"],
        "r1-17": [
          "질소 분자 1개와 수소 분자 3개가 반응해 암모니아 분자 2개가 생긴다",
        ],
        "r1-18": ["화학 변화"],
        "r1-19": ["흡열 반응"],
        "r1-20": ["산소 1 g"],
        "r2-01": ["물리 변화"],
        "r2-02": ["반응물"],
        "r2-03": ["광합성"],
        "r2-04": ["3 : 2"],
        "r2-05": ["2 : 1 : 2"],
        "r2-06": ["배열이 바뀐다"],
        "r2-07": ["메테인의 연소"],
        "r2-10": ["생긴 이산화 탄소와 수증기가 날아가서"],
        "r2-12": [
          "원자는 새로 생기거나 없어지지 않는다",
          "반응 전후 원자의 수가 같다",
          "반응 전후 질량 합이 같다",
        ],
        "r2-14": ["발열 반응"],
        "r2-15": ["화학 변화"],
        "r2-16": ["같다"],
        "r2-17": ["CuO₂는 다른 물질을 뜻하게 되어서"],
        "r2-18": ["2배가 된다"],
        "r2-19": ["반응물이 더 크다"],
        "r2-20": ["원자의 종류와 수가 그대로이다"],
        "r3-01": ["모양이 바뀐다"],
        "r3-02": ["생성물"],
        "r3-03": ["흡열 반응"],
        "r3-04": ["분자 수의 비"],
        "r3-05": ["라부아지에"],
        "r3-06": ["1 : 8"],
        "r3-07": ["물리 변화"],
        "r3-10": ["변하지 않는다"],
        "r3-12": [
          "강철솜에 불을 붙인다",
          "철이 공기 중 산소와 결합한다",
          "질량이 늘어난다",
        ],
        "r3-14": ["속의 물질이 섞이며 주위의 열을 흡수해서"],
        "r3-15": ["구리와 산소의 질량 비"],
        "r3-16": ["물리 변화"],
        "r3-17": ["11 g"],
        "r3-18": ["부피는 줄었지만 질량은 같다"],
        "r3-19": ["가스레인지로 음식을 익힌다"],
        "r3-20": ["반응시킨 것은 자석에 붙지 않는 새로운 물질이다"],
      },
    });
  });
});
