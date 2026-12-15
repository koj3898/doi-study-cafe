import { describe, expect, it } from "vitest";
import type { Problem } from "@/lib/content/types";
import { checkUnit, circled, nums, pick, unitProblems } from "./science-key";

/**
 * 중3 생식과 유전 (T152) 정답 검증.
 * 세포 모형·분열 시기·염색체 수·난할·멘델 결과·혈액형 기록표는 표를 다시 읽어 계산하고, 표면적과 부피는 6 × 한 변², 한 변³으로 다시 구한다.
 * 교배 문제는 부모 유전자형에서 생식세포를 모두 늘어놓아 자손을 하나하나 세는 작은 엔진(`cross`)으로 비율을 구한다.
 * ABO식 혈액형은 A·B가 O에 대해 우성이고 A·B 사이에 우열이 없는 규칙으로, 적록 색맹은 X 염색체의 열성 유전으로 센다.
 * 사실 표는 2022 개정 중학교 과학 3 「생식과 유전」 내용으로 검토했다.
 */
const n = nums;
const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
type Table = { caption: string; headers: string[]; rows: string[][] };
const cfg = (p: Problem) => p.visual?.config as Table;
function bad(x: string): never {
  throw new Error(`사실 표에 없는 항목: ${x}`);
}
const fact = (table: Record<string, boolean>) => (x: string) =>
  x in table ? table[x] : bad(x);
const look = (table: Record<string, string>) => (x: string) =>
  x in table ? table[x] : bad(x);
const matchOf = (f: (k: string) => string) => (_: string, p: Problem) =>
  p.answer.kind === "match" ? p.answer.left.map((l) => [l, f(l)]) : bad("짝");
/** 비율 계산의 부동소수 오차를 6자리에서 정리 */
const rounded = (o: Record<string, (s: string) => number>) =>
  Object.fromEntries(
    Object.entries(o).map(([k, f]) => [k, (s: string) => r6(f(s))]),
  );
const setOf = (f: (k: string) => boolean) => (s: string) => pick(circled(s), f);

/* ---------- 교배 엔진 ---------- */
/** "RrYy" → 쌍마다 하나씩 고른 생식세포 목록 */
function gametes(g: string): string[] {
  const pairs = g.match(/../g) ?? bad(g);
  return pairs.reduce<string[]>(
    (acc, pr) => acc.flatMap((a) => [a + pr[0], a + pr[1]]),
    [""],
  );
}
/** 두 부모의 자손 유전자형(쌍마다 대문자 먼저) 목록 */
function cross(a: string, b: string): string[] {
  return gametes(a).flatMap((x) =>
    gametes(b).map((y) =>
      [...x].map((c, i) => [c, y[i]].sort().join("")).join(""),
    ),
  );
}
const frac = (a: string, b: string, ok: (g: string) => boolean) =>
  cross(a, b).filter(ok).length / cross(a, b).length;
const round = (g: string) => g.includes("R");
const yellow = (g: string) => g.includes("Y");
/** ABO: 대문자 A·B 가 O 에 우성, A·B 는 함께 나타남 */
const blood = (g: string) =>
  g.includes("A") && g.includes("B")
    ? "AB"
    : g.includes("A")
      ? "A"
      : g.includes("B")
        ? "B"
        : "O";
const aboCross = (a: string, b: string) =>
  [...a].flatMap((x) => [...b].map((y) => [x, y].sort().join("")));
const aboFrac = (a: string, b: string, t: string) =>
  aboCross(a, b).filter((g) => blood(g) === t).length / aboCross(a, b).length;
/** 적록 색맹: 어머니 X 두 개(x 는 색맹 유전자) × 아버지 X·Y */
const xKids = (mom: string, dad: string) =>
  [...mom].flatMap((m) => [...dad].map((d) => m + d));
const cbSon = (k: string) => k === "xY";
const carrier = (k: string) => k === "Xx" || k === "xX";

