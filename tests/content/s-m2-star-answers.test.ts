import { describe, expect, it } from "vitest";
import type { Problem } from "@/lib/content/types";
import { checkUnit, circled, nums, pick, unitProblems } from "./science-key";

/**
 * 중2 별과 우주 (T146) 정답 검증.
 * 연주 시차 기록표는 "거리(pc) = 1 ÷ 연주 시차(″)"로, 등급 기록표는 "5등급 차이 = 100배, (겉보기 − 절대) 등급으로 거리 = 10 × 10^((m − M) ÷ 5) pc"과
 * "파란색일수록 뜨겁다"로, 성단 기록표는 산개·구상 성단의 특징 표로, 은하 기록표는 "멀어지는 속도가 거리에 비례"로 다시 읽고 계산한다.
 * 단원 평가의 수는 지문의 수로 같은 식을 써서 다시 계산하고, 짝짓기·모두 고르기·순서는 사실 표로 확인한다.
 * 사실 표는 2022 개정 중학교 과학 2 「별과 우주」(별의 거리와 밝기, 우리은하, 우주 팽창과 탐사) 내용으로 검토했다.
 */
const n = nums;
/** 지문의 수 (−, - 부호까지) */
const sgn = (s: string) =>
  [...s.matchAll(/[−-]?\d+(?:\.\d+)?/g)].map((m) =>
    Number(m[0].replace("−", "-")),
  );
const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
const ratio = (dm: number) => r6(100 ** (dm / 5));
const pcOf = (m: number, M: number) => r6(10 * 10 ** ((m - M) / 5));
const magAt = (M: number, pc: number) => r6(M + 5 * Math.log10(pc / 10));
type Table = { caption: string; headers: string[]; rows: string[][] };
const cfg = (p: Problem) => p.visual?.config as Table;
const names = (p: Problem) => cfg(p).headers.slice(1);
const optsOf = (p: Problem) =>
  p.answer.kind === "choice" ? p.answer.options : [];
const itemsOf = (p: Problem) =>
  p.answer.kind === "order" ? p.answer.items : [];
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
const idx = (list: string[]) => (x: string) =>
  list.includes(x) ? list.indexOf(x) : bad(x);
const sortBy = (items: string[], key: (x: string) => number) =>
  [...items].sort((a, b) => key(a) - key(b));
const argBy = (xs: string[], f: (x: string) => number, sign: 1 | -1) =>
  [...xs].sort((a, b) => sign * (f(b) - f(a)))[0];

/** 연주 시차 기록표 */
const PLX = "연주 시차(″)";
const plx = (p: Problem) => (s: string) => num(p)(PLX, s);
const pc = (p: Problem) => (s: string) => r6(1 / plx(p)(s));
/** 등급 기록표 */
const app = (p: Problem) => (s: string) => num(p)("겉보기 등급", s);
const abs = (p: Problem) => (s: string) => num(p)("절대 등급", s);
const COLOR = [
  "파란색",
  "청백색",
  "흰색",
  "황백색",
  "노란색",
  "주황색",
  "붉은색",
];
const hot = (c: string) => idx(COLOR)(c);
const colorOf = (p: Problem) => (s: string) => at(p)("색", s);
/** 성단 기록표 */
const cols = (p: Problem, row: string, f: (v: string) => boolean) =>
  names(p).filter((c) => f(at(p)(row, c)));
/** 은하 기록표 */
const dist = (p: Problem) => (s: string) => num(p)("거리(억 광년)", s);
const speed = (p: Problem) => (s: string) => num(p)("멀어지는 속도(km/s)", s);
const rate = (p: Problem) =>
  one([...new Set(names(p).map((g) => r6(speed(p)(g) / dist(p)(g))))]);

