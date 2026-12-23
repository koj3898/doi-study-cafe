import { describe, it } from "vitest";
import type { Problem } from "@/lib/content/types";
import { checkUnit, circled, nums, pick, unitProblems } from "./science-key";

/**
 * 중2 지권의 변화 (T140) 정답 검증.
 * 기록표 문제는 그림 속 표(지구 내부 층의 아래 경계 깊이, 광물의 특성, 식는 빠르기와 결정 크기, 해령에서의 거리와 해양 지각 나이)에서 다시 읽고,
 * 층의 두께(아래 경계 − 위 경계), 모형 축척, 판이 멀어지는 빠르기와 걸린 시간을 지문의 수로 다시 계산한다.
 * 층의 상태, 암석의 종류와 변성, 대륙 이동의 증거, 판의 경계는 사실 표로 다시 만들고, 순서 문제는 층·굳기·결정 크기·과정 차례로 다시 줄 세운다.
 * 사실 표는 2022 개정 중학교 과학 2 「지권의 변화」(지권의 구성, 암석의 종류와 순환, 대륙 이동과 판의 경계) 내용으로 검토했다.
 */
const n = nums;
const r2 = (x: number) => Math.round(x * 1e6) / 1e6;
type Table = { caption: string; headers: string[]; rows: string[][] };
const cfg = (p: Problem) => p.visual?.config as Table;
const names = (p: Problem) => cfg(p).headers.slice(1);
const cellS = (p: Problem, k: number) => (x: string) => {
  const i = names(p).indexOf(x);
  if (i < 0) throw new Error(`기록표에 없는 칸: ${x}`);
  return cfg(p).rows[k][1 + i];
};
const cell = (p: Problem, k: number) => (x: string) => Number(cellS(p, k)(x));
const argBy = (xs: string[], f: (x: string) => number, sign: 1 | -1) => [...xs].sort((a, b) => sign * (f(b) - f(a)))[0];
const optsOf = (p: Problem) => (p.answer.kind === "choice" ? p.answer.options : []);
const itemsOf = (p: Problem) => (p.answer.kind === "order" ? p.answer.items : []);
const leftOf = (p: Problem) => (p.answer.kind === "match" ? p.answer.left : []);
const sortBy = (items: string[], key: (x: string) => number) => [...items].sort((a, b) => key(a) - key(b));
function bad(x: string): never {
  throw new Error(`사실 표에 없는 항목: ${x}`);
}
const fact = (table: Record<string, boolean>) => (x: string) => (x in table ? table[x] : bad(x));
const look = (table: Record<string, string>) => (x: string) => (x in table ? table[x] : bad(x));
const pairs = (keys: string[], f: (k: string) => string) => keys.map((k) => [k, f(k)]);
const idx = (list: string[]) => (x: string) => (list.includes(x) ? list.indexOf(x) : bad(x));

