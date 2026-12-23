import { describe, expect, it } from "vitest";
import type { Problem } from "@/lib/content/types";
import { checkUnit, circled, nums, pick, unitProblems } from "./science-key";

/**
 * 중2 물질의 구성 (T142) 정답 검증.
 * 분자식(H₂O, 2CO₂, C₆H₁₂O₆ …)은 원소 기호와 아래 첨자, 앞 숫자로 풀어 원자 수를 세고,
 * 이온식(Na⁺, Mg²⁺, SO₄²⁻ …)은 오른쪽 위 전하를 읽어 이온의 전자 수(원자 전자 수 − 전하)와 전하의 합이 0이 되는 개수를 다시 계산한다.
 * 기록표 문제는 그림 속 표(불꽃 색, 선 스펙트럼, 원자핵 전하와 전자 수, 분자식, 앙금 생성 결과)에서 다시 읽는다.
 * 원소·분자 여부, 불꽃 색, 원소 기호, 이온 이름은 사실 표로 확인한다.
 * 사실 표는 2022 개정 중학교 과학 2 「물질의 구성」(원소와 불꽃 반응, 원자의 구조, 분자와 원소 기호, 이온과 앙금) 내용으로 검토했다.
 */
const n = nums;
type Table = { caption: string; headers: string[]; rows: string[][] };
const cfg = (p: Problem) => p.visual?.config as Table;
const names = (p: Problem) => cfg(p).headers.slice(1);
const cellS = (p: Problem, k: number) => (x: string) => {
  const i = names(p).indexOf(x);
  if (i < 0) throw new Error(`기록표에 없는 칸: ${x}`);
  return cfg(p).rows[k][1 + i];
};
const cell = (p: Problem, k: number) => (x: string) => Number(cellS(p, k)(x));
const optsOf = (p: Problem) =>
  p.answer.kind === "choice" ? p.answer.options : [];
const itemsOf = (p: Problem) =>
  p.answer.kind === "order" ? p.answer.items : [];
const leftOf = (p: Problem) => (p.answer.kind === "match" ? p.answer.left : []);
const argBy = (xs: string[], f: (x: string) => number, sign: 1 | -1) =>
  [...xs].sort((a, b) => sign * (f(b) - f(a)))[0];
function bad(x: string): never {
  throw new Error(`사실 표에 없는 항목: ${x}`);
}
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
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/** 분자식: 앞 숫자 × (원소 기호 + 아래 첨자) */
const SUB = "₀₁₂₃₄₅₆₇₈₉";
const SUP: Record<string, number> = {
  "⁰": 0,
  "¹": 1,
  "²": 2,
  "³": 3,
  "⁴": 4,
  "⁵": 5,
  "⁶": 6,
  "⁷": 7,
  "⁸": 8,
  "⁹": 9,
};
const subNum = (s: string) =>
  s ? Number([...s].map((c) => SUB.indexOf(c)).join("")) : 1;
function parseFormula(f: string): { coef: number; atoms: Map<string, number> } {
  const m = f.match(/^(\d*)((?:[A-Z][a-z]?[₀-₉]*)+)$/) ?? bad(f);
  const atoms = new Map<string, number>();
  for (const x of m[2].matchAll(/([A-Z][a-z]?)([₀-₉]*)/g))
    atoms.set(x[1], (atoms.get(x[1]) ?? 0) + subNum(x[2]));
  return { coef: m[1] ? Number(m[1]) : 1, atoms };
}
const atomsOf = (f: string) => {
  const { coef, atoms } = parseFormula(f);
  return coef * sum([...atoms.values()]);
};
const countOf = (f: string, el: string) => {
  const { coef, atoms } = parseFormula(f);
  return coef * (atoms.get(el) ?? 0);
};
/** 지문 속 분자식 (마지막 것) */
const formulaIn = (s: string) => {
  const all = [...s.matchAll(/\d*(?:[A-Z][a-z]?[₀-₉]*)+/g)]
    .map((m) => m[0])
    .filter((x) => /[₀-₉]|^\d/.test(x) || x.length > 1);
  return all[all.length - 1] ?? bad(s);
};