/* ---------- 사실 ---------- */
const HUMAN_2N = 46;
const MEIOSIS_DIVISIONS = 2;
const PHASE: Record<string, string> = {
  전기: "염색체가 나타난다",
  후기: "염색 분체가 양쪽으로 이동한다",
  말기: "핵막이 다시 생긴다",
};
const GAMETE: Record<string, string> = {
  정자: "정소",
  난자: "난소",
  꽃가루: "꽃밥",
};
const MEIOSIS_PLACE: Record<string, boolean> = {
  정소: true,
  "뿌리 끝": false,
  꽃밥: true,
  피부: false,
  밑씨: true,
};
const MITOSIS_USE: Record<string, boolean> = {
  "피부 상처가 아문다": true,
  "정자가 만들어진다": false,
  "키가 자란다": true,
  "꽃가루가 만들어진다": false,
  "수정란이 난할한다": true,
};
const HARD: Record<string, boolean> = {
  "한 세대가 길다": true,
  "자손의 수가 많다": false,
  "자유로운 교배 실험을 할 수 없다": true,
  "환경의 영향을 받는 형질이 많다": true,
  "형질이 뚜렷하게 구별된다": false,
};

const NODES = [
  "s.m3.gene.divide",
  "s.m3.gene.meiosis",
  "s.m3.gene.mendel",
  "s.m3.gene.human",
];
const problems = unitProblems(NODES, "s.m3.ut.gene");
const Dv = "s.m3.gene.divide/",
  Me = "s.m3.gene.meiosis/",
  Mn = "s.m3.gene.mendel/",
  Hu = "s.m3.gene.human/";
const get = (id: string) => problems.get(id) ?? bad(id);

/* ---------- 기록표 ---------- */
const rowMap = (p: Problem, row = 0) => {
  const t = cfg(p);
  return new Map(
    t.headers.slice(1).map((h, i) => [h, Number(t.rows[row][1 + i])]),
  );
};
const at = (m: Map<string, number>, k: string) => m.get(k) ?? bad(k);
const AREA = rowMap(get(Dv + "r1"), 0);
const VOL = rowMap(get(Dv + "r1"), 1);
const PHASES = rowMap(get(Dv + "g1-1"));
const CHROM = rowMap(get(Me + "r1"));
const CLEAVE = rowMap(get(Me + "g1-1"));
const SHAPE = rowMap(get(Mn + "r1"));
const COLOR = rowMap(get(Mn + "g1-1"));
const ABO = rowMap(get(Hu + "r1"));
const total = (m: Map<string, number>) =>
  [...m.values()].reduce((a, b) => a + b, 0);
const ratio = (s: number) => at(AREA, String(s)) / at(VOL, String(s));
const cubeRatio = (s: number) => r6((6 * s * s) / (s * s * s));

/** 잡종 2대 둥근 완두를 각각 자가 수분했을 때 자손 가운데 주름진 것의 비율 */
const roundF2 = cross("Rr", "Rr").filter(round);
const selfRoundWrinkled =
  roundF2.reduce((a, g) => a + frac(g, g, (k) => !round(k)), 0) /
  roundF2.length;