/** 지구 내부: 바깥부터의 층 차례와 상태 */
const LAYERS = ["지각", "맨틀", "외핵", "내핵"];
const STATE: Record<string, string> = { 지각: "고체", 맨틀: "고체", 외핵: "액체", 내핵: "고체" };
/** 아래 경계 깊이 → 두께 (기록표 또는 지문의 괄호) */
const thickness = (bottom: (x: string) => number) => (x: string) => {
  const i = idx(LAYERS)(x);
  return bottom(x) - (i === 0 ? 0 : bottom(LAYERS[i - 1]));
};
const depthIn = (s: string) => {
  const part = s.slice(s.indexOf("(아래 경계 깊이"));
  const m = new Map<string, number>();
  for (const x of part.matchAll(/([가-힣]+) (\d+) km/g)) m.set(x[1], Number(x[2]));
  return (k: string) => m.get(k) ?? bad(k);
};
const scaleIn = (s: string) => n(s)[2]; // "반지름이 64 cm … 실제 1 km는 0.01 cm"
const tableDepth = (p: Problem) => cell(p, 0);
/** 광물 기록표 줄: 0 조흔색, 1 굳기, 2 자석, 3 염산 */
const hard = (p: Problem) => cell(p, 1);
const METHOD_BY_ROW: Record<string, string> = { 조흔색: "조흔색을 비교한다", "굳기(모스)": "굳기를 비교한다", "자석에 붙는가": "자석을 대어 본다" };
/** 지문 괄호 속 "이름 수" */
const valuesIn = (s: string) => {
  const m = new Map<string, number>();
  for (const x of s.matchAll(/([가-힣]+) (\d+(?:\.\d+)?)[,)]/g)) m.set(x[1], Number(x[2]));
  return (k: string) => m.get(k) ?? bad(k);
};
/** 암석 */
const ROCK: Record<string, string> = { 화강암: "화성암", 현무암: "화성암", 반려암: "화성암", 사암: "퇴적암", 이암: "퇴적암", 대리암: "변성암", 편마암: "변성암" };
const METAMORPH: Record<string, string> = { 석회암: "대리암", 사암: "규암", 화강암: "편마암" };
const ORIGIN: Record<string, string> = { 화성암: "마그마가 식어 굳음", 퇴적암: "퇴적물이 쌓여 굳음", 변성암: "열과 압력을 받아 성질이 변함" };
const MINERAL_TEST: Record<string, string> = { 자철석: "자석에 붙는다", 방해석: "묽은 염산에서 거품이 생긴다", 석영: "다른 광물보다 굳기가 크다" };
const CYCLE = ["화강암이 풍화되어 부서진다", "퇴적물이 쌓여 굳는다", "높은 열과 압력을 받는다"];
const COOL_SLOW: Record<string, number> = { "땅속 깊은 곳에서 천천히 식음": 0, "지표 근처에서 조금 천천히 식음": 1, "지표에서 빨리 식음": 2 };
/** 판 */
const BOUNDARY: Record<string, string> = { "발산형 경계": "해령", "수렴형 경계": "해구나 높은 산맥", "보존형 경계": "변환 단층" };
const DIVERGENT: Record<string, boolean> = { 해령: true, 해구: false, 열곡: true, "높은 습곡 산맥": false, "새 해양 지각이 생김": true };
const EVIDENCE: Record<string, boolean> = {
  "대서양 양쪽 해안선 모양이 들어맞는다": true, "해안선 모양이 들어맞는다": true, "멀리 떨어진 대륙에서 같은 화석이 나온다": true,
  "대륙을 붙이면 산맥이 이어진다": true, "지금 더운 곳에 옛 빙하의 흔적이 있다": true,
  "대륙마다 지금 사는 동물이 모두 같다": false, "대륙마다 지금 사는 동물이 같다": false, "대륙의 높이가 모두 같다": false,
};
const DRIFT = ["하나의 큰 대륙 판게아가 있었다", "대륙들이 갈라져 이동한다", "지금과 같은 대륙 배치가 되었다"];
/** 해령 기록표: 거리(km) → 나이(백만 년), 빠르기(km/백만 년)가 일정한지 확인 */
const dist = (p: Problem) => cfg(p).headers.slice(1).map(Number);
const ages = (p: Problem) => cfg(p).rows[0].slice(1).map(Number);
const ageAt = (p: Problem, d: number) => ages(p)[dist(p).indexOf(d)];
const spread = (p: Problem) => {
  const ds = dist(p), as = ages(p), v = ds.slice(1).map((d, i) => (d - ds[i]) / (as[i + 1] - as[i]));
  if (!v.every((x) => x === v[0])) throw new Error("빠르기가 일정하지 않음");
  return v[0];
};
const MAN = 10000; // "1000만" = 1000 × 10000

const NODES = ["s.m2.crust.layers", "s.m2.crust.mineral", "s.m2.crust.rock", "s.m2.crust.plate"];
const problems = unitProblems(NODES, "s.m2.ut.crust");
const Ly = "s.m2.crust.layers/", Mn = "s.m2.crust.mineral/", Rk = "s.m2.crust.rock/", Pl = "s.m2.crust.plate/";