/** 이온식: 오른쪽 위 전하 */
const charge = (ion: string) => {
  const m = ion.match(/([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([⁺⁻])$/) ?? bad(ion);
  const size = m[1] ? Number([...m[1]].map((c) => SUP[c]).join("")) : 1;
  return m[2] === "⁺" ? size : -size;
};
const ionsIn = (s: string) =>
  [...s.matchAll(/\(([A-Za-z₀-₉]+[⁰¹²³⁴⁵⁶⁷⁸⁹]*[⁺⁻])\)(?:\s*(\d+)개)?/g)].map(
    (m) => ({ ion: m[1], count: m[2] === undefined ? null : Number(m[2]) }),
  );
/** 전하의 합이 0이 되도록 개수를 모르는 이온 하나의 개수 */
const balance = (s: string) => {
  const ions = ionsIn(s);
  const unknown = ions.filter((x) => x.count === null);
  if (unknown.length !== 1) throw new Error(`모르는 이온이 하나가 아님: ${s}`);
  return (
    -sum(
      ions
        .filter((x) => x.count !== null)
        .map((x) => charge(x.ion) * (x.count as number)),
    ) / charge(unknown[0].ion)
  );
};
/** 두 이온이 가장 적은 수로 모일 때 각 개수 */
const minPair = (s: string) => {
  const [a, b] = ionsIn(s).map((x) => Math.abs(charge(x.ion)));
  const l = (a * b) / gcd(a, b);
  return [l / a, l / b];
};
/** 원자가 이온이 될 때 전자 수 = 원자 전자 수 - 전하 */
const ionElectrons = (s: string) => n(s)[0] - charge(ionsIn(s)[0].ion);

/** 사실 표 */
const ELEMENT: Record<string, boolean> = {
  산소: true,
  철: true,
  금: true,
  수소: true,
  헬륨: true,
  구리: true,
  물: false,
  소금: false,
  "이산화 탄소": false,
  암모니아: false,
};
const MOLECULAR: Record<string, boolean> = {
  "H₂O": true,
  "CO₂": true,
  "O₂": true,
  Fe: false,
  NaCl: false,
};
const FLAME: Record<string, string> = {
  리튬: "빨간색",
  나트륨: "노란색",
  칼륨: "보라색",
  구리: "청록색",
};
const SYMBOL: Record<string, string> = {
  나트륨: "Na",
  염소: "Cl",
  구리: "Cu",
  철: "Fe",
  금: "Au",
  칼슘: "Ca",
};
const ION: Record<string, string> = {
  "나트륨 이온": "Na⁺",
  "염화 이온": "Cl⁻",
  "마그네슘 이온": "Mg²⁺",
  "칼슘 이온": "Ca²⁺",
  "은 이온": "Ag⁺",
  "황산 이온": "SO₄²⁻",
};
const NA_ION = [
  "중성인 나트륨 원자",
  "전자 1개를 잃는다",
  "(+)전하를 띠는 나트륨 이온이 된다",
];
const ELECTROLYSIS = [
  "물 분자",
  "수소 원자와 산소 원자가 떨어진다",
  "수소 분자와 산소 분자가 된다",
];
const idx = (list: string[]) => (x: string) =>
  list.includes(x) ? list.indexOf(x) : bad(x);
const sortBy = (items: string[], key: (x: string) => number) =>
  [...items].sort((a, b) => key(a) - key(b));

/** 불꽃 기록표: "염화 칼륨" 칸 → 금속 이름이 든 칸 */
const flameOf = (p: Problem) => (metal: string) =>
  cellS(p, 0)(names(p).find((x) => x.includes(metal)) ?? bad(metal));
/** 선 스펙트럼 기록표 */
const linesOf = (p: Problem) => (el: string) =>
  cellS(p, 0)(el).split(", ").map(Number);
const sameSet = (a: number[], b: number[]) =>
  a.length === b.length &&
  [...a].sort().every((x, i) => x === [...b].sort()[i]);
const unionOf = (p: Problem, els: string[]) => [
  ...new Set(els.flatMap(linesOf(p))),
];
/** 분자식 기록표 */
const formulaOf = (p: Problem) => cellS(p, 0);

const NODES = [
  "s.m2.matter.element",
  "s.m2.matter.atom",
  "s.m2.matter.periodic",
  "s.m2.matter.molecule",
  "s.m2.matter.ion",
];
const problems = unitProblems(NODES, "s.m2.ut.matter");
const El = "s.m2.matter.element/",
  At = "s.m2.matter.atom/",
  Mo = "s.m2.matter.molecule/",
  Io = "s.m2.matter.ion/",
  Pe = "s.m2.matter.periodic/";

/** 원자 번호 1~20: 원소 기호 → [원자 번호, 주기, 족] (2022 개정 중학교 과학 2 「물질의 구성」 주기율표) */
const PT: Record<string, [number, number, number]> = {
  H: [1, 1, 1], He: [2, 1, 18], Li: [3, 2, 1], Be: [4, 2, 2], B: [5, 2, 13], C: [6, 2, 14], N: [7, 2, 15], O: [8, 2, 16], F: [9, 2, 17], Ne: [10, 2, 18],
  Na: [11, 3, 1], Mg: [12, 3, 2], Al: [13, 3, 13], Si: [14, 3, 14], P: [15, 3, 15], S: [16, 3, 16], Cl: [17, 3, 17], Ar: [18, 3, 18], K: [19, 4, 1], Ca: [20, 4, 2],
};
const KO: Record<string, string> = {
  수소: "H", 헬륨: "He", 리튬: "Li", 베릴륨: "Be", 탄소: "C", 산소: "O", 플루오린: "F", 네온: "Ne", 나트륨: "Na", 마그네슘: "Mg", 황: "S", 염소: "Cl", 아르곤: "Ar", 칼륨: "K",
};
/** "나트륨", "염소(Cl)", "탄소 C" → 원소 기호 */
const symOf = (x: string) => {
  const m = x.match(/[A-Z][a-z]?/);
  if (m && m[0] in PT) return m[0];
  const k = Object.keys(KO).find((name) => x.startsWith(name));
  return k ? KO[k] : bad(x);
};
const zOf = (x: string) => PT[symOf(x)][0];
const perOf = (x: string) => PT[symOf(x)][1];
const grpOf = (x: string) => PT[symOf(x)][2];
const byZ = (z: number) => Object.values(PT).find((v) => v[0] === z) ?? bad(String(z));
const choose = (p: Problem, ok: (o: string) => boolean) => {
  const hit = optsOf(p).filter(ok);
  if (hit.length !== 1) throw new Error(`${p.id} 고를 보기가 ${hit.length}개`);
  return hit;
};
const get = (id: string) => problems.get(id) ?? bad(id);

describe("물질의 구성 정답 (개념 노드와 단원 평가)", () => {
  it("기록표는 사실과 맞는다: 불꽃 색, 원자는 중성, 분자식", () => {
    const f = get(El + "r1");
    for (const x of names(f))
      expect(cellS(f, 0)(x), x).toBe(
        FLAME[Object.keys(FLAME).find((m) => x.includes(m)) ?? bad(x)],
      );
    const a = get(At + "r1");
    for (const x of names(a))
      expect(Number(cellS(a, 0)(x)), x).toBe(cell(a, 1)(x));
    const m = get(Mo + "r1");
    expect(names(m).map((x) => [x, formulaOf(m)(x)])).toEqual([
      ["물", "H₂O"],
      ["이산화 탄소", "CO₂"],
      ["암모니아", "NH₃"],
      ["메테인", "CH₄"],
    ]);
  });

  it("분자식과 이온식 풀기, 기록표 다시 읽기, 사실 표, 정답 글", () => {
    checkUnit(problems, {
      numbers: {
        // 원자 번호와 주기율표: 원자 번호 = 양성자 수 = 원자의 전자 수, 원자핵 입자 = 양성자 + 중성자
        [Pe + "c2"]: (s) => n(s)[0],
        [Pe + "a1"]: (s) => n(s)[0],
        [Pe + "a2"]: (s) => n(s)[0],
        [Pe + "a5"]: () => Object.values(PT).filter(([, per]) => per === 2).length,
        [Pe + "g1-2"]: () => zOf("아르곤"),
        [Pe + "g2-1"]: (s) => n(s)[0] + n(s)[1],
        [Pe + "g2-2"]: (s) => n(s)[0] - n(s)[1],
        [Pe + "g3-2"]: () => (Object.values(PT).find(([, per, g]) => per === perOf("산소") + 1 && g === grpOf("산소")) ?? bad("산소 아래"))[0],
        // 원자: 전자 수 = 원자핵 전하
        [At + "p2"]: (s) => n(s)[0],
        [At + "a1"]: (s) => n(s)[0],
        [At + "g2-2"]: (s) => n(s)[0] * n(s)[1],
        "r1-09": (s) => n(s)[0],
        "r2-09": (s) => n(s)[0],
        "r3-09": (s) => n(s)[0],
        // 분자식
        [Mo + "p2"]: (s) => parseFormula(formulaIn(s)).coef,
        [Mo + "a4"]: (s) => countOf(formulaIn(s), "H"),
        [Mo + "g3-2"]: (s) => n(s)[0] * atomsOf(formulaIn(s)),
        "r1-10": (s) => countOf(formulaIn(s), "H"),
        "r1-17": (s) => atomsOf(formulaIn(s)),
        "r1-22": (s) =>
          n(s)[0] * countOf("H₂O", "H") + n(s)[1] * countOf("NH₃", "H"),
        "r2-10": (s) => atomsOf(formulaIn(s)),
        "r2-17": (s) => atomsOf(formulaIn(s)),
        "r2-22": (s) =>
          n(s)[0] * countOf("NH₃", "H") + n(s)[1] * countOf("CH₄", "H"),
        "r3-10": (s) => countOf(formulaIn(s), "H"),
        "r3-17": (s) => n(s)[0] * atomsOf(formulaIn(s)),
        // 이온의 전자 수
        [Io + "a3"]: ionElectrons,
        [Io + "g2-1"]: ionElectrons,
        [Io + "g2-2"]: ionElectrons,
        "r1-14": ionElectrons,
        "r1-23": ionElectrons,
        "r2-14": ionElectrons,
        "r2-23": ionElectrons,
        "r3-14": ionElectrons,
        // 전하의 합 0
        [Io + "d1"]: balance,
        [Io + "g4-1"]: balance,
        [Io + "g4-3"]: balance,
        "r1-24": balance,
        "r2-24": balance,
        "r2-25": balance,
        "r3-25": balance,
        [Io + "g4-2"]: (s) => sum(minPair(s)),
        "r1-25": (s) => sum(minPair(s)),
        "r3-24": (s) => minPair(s)[0],
        "r3-22": (s) => (n(s)[0] * n(s)[2]) / n(s)[1],
      },
      facts: {
        // 주기율표 자리(주기·족)
        [Pe + "p2"]: (_s, p) => sortBy(itemsOf(p), zOf),
        [Pe + "r1"]: (_s, p) => choose(p, (o) => grpOf(o) === grpOf("헬륨")),
        [Pe + "r2"]: () => [`${grpOf("네온")}족`],
        [Pe + "r3"]: (_s, p) => choose(p, (o) => grpOf(o) === grpOf("염소")),
        [Pe + "a3"]: (_s, p) => choose(p, (o) => perOf(o) === perOf("나트륨")),
        [Pe + "d2"]: () => [`${grpOf("리튬")}족`],
        [Pe + "g1-1"]: (_s, p) => choose(p, (o) => perOf(o) === 2 && grpOf(o) === 1),
        [Pe + "g1-3"]: (_s, p) => pairs(leftOf(p), (x) => `${grpOf(x)}족`),
        [Pe + "g3-3"]: (s, p) => choose(p, (o) => Number(o) !== n(s)[0] && byZ(Number(o))[2] === byZ(n(s)[0])[2]),
        // 불꽃 색 기록표
        [El + "r1"]: (_s, p) => only(optsOf(p), flameOf(p)("칼륨")),
        [El + "r2"]: (_s, p) =>
          only(
            optsOf(p),
            names(p).find((x) => cellS(p, 0)(x) === "청록색") ?? bad("청록색"),
          ),
        [El + "a1"]: (_s, p) => only(optsOf(p), flameOf(p)("칼륨")),
        [El + "a3"]: (_s, p) =>
          only(
            optsOf(p),
            Object.keys(FLAME).find((m) => flameOf(p)(m) === "보라색") ??
              bad("보라색"),
          ),
        [El + "g1-1"]: (_s, p) =>
          only(
            optsOf(p),
            names(p).find((x) => cellS(p, 0)(x) === "빨간색") ?? bad("빨간색"),
          ),
        [El + "g1-3"]: (_s, p) => only(optsOf(p), flameOf(p)("나트륨")),
        "r1-08": (_s, p) => pairs(leftOf(p), look(FLAME)),
        // 선 스펙트럼 기록표
        [El + "g2-1"]: (_s, p) => [
          argBy(names(p), (x) => linesOf(p)(x).length, 1),
        ],
        [El + "g2-2"]: (s, p) =>
          only(
            optsOf(p),
            names(p).find((x) => sameSet(linesOf(p)(x), n(s))) ?? bad(s),
          ),
        [El + "g2-3"]: (_s, p) =>
          only(
            optsOf(p),
            linesOf(p)("B")
              .map((x) => `${x} nm`)
              .join("와 "),
          ),
        [El + "g3-1"]: (s, p) => {
          const hits = optsOf(p).filter((o) =>
            sameSet(unionOf(p, o.split("와 ")), n(s)),
          );
          if (hits.length !== 1) throw new Error("맞는 조합이 하나가 아님");
          return hits;
        },
        [El + "g3-2"]: (_s, p) =>
          only(optsOf(p), `${unionOf(p, ["B", "D"]).length}개`),
        // 원소 여부
        [El + "g1-2"]: (s) => pick(circled(s), fact(ELEMENT)),
        "r1-21": (s) => pick(circled(s), fact(ELEMENT)),
        "r3-21": (s) => pick(circled(s), fact(MOLECULAR)),
        // 원자 기록표
        [At + "r1"]: (_s, p) => cell(p, 1)("산소"),
        [At + "r2"]: (_s, p) =>
          only(
            optsOf(p),
            names(p).find((x) => cellS(p, 0)(x) === "+6") ?? bad("+6"),
          ),
        [At + "r3"]: (_s, p) =>
          Number(cellS(p, 0)("나트륨")) - cell(p, 1)("나트륨"),
        [At + "g1-1"]: (_s, p) => cell(p, 1)("탄소"),
        [At + "g1-2"]: (_s, p) => [argBy(optsOf(p), cell(p, 1), 1)],
        [At + "g1-3"]: (_s, p) => cell(p, 1)("수소") + cell(p, 1)("산소"),
        [At + "g3-1"]: (_s, p) => sum(names(p).map(cell(p, 1))),
        [At + "g3-2"]: (_s, p) => cell(p, 1)("나트륨") - cell(p, 1)("탄소"),
        // 분자식 기록표
        [Mo + "r1"]: (_s, p) => atomsOf(formulaOf(p)("암모니아")),
        [Mo + "r2"]: (_s, p) =>
          only(
            optsOf(p),
            names(p)
              .filter((x) => countOf(formulaOf(p)(x), "C") > 0)
              .join("와 "),
          ),
        [Mo + "r3"]: (_s, p) => countOf(formulaOf(p)("메테인"), "H"),
        [Mo + "a1"]: (s, p) =>
          n(s)[0] * countOf(formulaOf(p)("이산화 탄소"), "O"),
        [Mo + "a2"]: (_s, p) => [
          argBy(optsOf(p), (x) => atomsOf(formulaOf(p)(x)), 1),
        ],
        [Mo + "g1-1"]: (_s, p) => atomsOf(formulaOf(p)("물")),
        [Mo + "g1-3"]: (_s, p) =>
          only(
            optsOf(p),
            names(p).find((x) => countOf(formulaOf(p)(x), "N") > 0) ?? bad("N"),
          ),
        [Mo + "g2-1"]: (s, p) =>
          n(s)[0] * countOf(formulaOf(p)("물"), "O") +
          n(s)[1] * countOf(formulaOf(p)("이산화 탄소"), "O"),
        [Mo + "g2-2"]: (_s, p) => 3 * atomsOf(formulaOf(p)("메테인")),
        [Mo + "g2-3"]: (s, p) => {
          const f = formulaOf(p)("암모니아");
          return only(
            optsOf(p),
            `${Math.min(n(s)[0] / countOf(f, "H"), n(s)[1] / countOf(f, "N"))}개`,
          );
        },
        [Mo + "g3-1"]: (_s, p) =>
          only(
            optsOf(p),
            names(p).find(
              (x) =>
                countOf(formulaOf(p)(x), "C") === 1 &&
                countOf(formulaOf(p)(x), "H") === 4,
            ) ?? bad("CH₄"),
          ),
        [Mo + "g1-2"]: (_s, p) => pairs(leftOf(p), look(SYMBOL)),
        "r2-08": (_s, p) => pairs(leftOf(p), look(SYMBOL)),
        // 이온식
        [Io + "g1-2"]: (_s, p) => pairs(leftOf(p), look(ION)),
        "r3-08": (_s, p) => pairs(leftOf(p), look(ION)),
        [Io + "g1-3"]: (s) => pick(circled(s), (x) => charge(x) > 0),
        "r2-21": (s) => pick(circled(s), (x) => charge(x) < 0),
        [Io + "g2-3"]: (s, p) =>
          only(
            optsOf(p),
            n(s)[0] - n(s)[1] > 0
              ? "양이온"
              : n(s)[0] - n(s)[1] < 0
                ? "음이온"
                : "중성 원자",
          ),
        "r2-18": (s, p) =>
          only(
            optsOf(p),
            n(s)[0] - n(s)[1] > 0
              ? "양이온"
              : n(s)[0] - n(s)[1] < 0
                ? "음이온"
                : "중성 원자",
          ),
        "r1-18": (s, p) =>
          only(optsOf(p), `Mg${["", "", "²", "³"][n(s)[0] - n(s)[1]]}⁺`),
        "r3-23": (s, p) => only(optsOf(p), String(n(s)[0] - n(s)[1])),
        "r1-12": (_s, p) => sortBy(itemsOf(p), idx(NA_ION)),
        "r2-12": (_s, p) => sortBy(itemsOf(p), idx(ELECTROLYSIS)),
        // 앙금 기록표
        [Io + "r1"]: (_s, p) =>
          only(
            optsOf(p),
            names(p).find((x) => cellS(p, 0)(x) === "변화 없음") ??
              bad("변화 없음"),
          ),
        [Io + "r2"]: (_s, p) =>
          only(
            optsOf(p),
            cellS(p, 0)("염화 나트륨 + 질산 은").replace(" 앙금", ""),
          ),
        [Io + "r3"]: (_s, p) =>
          names(p).filter((x) => cellS(p, 0)(x).endsWith("앙금")).length,
        [Io + "g1-1"]: (_s, p) =>
          only(
            optsOf(p),
            (
              names(p).find(
                (x) =>
                  x.includes("염화 바륨") && cellS(p, 0)(x).endsWith("앙금"),
              ) ?? bad("염화 바륨")
            ).split(" + ")[0],
          ),
        [Io + "g3-3"]: (_s, p) =>
          only(optsOf(p), `${cellS(p, 0)("염화 칼슘 + 탄산 나트륨")}이 생긴다`),
      },
      key: {
        [Pe + "c1"]: ["양성자와 중성자"],
        [Pe + "c3"]: ["같은 세로줄(족)"],
        [Pe + "p1"]: ["양성자 수"],
        [Pe + "a4"]: ["왼쪽과 가운데"],
        [Pe + "d1"]: ["아직 발견되지 않은 원소가 들어갈 자리라고 보았다"],
        [Pe + "g2-3"]: ["같은 원소이다"],
        [Pe + "g3-1"]: ["칼륨보다 더 세게 반응할 것이다"],
        [At + "c1"]: ["원자핵"],
        [At + "c2"]: ["(-)전하"],
        [At + "c3"]: ["(+)전하"],
        [At + "p1"]: ["원자핵의 (+)전하량과 전자 전체의 (-)전하량이 같아서"],
        [At + "a2"]: ["+12"],
        [At + "a3"]: ["경기장 가운데의 작은 구슬"],
        [At + "a4"]: ["원자핵"],
        [At + "a5"]: ["원자핵의 전하와 전자 수"],
        [At + "d1"]: ["새로운 실험 증거가 나와서"],
        [At + "d2"]: ["오늘날에는 원자 속에 원자핵과 전자가 있다고 본다"],
        [At + "g2-1"]: ["9개"],
        [At + "g2-3"]: ["전기적으로 중성이다"],
        [At + "g3-3"]: ["A와 B는 서로 다른 원소의 원자이다"],
        [El + "c1"]: ["더 이상 다른 물질로 분해되지 않는 기본 성분이다"],
        [El + "c2"]: ["수소와 산소"],
        [El + "c3"]: ["철"],
        [El + "p1"]: ["둘 다 나트륨 원소가 들어 있어서"],
        [El + "p2"]: ["물질 속 금속 원소의 종류"],
        [El + "r3"]: ["들어 있는 금속 원소가 달라서"],
        [El + "a2"]: ["나트륨"],
        [El + "a4"]: ["원소가 아니다"],
        [El + "a5"]: ["분광기로 선 스펙트럼을 비교한다"],
        [El + "d1"]: ["섞인 각 원소의 선이 모두 나타난다"],
        [El + "d2"]: ["태양을 이루는 원소"],
        [El + "g3-3"]: ["B는 들어 있고 A는 들어 있지 않다"],
        [Io + "c1"]: ["양이온"],
        [Io + "c2"]: ["(-)전하"],
        [Io + "c3"]: ["염화 이온"],
        [Io + "p1"]: ["마그네슘 원자가 전자 2개를 잃었다"],
        [Io + "p2"]: ["(-)극"],
        [Io + "a1"]: ["(+)극"],
        [Io + "a2"]: ["염화 이온"],
        [Io + "a4"]: ["O²⁻"],
        [Io + "a5"]: ["만나서 앙금을 만드는 이온끼리의 조합이 없어서"],
        [Io + "d2"]: ["1 : 2"],
        [Io + "g3-1"]: ["염화 이온과 황산 이온"],
        [Io + "g3-2"]: ["(-)극"],
        [Mo + "c1"]: ["O"],
        [Mo + "c2"]: ["Na"],
        [Mo + "c3"]: ["철"],
        [Mo + "p1"]: ["분자 1개 속 수소 원자의 수"],
        [Mo + "a3"]: ["물의 성질을 잃는다"],
        [Mo + "a5"]: ["CO는 탄소와 산소로 된 분자, Co는 원소 하나의 기호이다"],
        [Mo + "d1"]: ["철"],
        [Mo + "d2"]: ["나트륨과 염소가 1 : 1의 비율로 모여 있다"],
        [Mo + "g3-3"]: ["분자를 이루는 원자의 수가 달라서"],
        "r1-01": ["원소"],
        "r1-02": ["나트륨"],
        "r1-03": ["전자"],
        "r1-04": ["N"],
        "r1-05": ["분자"],
        "r1-06": ["음이온"],
        "r1-07": ["염화 이온"],
        "r1-11": ["전자 1개를 잃었다"],
        "r1-13": ["둘 다 노란색이다"],
        "r1-15": ["염화 바륨 수용액"],
        "r1-16": ["원소가 아니다"],
        "r1-19": ["(-)극"],
        "r1-20": ["선 스펙트럼을 비교한다"],
        "r2-01": ["수소"],
        "r2-02": ["칼륨"],
        "r2-03": ["(+)전하, 중성"],
        "r2-04": ["염소"],
        "r2-05": ["분자의 개수"],
        "r2-06": ["(+)극"],
        "r2-07": ["흰색"],
        "r2-11": ["O²⁻"],
        "r2-13": ["구리"],
        "r2-15": ["염화 칼륨 수용액"],
        "r2-16": ["같은 원소의 원자이다"],
        "r2-19": ["바닷물에 염화 이온이 들어 있어서"],
        "r2-20": ["원래 물질의 성질을 잃는다"],
        "r3-01": ["물"],
        "r3-02": ["물질 속 금속 원소"],
        "r3-03": ["원자핵"],
        "r3-04": ["첫 글자는 대문자, 둘째 글자는 소문자로 쓴다"],
        "r3-05": ["산소 원자 2개"],
        "r3-06": ["양이온"],
        "r3-07": ["물에 녹지 않는 고체"],
        "r3-11": ["3개 잃었다"],
        "r3-12": ["물 분자", "수소 원자", "원자핵"],
        "r3-13": ["노란색"],
        "r3-15": ["흰색 앙금이 생긴다"],
        "r3-16": ["X와 Y는 같은 원소의 원자이다"],
        "r3-18": ["염화 이온"],
        "r3-19": ["황산 이온"],
        "r3-20": ["원소마다 밝은 선의 위치가 다르다"],
      },
    });
  });
});