const NEBULA: Record<string, string> = {
  "방출 성운": "스스로 빛을 낸다",
  "반사 성운": "별빛을 반사한다",
  "암흑 성운": "뒤의 빛을 가린다",
};
const EXPLORE: Record<string, string> = {
  인공위성: "지구 둘레를 돌며 관측하고 통신한다",
  탐사선: "천체에 직접 가서 조사한다",
  "우주 망원경": "대기 밖에서 먼 천체를 관측한다",
};
const TEMP_WORD: Record<string, string> = {
  파란색: "가장 높다",
  노란색: "중간이다",
  붉은색: "가장 낮다",
};
const CLUSTER: Record<string, boolean> = {
  "산개 성단": true,
  "구상 성단": true,
  "방출 성운": false,
  "반사 성운": false,
  "암흑 성운": false,
};
const TELESCOPE: Record<string, boolean> = {
  "스푸트니크 1호": false,
  다누리: false,
  "허블 우주 망원경": true,
  "제임스 웹 우주 망원경": true,
  "보이저 1호": false,
};
const SIZE = ["지구", "태양계", "우리은하", "우주"];
const YEAR: Record<string, number> = {
  "스푸트니크 1호 발사": 1957,
  "아폴로 11호 달 착륙": 1969,
  "허블 우주 망원경 발사": 1990,
  "다누리 발사": 2022,
};
/** 별의 수 범위의 윗값 */
const COUNT: Record<string, number> = {
  "수십~수만 개": 1e4,
  "수만~수십만 개": 1e5,
};

const count = (v: string) => (v in COUNT ? COUNT[v] : bad(v));
const year = (x: string) => (x in YEAR ? YEAR[x] : bad(x));

const NODES = [
  "s.m2.star.distance",
  "s.m2.star.bright",
  "s.m2.star.galaxy",
  "s.m2.star.universe",
];
const problems = unitProblems(NODES, "s.m2.ut.star");
const Ds = "s.m2.star.distance/",
  Br = "s.m2.star.bright/",
  Gx = "s.m2.star.galaxy/",
  Un = "s.m2.star.universe/";
const get = (id: string) => problems.get(id) ?? bad(id);