describe("지권의 변화 정답 (개념 노드와 단원 평가)", () => {
  it("기록표 다시 읽기, 두께·축척·빠르기 다시 계산, 사실 표, 정답 글", () => {
    checkUnit(problems, {
      numbers: {
        // 지문의 층 깊이로 두께와 모형 축척
        "r1-09": (s) => thickness(depthIn(s))("외핵"),
        "r2-09": (s) => thickness(depthIn(s))("맨틀"),
        "r2-17": (s) => thickness(depthIn(s))("내핵"),
        "r1-17": (s) => thickness(depthIn(s))("맨틀") - thickness(depthIn(s))("외핵"),
        "r3-09": (s) => thickness(depthIn(s))("외핵") + thickness(depthIn(s))("내핵"),
        "r3-17": (s) => thickness(depthIn(s))("지각") + thickness(depthIn(s))("맨틀"),
        "r1-23": (s) => r2(depthIn(s)("외핵") * scaleIn(s)),
        "r2-22": (s) => r2(thickness(depthIn(s))("지각") * scaleIn(s)),
        "r3-22": (s) => r2(thickness(depthIn(s))("내핵") * scaleIn(s)),
        [Ly + "d2"]: (s) => r2(n(s)[3] * n(s)[2]),
        // 굳기
        "r1-22": (s) => {
          const h = [...s.matchAll(/\(굳기 (\d+(?:\.\d+)?)\)/g)].map((x) => Number(x[1]));
          return h.filter((x) => x > h[1]).length;
        },
        "r3-14": (s) => r2(n(s)[0] - n(s)[1]),
        "r3-23": (s) => r2(n(s)[3] / n(s)[1]),
        // 판이 멀어지는 빠르기와 시간
        "r1-14": (s) => n(s)[0] * n(s)[1],
        "r2-14": (s) => n(s)[0] / n(s)[1],
        "r2-23": (s) => n(s)[1] / n(s)[0],
        "r3-25": (s) => n(s)[1] / n(s)[0],
        "r1-25": (s) => (n(s)[0] * n(s)[1] * MAN) / n(s)[3],
        [Pl + "d2"]: (s) => (n(s)[1] * n(s)[2] * MAN) / n(s)[4],
        "r2-25": (s) => (2 * n(s)[1] * n(s)[2] * MAN) / n(s)[4],
        [Pl + "g4-1"]: (s) => (n(s)[1] * n(s)[3]) / n(s)[0] / 1e6,
      },
      facts: {
        [Ly + "a3"]: () => [
          ["지권", "암석과 흙으로 된 지구의 겉과 속"],
          ["수권", "바다, 강, 빙하, 지하수"],
          ["기권", "지구를 둘러싼 공기"],
          ["생물권", "지구에 사는 모든 생물"],
          ["외권", "기권 바깥의 우주 공간"],
        ],
        // 지구 내부 기록표
        [Ly + "r1"]: (_s, p) => thickness(tableDepth(p))("맨틀"),
        [Ly + "r2"]: (_s, p) => thickness(tableDepth(p))("외핵"),
        [Ly + "r3"]: (_s, p) => [argBy(optsOf(p), thickness(tableDepth(p)), 1)],
        [Ly + "a4"]: (_s, p) => thickness(tableDepth(p))("내핵"),
        [Ly + "g1-1"]: (_s, p) => tableDepth(p)("외핵"),
        [Ly + "g1-3"]: (_s, p) => [argBy(LAYERS, thickness(tableDepth(p)), -1)],
        [Ly + "g2-1"]: (_s, p) => thickness(tableDepth(p))("맨틀") - thickness(tableDepth(p))("외핵"),
        [Ly + "g3-1"]: (_s, p) => thickness(tableDepth(p))("외핵") + thickness(tableDepth(p))("내핵"),
        [Ly + "g3-3"]: (s, p) => r2(tableDepth(p)("맨틀") * scaleIn(s)),
        [Ly + "g2-2"]: (s) =>
          pick(circled(s), (x) => {
            const m = x.match(/^(\S+)은 (고체|액체)이다$/) ?? bad(x);
            return look(STATE)(m[1]) === m[2];
          }),
        [Ly + "g1-2"]: (_s, p) => sortBy(itemsOf(p), idx(LAYERS)),
        "r1-11": (_s, p) => sortBy(itemsOf(p), idx(LAYERS)),
        // 광물 기록표
        [Mn + "r1"]: (_s, p) => names(p).filter((x) => cellS(p, 3)(x) === "예"),
        [Mn + "r2"]: (_s, p) => hard(p)("석영"),
        [Mn + "r3"]: (_s, p) => names(p).filter((x) => cellS(p, 2)(x) === "예"),
        [Mn + "a1"]: (s, p) => optsOf(p).filter((x) => hard(p)(x) > n(s)[0]),
        [Mn + "a4"]: (_s, p) => hard(p)("석영") - hard(p)("금"),
        [Mn + "a5"]: (_s, p) => optsOf(p).filter((x) => names(p).includes(x) && cellS(p, 0)(x) === "검은색"),
        [Mn + "g1-1"]: (_s, p) => [argBy(names(p), hard(p), 1)],
        [Mn + "g1-2"]: (_s, p) => hard(p)("방해석"),
        [Mn + "g1-3"]: (_s, p) => {
          const w = names(p).filter((x) => cellS(p, 0)(x) === "흰색");
          return [`${w[0]}과 ${w[1]}`];
        },
        [Mn + "g2-1"]: (_s, p) => sortBy(itemsOf(p), hard(p)),
        [Mn + "g2-2"]: (s, p) => pick(circled(s), (x) => hard(p)(x) > hard(p)("방해석")),
        [Mn + "g2-3"]: (_s, p) => {
          const diff = cfg(p).rows.filter((r) => r[0] in METHOD_BY_ROW && cellS(p, cfg(p).rows.indexOf(r))("자철석") !== cellS(p, cfg(p).rows.indexOf(r))("황철석"));
          if (diff.length !== 1) throw new Error("다른 특성이 하나가 아님");
          return [METHOD_BY_ROW[diff[0][0]]];
        },
        [Mn + "g3-1"]: (_s, p) => optsOf(p).filter((x) => cellS(p, 0)(x) === "흰색" && cellS(p, 3)(x) === "아니요" && hard(p)(x) > 5.5),
        [Mn + "g3-2"]: (s, p) => names(p).filter((x) => hard(p)(x) >= n(s)[0]).length,
        "r2-11": (s, p) => sortBy(itemsOf(p), valuesIn(s)),
        // 식는 빠르기 기록표 (0 시간, 1 결정 크기)
        [Rk + "r1"]: (_s, p) => cell(p, 1)("따뜻한 물"),
        [Rk + "r2"]: (_s, p) => {
          const ns = sortBy(names(p), cell(p, 0));
          return [ns.every((x, i) => i === 0 || cell(p, 1)(x) > cell(p, 1)(ns[i - 1])) ? "천천히 식을수록 결정이 크다" : "빨리 식을수록 결정이 크다"];
        },
        [Rk + "r3"]: (_s, p) => [argBy(names(p), cell(p, 0), 1)],
        [Rk + "a4"]: (_s, p) => cell(p, 1)("실온의 공기") / cell(p, 1)("얼음물"),
        [Rk + "g1-1"]: (_s, p) => cell(p, 0)("얼음물"),
        [Rk + "g2-1"]: (_s, p) => sortBy(itemsOf(p), cell(p, 1)),
        [Rk + "g3-2"]: (s, p) => {
          const byTime = (t: number) => names(p).find((x) => cell(p, 0)(x) === t) ?? bad(String(t));
          return cell(p, 1)(byTime(n(s)[1])) / cell(p, 1)(byTime(n(s)[0]));
        },
        [Rk + "g1-2"]: (_s, p) => pairs(leftOf(p), look(ROCK)),
        "r1-08": (_s, p) => pairs(leftOf(p), look(ORIGIN)),
        "r2-08": (_s, p) => pairs(leftOf(p), look(MINERAL_TEST)),
        "r3-08": (_s, p) => pairs(leftOf(p), look(METAMORPH)),
        [Rk + "g2-2"]: (s) => pick(circled(s), (x) => look(ROCK)(x) === "화성암"),
        "r1-21": (s) => pick(circled(s), (x) => look(ROCK)(x) === "화성암"),
        [Rk + "g3-1"]: (_s, p) => sortBy(itemsOf(p), idx(CYCLE)),
        "r3-11": (_s, p) => sortBy(itemsOf(p), (x) => (x in COOL_SLOW ? COOL_SLOW[x] : bad(x))),
        // 해령 기록표
        [Pl + "r1"]: (s, p) => ageAt(p, n(s)[0]),
        [Pl + "r2"]: (_s, p) => [ages(p).every((x, i, xs) => i === 0 || x > xs[i - 1]) ? "해령에서 멀어질수록 해양 지각의 나이가 많다" : "거리와 나이는 관계없다"],
        [Pl + "r3"]: (_s, p) => [ageAt(p, 0) === 0 && spread(p) > 0 ? "해령에서 새 지각이 생겨 양쪽으로 이동한다" : "판은 움직이지 않는다"],
        [Pl + "a4"]: (_s, p) => spread(p),
        [Pl + "g1-1"]: (s, p) => ageAt(p, n(s)[0]),
        [Pl + "g2-1"]: (s, p) => (spread(p) * n(s)[2]) / 1e6,
        [Pl + "g3-1"]: (s, p) => n(s)[0] / spread(p),
        [Pl + "g4-3"]: (s, p) => 2 * spread(p) * n(s)[0],
        [Pl + "g1-2"]: (_s, p) => pairs(leftOf(p), look(BOUNDARY)),
        "r3-21": (s) => pick(circled(s), fact(DIVERGENT)),
        [Pl + "g2-2"]: (s) => pick(circled(s), fact(EVIDENCE)),
        "r2-21": (s) => pick(circled(s), fact(EVIDENCE)),
        [Pl + "g3-2"]: (_s, p) => sortBy(itemsOf(p), idx(DRIFT)),
      },
      key: {
        [Ly + "c1"]: ["지각"],
        [Ly + "c2"]: ["맨틀"],
        [Ly + "c3"]: ["지진파 분석"],
        [Ly + "p1"]: ["액체"],
        [Ly + "p2"]: ["고체이지만 아주 천천히 흐를 수 있다"],
        [Ly + "a1"]: ["지각의 일부"],
        [Ly + "a2"]: ["액체"],
        [Ly + "a5"]: ["대륙 지각이 더 두껍다"],
        [Ly + "d1"]: ["아주 오랜 시간 동안 천천히 흐르는 성질이 있어서"],
        [Ly + "g2-3"]: ["그 깊이에 층의 경계가 있다"],
        [Ly + "g3-2"]: ["맨틀"],
        [Mn + "c1"]: ["광물"],
        [Mn + "c2"]: ["조흔색"],
        [Mn + "c3"]: ["장석"],
        [Mn + "p1"]: ["방해석이 더 무르다"],
        [Mn + "p2"]: ["조흔색을 비교한다"],
        [Mn + "a2"]: ["방해석이 산과 반응하기 때문"],
        [Mn + "a3"]: ["자철석"],
        [Mn + "d1"]: ["다른 광물을 긁을 수 있고 쉽게 긁히지 않는다"],
        [Mn + "d2"]: ["가루로 만들면 색이 비교적 일정하게 나타나서"],
        [Mn + "g3-3"]: ["C"],
        [Pl + "c1"]: ["베게너"],
        [Pl + "c2"]: ["대륙마다 높이가 같다"],
        [Pl + "c3"]: ["판"],
        [Pl + "p1"]: ["판이 서로 멀어지며 새 해양 지각이 생긴다"],
        [Pl + "p2"]: ["판의 경계 부근"],
        [Pl + "a1"]: ["두 대륙판이 부딪쳐서"],
        [Pl + "a2"]: ["여러 판의 경계에 있어서"],
        [Pl + "a3"]: ["보존형 경계"],
        [Pl + "a5"]: ["옛날에 두 대륙이 붙어 있어서"],
        [Pl + "d1"]: ["맨틀 대류"],
        [Pl + "g1-3"]: ["지각과 맨틀 윗부분을 포함한 단단한 암석 조각이다"],
        [Pl + "g2-3"]: ["판의 경계에서 더 멀리 떨어져 있어서"],
        [Pl + "g3-3"]: ["해령을 중심으로 양쪽 모두 멀어질수록 나이가 많아진다"],
        [Pl + "g4-2"]: ["서쪽"],
        [Rk + "c1"]: ["화성암"],
        [Rk + "c2"]: ["층리가 보이고 화석이 들어 있을 수 있다"],
        [Rk + "c3"]: ["변성암"],
        [Rk + "p1"]: ["크다"],
        [Rk + "p2"]: ["대리암"],
        [Rk + "a1"]: ["지표 근처에서 빨리 식어서"],
        [Rk + "a2"]: [
          "기반암이 풍화되어 잘게 부서진 조각(모질물)이 생긴다",
          "모질물 위에서 생물이 살고 죽으며 유기물이 더해져 표토가 생긴다",
          "표토의 물질이 빗물에 녹아 아래로 스며들어 쌓이면서 심토가 생긴다",
        ],
        [Rk + "a3"]: ["석회암"],
        [Rk + "a5"]: ["암석은 오랜 시간에 걸쳐 다른 종류의 암석으로 바뀔 수 있다"],
        [Rk + "d1"]: ["높은 열과 압력"],
        [Rk + "d2"]: ["부서져 모래와 흙이 되고 퇴적물이 된다"],
        [Rk + "g1-3"]: ["화강암"],
        [Rk + "g2-3"]: ["규암"],
        [Rk + "g3-3"]: ["변성암"],
        "r1-01": ["맨틀"],
        "r1-02": ["외핵"],
        "r1-03": ["조흔색"],
        "r1-04": ["방해석"],
        "r1-05": ["화성암"],
        "r1-06": ["퇴적암"],
        "r1-07": ["베게너"],
        "r1-10": ["석영"],
        "r1-12": ["지표 근처에서 빨리 식어서"],
        "r1-13": ["수렴형 경계"],
        "r1-15": ["조흔색을 비교한다"],
        "r1-16": ["외핵은 액체이다"],
        "r1-18": ["옛날 바다 밑"],
        "r1-19": ["자철석"],
        "r1-20": ["두 대륙이 옛날에 붙어 있어서"],
        "r1-24": ["동쪽 판이 서쪽 판보다 2배 빠르게 멀어진다"],
        "r2-01": ["지각"],
        "r2-02": ["철과 니켈"],
        "r2-03": ["자철석"],
        "r2-04": ["더 무른 광물"],
        "r2-05": ["퇴적암"],
        "r2-06": ["대리암"],
        "r2-07": ["해령"],
        "r2-10": ["땅속 깊은 곳에서 천천히 식어서"],
        "r2-12": ["판의 경계"],
        "r2-13": ["용암 속 기체가 빠져나가서"],
        "r2-15": ["보존형 경계"],
        "r2-16": ["대륙 지각의 두께가 약 35 km라서"],
        "r2-18": ["따뜻한 물에서 식힌 결정이 더 크다"],
        "r2-19": ["편마암"],
        "r2-20": ["해령에서 새 지각이 생겨 양쪽으로 이동한다"],
        "r2-24": ["방해석"],
        "r3-01": ["지진파 분석"],
        "r3-02": ["내핵"],
        "r3-03": ["광물"],
        "r3-04": ["장석"],
        "r3-05": ["변성암"],
        "r3-06": ["맨틀 대류"],
        "r3-07": ["해구나 높은 산맥"],
        "r3-10": ["방해석이 산과 반응해서"],
        "r3-12": ["판의 경계에서 더 멀어서"],
        "r3-13": ["바다 밑 지층이 판의 충돌로 높이 밀려 올라가서"],
        "r3-15": ["가루의 색이 비교적 일정해서"],
        "r3-16": ["외핵 액체, 내핵 고체"],
        "r3-18": ["현무암"],
        "r3-19": ["대륙을 움직이는 힘을 설명하지 못해서"],
        "r3-20": ["C"],
        "r3-24": ["동쪽 판이 서쪽 판보다 빠르게 멀어진다"],
      },
    });
  });
});