describe("생식과 유전 정답 (개념 노드와 단원 평가)", () => {
  it("기록표와 엔진: 모형 표면적·부피, 난할 2배, 멘델 약 3 : 1, 교배 엔진의 기본 비", () => {
    for (const s of [1, 2, 3]) {
      expect(at(AREA, String(s))).toBe(6 * s * s);
      expect(at(VOL, String(s))).toBe(s * s * s);
    }
    for (const [k, v] of CLEAVE) expect(v).toBe(2 ** Number(k));
    expect(Math.round(at(SHAPE, "둥근 완두") / at(SHAPE, "주름진 완두"))).toBe(
      3,
    );
    expect(Math.round(at(COLOR, "황색 완두") / at(COLOR, "녹색 완두"))).toBe(3);
    expect(total(ABO)).toBe(200);
    expect(frac("Rr", "Rr", round)).toBe(3 / 4);
    expect(frac("RrYy", "RrYy", (g) => round(g) && yellow(g))).toBe(9 / 16);
    expect(selfRoundWrinkled).toBeCloseTo(1 / 6, 12);
    expect(new Set(aboCross("AB", "OO").map(blood))).toEqual(
      new Set(["A", "B"]),
    );
  });

  it("기록표 다시 읽기, 지문의 수로 다시 계산, 사실 표, 정답 글", () => {
    checkUnit(problems, {
      numbers: rounded({
        [Dv + "c3"]: () => HUMAN_2N,
        [Dv + "r1"]: (s) => at(AREA, String(n(s)[0])),
        [Dv + "r2"]: (s) => ratio(n(s)[0]),
        [Dv + "a5"]: (s) => ratio(n(s)[0]) / ratio(n(s)[1]),
        [Dv + "g1-1"]: () => total(PHASES) - at(PHASES, "간기"),
        [Dv + "g1-2"]: () => (at(PHASES, "간기") / total(PHASES)) * 100,
        [Dv + "g3-1"]: (s) => n(s)[0] / 2,
        [Dv + "g3-2"]: (s) => 2 ** n(s)[1],
        [Me + "c2"]: () => MEIOSIS_DIVISIONS,
        [Me + "c3"]: () => HUMAN_2N / 2,
        [Me + "r1"]: () => at(CHROM, "개") / 2,
        [Me + "r2"]: () => at(CHROM, "침팬지"),
        [Me + "a4"]: (s) => 2 ** n(s)[0],
        [Me + "d1"]: (s) => 2 ** n(s)[1],
        [Me + "g1-1"]: (s) =>
          at(CLEAVE, String(n(s)[0])) / at(CLEAVE, String(n(s)[1])),
        [Me + "g1-2"]: (s) => 2 ** n(s)[0],
        [Me + "g3-1"]: (s) => n(s)[0] / 2,
        [Me + "g3-2"]: (s) => n(s)[0] * 2,
        [Mn + "r1"]: () => total(SHAPE),
        [Mn + "a1"]: (s) => n(s)[1] * frac("Rr", "Rr", (g) => !round(g)),
        [Mn + "a4"]: (s) => n(s)[1] * frac("Rr", "Rr", (g) => g === "Rr"),
        [Mn + "d1"]: (s) => n(s)[2] * frac("RrYy", "RrYy", (g) => g === "rryy"),
        [Mn + "g1-1"]: () => total(COLOR),
        [Mn + "g1-2"]: () => at(COLOR, "황색 완두") - at(COLOR, "녹색 완두"),
        [Mn + "g3-1"]: (s) => n(s)[0] * frac("Rr", "rr", (g) => !round(g)),
        [Mn + "g3-2"]: (s) =>
          (n(s)[1] * roundF2.filter((g) => g === "RR").length) / roundF2.length,
        [Mn + "g4-1"]: (s) =>
          n(s)[1] * frac("RrYy", "RrYy", (g) => round(g) && !yellow(g)),
        [Mn + "g4-2"]: (s) =>
          n(s)[1] * frac("RrYy", "RrYy", (g) => g === "RRYY"),
        [Mn + "g4-3"]: (s) =>
          n(s)[0] * frac("RrYy", "rryy", (g) => round(g) && !yellow(g)),
        [Hu + "r1"]: () => at(ABO, "A형"),
        [Hu + "r2"]: () => (at(ABO, "A형") / total(ABO)) * 100,
        [Hu + "a5"]: () => at(ABO, "O형") - at(ABO, "AB형"),
        [Hu + "g1-1"]: () => at(ABO, "A형") + at(ABO, "B형"),
        [Hu + "g1-2"]: () => (at(ABO, "O형") / total(ABO)) * 100,
        [Hu + "g3-1"]: () =>
          new Set(
            ["AA", "AB", "AO", "BB", "BO", "OO"].flatMap((g) => aboCross(g, g)),
          ).size,
        "r1-09": (s) => n(s)[0] / 2,
        "r1-13": (s) => n(s)[1] * frac("Rr", "Rr", round),
        "r1-15": (s) => cubeRatio(n(s)[0]),
        "r1-17": (s) => 2 ** n(s)[0],
        "r1-20": (s) => (n(s)[1] / n(s)[0]) * 100,
        "r1-22": (s) =>
          n(s)[1] * frac("RrYy", "RrYy", (g) => round(g) && yellow(g)),
        "r1-23": (s) => 2 ** n(s)[0],
        "r1-24": (s) => r6(n(s)[1] * selfRoundWrinkled),
        "r1-25": (s) => n(s)[0] * (xKids("Xx", "XY").filter(cbSon).length / 4),
        "r2-09": (s) => n(s)[0] * 2,
        "r2-13": (s) => n(s)[1] * frac("Rr", "Rr", (g) => g === "RR"),
        "r2-15": (s) => 6 * n(s)[0] ** 2,
        "r2-17": (s) => 2 ** n(s)[0],
        "r2-20": (s) => (n(s)[1] / n(s)[0]) * 100,
        "r2-22": (s) =>
          n(s)[1] * frac("RrYy", "RrYy", (g) => !round(g) && yellow(g)),
        "r2-23": (s) => 2 ** n(s)[0],
        "r2-24": (s) =>
          n(s)[0] * frac("RrYy", "Rryy", (g) => round(g) && yellow(g)),
        "r2-25": (s) => n(s)[0] * aboFrac("AO", "BO", "AB"),
        "r3-09": (s) => n(s)[0] * 2,
        "r3-13": (s) => n(s)[0] * frac("Rr", "rr", round),
        "r3-15": (s) => cubeRatio(n(s)[0]),
        "r3-17": (s) => Math.log2(n(s)[1]),
        "r3-20": (s) => (n(s)[1] / n(s)[0]) * 100,
        "r3-22": (s) => n(s)[1] * frac("RrYy", "RrYy", round),
        "r3-23": (s) => n(s)[0] * aboFrac("AO", "AB", "A"),
        "r3-24": (s) => n(s)[1] * frac("RrYy", "RrYy", (g) => g === "RrYy"),
        "r3-25": (s) => {
          const daughters = xKids("Xx", "XY").filter((k) => !k.endsWith("Y"));
          return (
            (n(s)[0] * daughters.filter(carrier).length) / daughters.length
          );
        },
      }),
      facts: {
        "r1-08": matchOf(look(PHASE)),
        "r2-08": matchOf(look(GAMETE)),
        "r3-08": (_, p) =>
          p.answer.kind === "match"
            ? p.answer.left.map((l) => [
                l,
                p.answer.kind === "match"
                  ? (p.answer.right.find((g) => blood(g) + "형" === l) ??
                    bad(l))
                  : bad(l),
              ])
            : bad("짝"),
        "r1-21": setOf(fact(MEIOSIS_PLACE)),
        "r2-21": setOf(fact(MITOSIS_USE)),
        "r3-21": setOf(fact(HARD)),
      },
      key: {
        [Dv + "c1"]: [
          "세포가 커지면 부피에 비해 표면적이 작아져 물질 교환이 어려워서",
        ],
        [Dv + "c2"]: ["DNA와 단백질"],
        [Dv + "p1"]: ["중기"],
        [Dv + "p2"]: ["같다"],
        [Dv + "r3"]: ["작아진다"],
        [Dv + "a1"]: ["세포 분열이 활발하게 일어나서"],
        [Dv + "a2"]: ["고정", "해리", "염색", "분리"],
        [Dv + "a3"]: [
          "모양과 크기가 같고 하나는 아버지, 하나는 어머니에게서 물려받는다",
        ],
        [Dv + "a4"]: ["염색 분체가 나뉘어 양쪽 끝으로 이동한다"],
        [Dv + "d1"]: ["간기"],
        [Dv + "d2"]: ["간기"],
        [Dv + "g1-3"]: ["간기에 걸리는 시간이 가장 길다"],
        [Dv + "g2-1"]: ["전기"],
        [Dv + "g2-2"]: ["식물 세포"],
        [Dv + "g2-3"]: ["정자가 만들어진다"],
        [Dv + "g3-3"]: ["세포마다 물질 교환이 잘 일어나서"],
        [Hu + "c1"]: ["자손의 수가 많아서"],
        [Hu + "c2"]: ["하나의 수정란에서 나뉘어 생겨 유전자가 같다"],
        [Hu + "c3"]: ["XY"],
        [Hu + "p1"]: ["A와 B는 O에 대해 우성이고, A와 B 사이에는 우열이 없다"],
        [Hu + "p2"]: ["A형"],
        [Hu + "r3"]: ["AB형"],
        [Hu + "a1"]: ["X 염색체"],
        [Hu + "a2"]: [
          "남자는 X 염색체가 하나라 색맹 유전자가 하나만 있어도 나타나서",
        ],
        [Hu + "a3"]: ["모두 적록 색맹이다"],
        [Hu + "a4"]: ["A형, B형, AB형, O형"],
        [Hu + "d1"]: ["열성"],
        [Hu + "d2"]: ["보인자(겉으로는 정상)"],
        [Hu + "g1-3"]: ["A형"],
        [Hu + "g2-1"]: [
          "색맹 유전자를 하나 가졌지만 형질이 나타나지 않는 여자",
        ],
        [Hu + "g2-2"]: ["4가지"],
        [Hu + "g2-3"]: ["아버지에게서 받은 성염색체"],
        [Hu + "g3-2"]: ["A형, B형"],
        [Hu + "g3-3"]: ["2분의 1"],
        [Me + "c1"]: ["뿌리 끝"],
        [Me + "p1"]: ["감수 1분열 전기"],
        [Me + "p2"]: ["감수 1분열"],
        [Me + "r3"]: ["염색체 수가 많다고 더 복잡한 생물인 것은 아니다"],
        [Me + "a1"]: ["세포 수는 늘지만 세포 하나의 크기는 작아진다"],
        [Me + "a2"]: ["수정", "난할", "착상", "태아"],
        [Me + "a3"]: ["자궁 안쪽 벽"],
        [Me + "a5"]: ["태반"],
        [Me + "d2"]: ["생식세포마다 염색체 조합이 달라서"],
        [Me + "g1-3"]: ["난할할 때마다 세포 수가 2배가 된다"],
        [Me + "g2-1"]: ["염색 분체"],
        [Me + "g2-2"]: ["4개"],
        [Me + "g2-3"]: ["분열 전에 DNA가 한 번 복제된다"],
        [Me + "g3-3"]: ["세대마다 염색체 수가 2배로 늘어난다"],
        [Mn + "c1"]: ["한 세대가 매우 길다"],
        [Mn + "c2"]: ["모두 둥근 완두"],
        [Mn + "c3"]: ["우성"],
        [Mn + "p1"]: ["1 : 1"],
        [Mn + "p2"]: ["3 : 1"],
        [Mn + "r2"]: ["약 3배"],
        [Mn + "r3"]: ["분리의 법칙"],
        [Mn + "a2"]: ["RR, Rr"],
        [Mn + "a3"]: ["Rr"],
        [Mn + "a5"]: [
          "두 쌍 이상의 대립 형질이 서로 영향을 주지 않고 따로 유전된다",
        ],
        [Mn + "d2"]: ["RY, Ry, rY, ry 4가지"],
        [Mn + "g1-3"]: ["3"],
        [Mn + "g2-1"]: ["잡종"],
        [Mn + "g2-2"]: ["표현형"],
        [Mn + "g2-3"]: ["YY"],
        [Mn + "g3-3"]: ["Rr인 완두"],
        "r1-01": ["염색체가 세포 가운데에 나란히 배열된다"],
        "r1-02": ["생식세포 분열"],
        "r1-03": ["X와 Y 가운데 하나"],
        "r1-04": ["RR"],
        "r1-05": ["난할"],
        "r1-06": ["OO"],
        "r1-07": ["유전자"],
        "r1-10": ["안쪽에서 세포판이 만들어져 나뉜다"],
        "r1-11": ["상동 염색체"],
        "r1-12": ["전기", "중기", "후기", "말기"],
        "r1-14": ["자란 환경의 영향"],
        "r1-16": ["RR"],
        "r1-18": ["0"],
        "r1-19": ["둘 다 AO"],
        "r2-01": ["핵막이 사라지고 염색체가 나타난다"],
        "r2-02": ["절반이다"],
        "r2-03": ["XX"],
        "r2-04": ["열성"],
        "r2-05": ["착상"],
        "r2-06": ["B형"],
        "r2-07": ["몸이 자라고 상처를 회복한다"],
        "r2-10": ["세포막이 바깥에서 안쪽으로 잘록해진다"],
        "r2-11": ["DNA 복제 없이 염색 분체가 나뉜다"],
        "r2-12": ["생식세포 분열", "수정", "난할", "착상"],
        "r2-14": ["집단 조사"],
        "r2-16": ["Rr"],
        "r2-18": ["모두 보인자"],
        "r2-19": ["B형, O형"],
        "r3-01": ["핵막이 다시 생기고 세포질이 나뉜다"],
        "r3-02": ["2가 염색체"],
        "r3-03": ["22쌍"],
        "r3-04": ["독립의 법칙"],
        "r3-05": ["태반"],
        "r3-06": ["AB"],
        "r3-07": ["상동 염색체"],
        "r3-10": ["난소"],
        "r3-11": ["분열이 두 번 일어나 딸세포가 4개 생긴다"],
        "r3-12": [
          "순종끼리 교배한다",
          "잡종 1대의 형질을 확인한다",
          "잡종 1대를 자가 수분한다",
          "잡종 2대의 형질을 센다",
        ],
        "r3-14": ["여러 세대에 걸쳐 형질이 전해지는 모습"],
        "r3-16": ["모두 주름진 완두"],
        "r3-18": ["어머니"],
        "r3-19": ["O형"],
      },
    });
  });
});