describe("별과 우주 정답 (개념 노드와 단원 평가)", () => {
  it("기록표는 모형과 맞는다: 연주 시차, 등급과 색, 성단, 은하의 속도", () => {
    const d = get(Ds + "r1");
    const ps = names(d).map(plx(d));
    expect(
      ps.every((x, i) => i === 0 || x < ps[i - 1]),
      "뒤로 갈수록 연주 시차가 작다",
    ).toBe(true);
    const m = get(Br + "r1");
    for (const s of names(m)) expect(COLOR, s).toContain(colorOf(m)(s));
    const c = get(Gx + "r1");
    expect(at(c)("별의 나이", "산개 성단")).toBe("비교적 젊음");
    expect(at(c)("주로 보이는 별의 색", "구상 성단")).toBe("붉은색");
    const u = get(Un + "r1");
    expect(rate(u)).toBeGreaterThan(0);
  });

  it("기록표 다시 읽기, 지문의 수로 다시 계산, 사실 표, 정답 글", () => {
    checkUnit(problems, {
      numbers: {
        [Ds + "p1"]: (s) => r6(1 / n(s)[0]),
        [Ds + "a2"]: (s) => r6(1 / n(s)[0]),
        [Ds + "a3"]: (s) => r6(1 / n(s)[0]),
        [Ds + "d2"]: (s) => r6((1 / n(s)[0]) * n(s).at(-1)!),
        [Br + "c2"]: (s) => ratio(n(s)[1] - n(s)[0]),
        [Br + "d1"]: (s) => magAt(n(s)[0], n(s)[1]),
        [Br + "d2"]: (s) => n(s)[0] ** 2,
        [Br + "g4-1"]: (s) => r6(n(s)[1] ** n(s)[2]),
        [Br + "g4-2"]: (s) => ratio(sgn(s)[1] - sgn(s)[0]),
        [Br + "g4-3"]: (s) => r6(5 * Math.log10(n(s)[1] / n(s)[0])),
        [Gx + "g3-2"]: (s) => n(s)[0] / 2 - n(s)[1],
        "r1-09": (s) => r6(1 / n(s)[0]),
        "r1-11": (s) => ratio(n(s)[1] - n(s)[0]),
        "r1-13": (s) => r6(n(s)[0] * n(s).at(-1)!),
        "r1-22": (s) => r6((1 / n(s)[0]) * n(s).at(-1)!),
        "r1-23": (s) => n(s)[0] ** 2,
        "r1-24": (s) => magAt(n(s)[0], n(s)[1]),
        "r1-25": (s) => r6(n(s)[2] / n(s)[1]),
        "r2-09": (s) => r6(1 / n(s)[0]),
        "r2-11": (s) => ratio(n(s)[1] - n(s)[0]),
        "r2-13": (s) => r6(n(s)[0] * n(s).at(-1)!),
        "r2-22": (s) => r6(1 / (n(s)[1] / 2)),
        "r2-23": (s) => pcOf(n(s)[0], n(s)[1]),
        "r2-24": (s) => ratio(n(s)[0]),
        "r2-25": (s) => n(s)[1] * n(s)[2],
        "r3-09": (s) => r6(1 / n(s)[0]),
        "r3-11": (s) => ratio(n(s)[1] - n(s)[0]),
        "r3-13": (s) => r6(n(s)[0] * n(s).at(-1)!),
        "r3-22": (s) => r6(1 / n(s)[0]),
        "r3-23": () => (1 / (1 / 2)) ** 2,
        "r3-24": (s) => pcOf(n(s)[0], n(s)[1]),
        "r3-25": (s) => r6(n(s)[1] ** n(s)[2]),
      },
      facts: {
        // 연주 시차 기록표
        [Ds + "r1"]: (_s, p) => only(optsOf(p), argBy(names(p), plx(p), 1)),
        [Ds + "r2"]: (_s, p) => pc(p)("B"),
        [Ds + "r3"]: (_s, p) => r6(pc(p)("D") / pc(p)("A")),
        [Ds + "g1-1"]: (_s, p) => only(optsOf(p), argBy(names(p), plx(p), -1)),
        [Ds + "g1-2"]: (_s, p) => pc(p)("C"),
        [Ds + "g1-3"]: (s, p) => r6(pc(p)("B") * n(s).at(-1)!),
        [Ds + "g2-1"]: (s, p) => r6(plx(p)("A") / n(s)[0]),
        [Ds + "g2-2"]: (_s, p) => r6(pc(p)("D") - pc(p)("C")),
        // 등급 기록표
        [Br + "r1"]: (_s, p) => only(optsOf(p), argBy(names(p), app(p), -1)),
        [Br + "r2"]: (_s, p) => only(optsOf(p), argBy(names(p), abs(p), -1)),
        [Br + "r3"]: (_s, p) =>
          only(
            optsOf(p),
            argBy(names(p), (s) => hot(colorOf(p)(s)), -1),
          ),
        [Br + "a1"]: (_s, p) =>
          only(
            optsOf(p),
            names(p)
              .filter((s) => app(p)(s) === abs(p)(s))
              .join("와 "),
          ),
        [Br + "a2"]: (_s, p) =>
          only(
            optsOf(p),
            argBy(names(p), (s) => app(p)(s) - abs(p)(s), 1),
          ),
        [Br + "a3"]: (_s, p) =>
          only(
            optsOf(p),
            argBy(names(p), (s) => hot(colorOf(p)(s)), 1),
          ),
        [Br + "a5"]: (_s, p) => ratio(app(p)("B") - app(p)("C")),
        [Br + "g1-1"]: (_s, p) => app(p)("D") - app(p)("A"),
        [Br + "g1-2"]: (_s, p) =>
          only(optsOf(p), one(names(p).filter((s) => app(p)(s) < abs(p)(s)))),
        [Br + "g1-3"]: (_s, p) =>
          only(optsOf(p), sortBy(names(p), (s) => hot(colorOf(p)(s)))[1]),
        [Br + "g2-1"]: (_s, p) => pcOf(app(p)("B"), abs(p)("B")),
        [Br + "g2-2"]: (_s, p) => pcOf(app(p)("C"), abs(p)("C")),
        [Br + "g2-3"]: (s, p) => magAt(abs(p)("D"), n(s)[0]),
        // 성단 기록표
        [Gx + "r1"]: (_s, p) =>
          only(
            optsOf(p),
            one(cols(p, "별의 나이", (v) => v === "비교적 젊음")),
          ),
        [Gx + "r2"]: (_s, p) =>
          only(
            optsOf(p),
            one(cols(p, "주로 보이는 별의 색", (v) => v === "붉은색")),
          ),
        [Gx + "r3"]: (_s, p) =>
          only(
            optsOf(p),
            one(cols(p, "주로 있는 곳", (v) => v.includes("나선팔"))),
          ),
        [Gx + "a2"]: (_s, p) =>
          only(
            optsOf(p),
            argBy(names(p), (c) => count(at(p)("별의 수", c)), 1),
          ),
        [Gx + "g1-1"]: (_s, p) =>
          only(optsOf(p), one(cols(p, "모양", (v) => v.includes("공 모양")))),
        [Gx + "g1-2"]: (_s, p) =>
          only(
            optsOf(p),
            one(cols(p, "주로 있는 곳", (v) => v.includes("중심부"))),
          ),
        [Gx + "g1-3"]: (_s, p) =>
          only(
            optsOf(p),
            one(cols(p, "주로 보이는 별의 색", (v) => v === "파란색")),
          ),
        // 은하 기록표
        [Un + "r1"]: (_s, p) => only(optsOf(p), argBy(names(p), speed(p), 1)),
        [Un + "r2"]: (_s, p) => rate(p),
        [Un + "a1"]: (s, p) => n(s)[0] * rate(p),
        [Un + "g1-1"]: (_s, p) => speed(p)("C"),
        [Un + "g1-2"]: (_s, p) => r6(speed(p)("D") / speed(p)("A")),
        [Un + "g1-3"]: (_s, p) =>
          only(
            optsOf(p),
            rate(p) > 0 ? "거리가 2배면 속도도 2배인 비례 관계" : bad("비례"),
          ),
        [Un + "g2-1"]: (s, p) => r6(n(s)[0] / rate(p)),
        [Un + "g3-1"]: (_s, p) => sortBy(itemsOf(p), year),
        // 짝짓기·모두 고르기·순서
        "r1-08": (_s, p) => pairs(leftOf(p), look(NEBULA)),
        "r2-08": (_s, p) => pairs(leftOf(p), look(EXPLORE)),
        "r3-08": (_s, p) => pairs(leftOf(p), look(TEMP_WORD)),
        "r1-21": (s) => pick(circled(s), fact(CLUSTER)),
        "r2-21": (s) => pick(circled(s), (c) => hot(c) < hot("노란색")),
        "r3-21": (s) => pick(circled(s), fact(TELESCOPE)),
        "r1-12": (_s, p) =>
          sortBy(itemsOf(p), (x) => hot(x.replace(" 별", ""))),
        "r2-12": (_s, p) => sortBy(itemsOf(p), (x) => 1 / n(x)[0]),
        "r3-12": (_s, p) => sortBy(itemsOf(p), idx(SIZE)),
      },
      key: {
        [Br + "c1"]: ["1등급 별"],
        [Br + "c3"]: ["1/4로 어두워진다"],
        [Br + "p1"]: ["절대 등급"],
        [Br + "p2"]: ["10 pc보다 멀다"],
        [Br + "a4"]: ["태양"],
        [Br + "g3-1"]: ["B"],
        [Br + "g3-2"]: ["어두워진다"],
        [Br + "g3-3"]: ["노란색을 거쳐 흰색 쪽으로 바뀐다"],
        [Ds + "c1"]: ["지구가 태양 둘레를 공전해서"],
        [Ds + "c2"]: ["절반"],
        [Ds + "c3"]: ["가까운 별"],
        [Ds + "p2"]: ["빛이 1년 동안 가는 거리"],
        [Ds + "a1"]: ["점점 멀어진다"],
        [Ds + "a4"]: ["더 크게 잰다"],
        [Ds + "a5"]: ["지구 자전 때문에 생긴 움직임이라서"],
        [Ds + "d1"]: ["100년 전"],
        [Ds + "g2-3"]: ["실제의 절반으로 나온다"],
        [Ds + "g3-1"]: ["6개월"],
        [Ds + "g3-2"]: ["아주 멀리 있어 위치가 거의 변하지 않는 별"],
        [Ds + "g3-3"]: ["10 pc"],
        [Gx + "c1"]: ["우리은하"],
        [Gx + "c2"]: ["가운데가 볼록한 원반"],
        [Gx + "c3"]: ["중심에서 약 3만 광년 떨어진 나선팔"],
        [Gx + "p1"]: ["구상 성단"],
        [Gx + "p2"]: ["암흑 성운"],
        [Gx + "a1"]: ["여름철 밤에 우리은하 중심 방향을 보게 되어서"],
        [Gx + "a3"]: ["방출 성운"],
        [Gx + "a4"]: ["막대 모양 중심부를 나선팔이 휘감은 모양"],
        [Gx + "a5"]: ["약 10만 년"],
        [Gx + "d1"]: ["원반 모양 은하의 안쪽에서 원반을 보아서"],
        [Gx + "d2"]: ["붉은 별이 많다"],
        [Gx + "g2-1"]: ["반사 성운"],
        [Gx + "g2-2"]: ["암흑 성운"],
        [Gx + "g2-3"]: ["별의 모임인지, 가스와 먼지의 모임인지"],
        [Gx + "g3-1"]: ["중심부가 볼록해 별이 많이 모여 있어서"],
        [Gx + "g3-3"]: ["나선팔에서 새로운 별이 많이 태어난다"],
        [Un + "c1"]: ["더 빨리 멀어진다"],
        [Un + "c2"]: ["특별한 중심이 없다"],
        [Un + "c3"]: ["외부 은하"],
        [Un + "p1"]: ["약 138억 년 전"],
        [Un + "p2"]: ["우주 망원경"],
        [Un + "r3"]: ["멀리 있는 은하일수록 더 빨리 멀어진다"],
        [Un + "a2"]: ["팽창에 특별한 중심이 없다"],
        [Un + "a3"]: ["달 탐사선"],
        [Un + "a4"]: ["2022년"],
        [Un + "a5"]: ["위성 위치 확인으로 길을 찾는 내비게이션"],
        [Un + "d1"]: ["은하들이 한곳으로 모인다"],
        [Un + "d2"]: ["은하 사이의 공간"],
        [Un + "g2-2"]: ["더 멀리 있던 R"],
        [Un + "g2-3"]: ["어느 점에서 보아도 다른 점들이 멀어진다"],
        [Un + "g3-2"]: ["오랜 시간 먼 거리를 가야 해 사람이 견디기 어려워서"],
        [Un + "g3-3"]: ["기상 위성"],
        "r1-01": ["″(초)"],
        "r1-02": ["등급"],
        "r1-03": ["밝다"],
        "r1-04": ["지구에서 본 우리은하의 일부"],
        "r1-05": ["방출 성운"],
        "r1-06": ["파란색"],
        "r1-07": ["빅뱅 우주론"],
        "r1-10": ["0.2″인 별"],
        "r1-14": ["10 pc"],
        "r1-15": ["비교적 젊고 파란 별이 많다"],
        "r1-16": ["X"],
        "r1-17": ["약 2배"],
        "r1-18": ["수많은 별이 모여 있다"],
        "r1-19": ["비교적 가까운 별"],
        "r1-20": ["스마트폰 지도로 길 찾기"],
        "r2-01": ["연주 시차가 1″인 별까지의 거리"],
        "r2-02": ["절대 등급"],
        "r2-03": ["약 10만 광년"],
        "r2-04": ["구상 성단"],
        "r2-05": ["제임스 웹"],
        "r2-06": ["약 2.5배"],
        "r2-07": ["서로 멀어진다"],
        "r2-10": ["흰 별"],
        "r2-14": ["10 pc보다 가깝다"],
        "r2-15": ["파란색"],
        "r2-16": ["가까운 별이 100배 밝게 보인다"],
        "r2-17": ["은하"],
        "r2-18": ["우리가 우리은하 안에 있어서"],
        "r2-19": ["대기가 빛을 흔들거나 막지 않는다"],
        "r2-20": ["0.2″"],
        "r3-01": ["가까워진다"],
        "r3-02": ["1광년"],
        "r3-03": ["겉보기 등급"],
        "r3-04": ["막대 모양"],
        "r3-05": ["안드로메다은하"],
        "r3-06": ["수십~수만 개"],
        "r3-07": ["다누리"],
        "r3-10": ["더 밝게 보인다"],
        "r3-14": ["10 pc보다 멀다"],
        "r3-15": ["가스와 먼지가 뒤쪽 빛을 가려서"],
        "r3-16": ["Y"],
        "r3-17": ["허블"],
        "r3-18": ["밤하늘이 어두워서"],
        "r3-19": ["일기 예보를 정확하게 한다"],
        "r3-20": ["외부 은하들이 서로 멀어지고 있다"],
      },
    });
  });
});
