import { describe, expect, it } from "vitest";
import type { Problem } from "@/lib/content/types";
import { checkUnit, circled, nums, pick, unitProblems } from "./science-key";

/**
 * 중2 전기와 자기 (T145) 정답 검증.
 * 대전열 기록표는 "앞에 있는 물체가 (+)전하"라는 규칙으로, 전류 기록표는 "한 줄 회로의 전류는 어디서나 같다"로,
 * 니크롬선 기록표는 "전압 ÷ 전류가 일정(옴의 법칙)하고 길이가 2배면 저항도 2배"로, 힘의 방향 기록표는
 * "전류와 자석 가운데 하나를 바꾸면 반대, 둘 다 바꾸면 그대로"라는 모형과 맞는지 본다.
 * 저항·전류·전압은 지문과 기록표의 수로 직렬(합)·병렬(역수의 합) 식을 써서 다시 계산하고, 짝짓기·고르기·순서는 사실 표로 확인한다.
 * 사실 표는 2022 개정 중학교 과학 2 「전기와 자기」(전기의 발생, 전류·전압·저항, 전류의 자기 작용) 내용으로 검토했다.
 */
const n = nums;
const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
const ser = (...rs: number[]) => rs.reduce((a, b) => a + b, 0);
const par = (...rs: number[]) => 1 / rs.reduce((a, b) => a + 1 / b, 0);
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
/** 기록표 칸: 줄 이름 × 열 이름 */
const at = (p: Problem) => (row: string, col: string) => {
  const r = cfg(p).rows.find((x) => x[0] === row) ?? bad(row);
  const i = names(p).indexOf(col);
  if (i < 0) bad(col);
  return r[1 + i];
};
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

/** 대전열: 기록표 순서. 앞에 있을수록 (+)전하 */
const series = (p: Problem) => cfg(p).rows[0].slice(1);
const rank = (p: Problem) => (x: string) => idx(series(p))(x);
const charge = (p: Problem) => (x: string, with_: string) =>
  rank(p)(x) < rank(p)(with_) ? "(+)전하" : "(-)전하";
/** 전류 기록표 */
const amps = (p: Problem) =>
  names(p).map((c) => Number(at(p)("읽은 전류(mA)", c)));
/** 니크롬선 기록표: 저항 = 전압 ÷ 전류 */
const volts = (p: Problem) => names(p).map(Number);
const curr = (p: Problem, w: "A" | "B") =>
  cfg(p)
    .rows.find((r) => r[0] === `${w}의 전류(A)`)!
    .slice(1)
    .map(Number);
const ohms = (p: Problem, w: "A" | "B") =>
  volts(p).map((v, i) => r6(v / curr(p, w)[i]));
const R = (p: Problem, w: "A" | "B") => one([...new Set(ohms(p, w))]);
const I = (p: Problem, w: "A" | "B", v: number) =>
  curr(p, w)[volts(p).indexOf(v)] ?? bad(String(v));
/** 힘의 방향 모형: 전류와 자석 가운데 바꾼 것이 홀수 개면 반대쪽 */
const flips = (p: Problem, e: string) =>
  [at(p)("전류의 방향", e), at(p)("자석의 극", e)].filter((x) => x === "반대로")
    .length;
const side = (k: number) => (k % 2 === 0 ? "자석 바깥쪽" : "자석 안쪽");

const WATER: Record<string, string> = {
  펌프: "전지",
  "물의 흐름": "전류",
  물레방아: "전구",
};
const UNIT: Record<string, string> = { 전류: "A", 전압: "V", 저항: "Ω" };
const HAND: Record<string, string> = {
  "직선 도선의 자기장": "엄지를 전류 방향으로 하고 감아쥔 네 손가락 방향",
  "코일의 N극": "네 손가락을 전류 방향으로 감았을 때 엄지 방향",
  "자기장 속 도선이 받는 힘":
    "엄지를 전류, 네 손가락을 자기장 방향으로 펼 때 손바닥 방향",
};
const MOTOR: Record<string, boolean> = {
  선풍기: true,
  전기다리미: false,
  세탁기: true,
  전기난로: false,
  "전기 자동차": true,
};
const RAISE: Record<string, boolean> = {
  "도선을 길게 한다": true,
  "도선을 굵게 한다": false,
  "같은 저항을 직렬로 더 잇는다": true,
  "같은 저항을 병렬로 더 잇는다": false,
  "같은 길이의 더 가는 도선으로 바꾼다": true,
};
/** 같은 물질 도선: 저항 ∝ 길이 ÷ 굵기 */
const wireR = (x: string) => {
  const len = n(x)[0];
  const area = x.includes("굵기 2배") ? 2 : x.includes("굵기 절반") ? 0.5 : 1;
  return len / area;
};
/** 전자석 세기 ∝ 감은 수 × 전류 (철심이면 훨씬 셈) */
const magnetStrength = (x: string) =>
  n(x)[0] * n(x)[1] * (x.includes("철심") ? 100 : 1);
const PULSE_LEAF = [
  "(-)대전체를 금속판에 가까이 한다",
  "금속판의 전자가 금속박 쪽으로 밀려간다",
  "두 금속박이 모두 (-)전하를 띤다",
  "같은 전하끼리 밀어내 금속박이 벌어진다",
];

const NODES = [
  "s.m2.elec.static",
  "s.m2.elec.current",
  "s.m2.elec.ohm",
  "s.m2.elec.magnet",
];
const problems = unitProblems(NODES, "s.m2.ut.elec");
const St = "s.m2.elec.static/",
  Cu = "s.m2.elec.current/",
  Oh = "s.m2.elec.ohm/",
  Mg = "s.m2.elec.magnet/";
const get = (id: string) => problems.get(id) ?? bad(id);
const prevN = (id: string) => n(get(id).prompt);

describe("전기와 자기 정답 (개념 노드와 단원 평가)", () => {
  it("기록표는 모형과 맞는다: 대전열, 전류, 니크롬선, 힘의 방향", () => {
    const t = get(St + "r1");
    expect(series(t)).toEqual(["털가죽", "유리", "명주", "나무", "고무"]);
    const a = get(Cu + "r1");
    expect(new Set(amps(a)).size, "한 줄 회로의 전류는 같다").toBe(1);
    const w = get(Oh + "r1");
    expect(R(w, "B")).toBe(2 * R(w, "A"));
    const f = get(Mg + "r1");
    for (const e of names(f))
      expect(at(f)("도선이 움직인 쪽", e), e).toBe(side(flips(f, e)));
  });

  it("기록표 다시 읽기, 지문의 수로 다시 계산, 사실 표, 정답 글", () => {
    const tri = get(St + "r1");
    checkUnit(problems, {
      numbers: {
        [Cu + "c3"]: (s) => r6(n(s)[0] * 1000),
        [Oh + "p1"]: (s) => r6(n(s)[1] / n(s)[0]),
        [Oh + "p2"]: (s) => r6(n(s)[0] / n(s)[1]),
        [Oh + "a1"]: (s) => ser(n(s)[0], n(s)[1]),
        [Oh + "a2"]: (s) =>
          r6(n(s)[0] / ser(prevN(Oh + "a1")[0], prevN(Oh + "a1")[1])),
        [Oh + "a4"]: (s) => r6(par(n(s)[0], n(s)[0])),
        [Oh + "d1"]: (s) => r6(par(n(s)[0], n(s)[1])),
        [Oh + "g4-1"]: (s) => r6(ser(par(n(s)[0], n(s)[1]), n(s)[2])),
        [Oh + "g4-2"]: (s) => {
          const c = prevN(Oh + "g4-1");
          return r6(n(s)[0] / ser(par(c[0], c[1]), c[2]));
        },
        [Oh + "g4-3"]: () => {
          const c = prevN(Oh + "g4-1");
          const i = prevN(Oh + "g4-2")[0] / ser(par(c[0], c[1]), c[2]);
          return r6((i * par(c[0], c[1])) / c[0]);
        },
        "r1-09": (s) => r6(n(s)[0] * 1000),
        "r1-11": (s) => n(s)[0] * n(s)[1],
        "r1-13": (s) => r6(n(s)[1] / n(s)[0]),
        "r1-22": (s) => r6(n(s)[2] / ser(n(s)[0], n(s)[1])),
        "r1-23": (s) => r6(n(s)[2] / n(s)[0] + n(s)[2] / n(s)[1]),
        "r1-24": (s) => r6((n(s)[0] * ser(1, 1)) / par(1, 1)),
        "r1-25": (s) => r6(par(n(s)[0] / 2, n(s)[0] / 2)),
        "r2-09": (s) => r6(n(s)[0] / 1000),
        "r2-11": (s) => r6(n(s)[0] / n(s)[1]),
        "r2-13": (s) => ser(n(s)[0], n(s)[1]),
        "r2-22": (s) => r6(par(n(s)[0], n(s)[1])),
        "r2-23": (s) => r6((n(s)[2] / ser(n(s)[0], n(s)[1])) * n(s)[1]),
        "r2-24": (s) => r6(n(s)[3] / ser(par(n(s)[0], n(s)[1]), n(s)[2])),
        "r2-25": (s) => {
          const i = n(s)[3] / ser(par(n(s)[0], n(s)[1]), n(s)[2]);
          return r6((i * par(n(s)[0], n(s)[1])) / n(s)[1]);
        },
        "r3-02": (s) => r6(n(s)[0] * 1000),
        "r3-09": (s) => r6(n(s)[0] * 1000),
        "r3-11": (s) => r6(n(s)[0] * n(s)[1]),
        "r3-13": (s) => r6(par(n(s)[0], n(s)[0])),
        "r3-22": (s) => r6((n(s)[2] / ser(n(s)[0], n(s)[1])) * n(s)[0]),
        "r3-23": (s) => r6(n(s)[2] / n(s)[0] + n(s)[2] / n(s)[1]),
        "r3-24": (s) => {
          const one_ = n(s)[0] * 3;
          return ser(one_, one_, one_);
        },
        "r3-25": (s) => r6((n(s)[0] - n(s)[1] * n(s)[2]) / n(s)[2]),
      },
      facts: {
        // 대전열 기록표
        [St + "r1"]: (_s, p) =>
          only(
            optsOf(p),
            charge(p)("유리", "명주") === "(+)전하" ? "유리 막대" : "명주 헝겊",
          ),
        [St + "r2"]: (_s, p) => only(optsOf(p), charge(p)("고무", "털가죽")),
        [St + "r3"]: (_s, p) =>
          only(
            optsOf(p),
            one(optsOf(p).filter((o) => charge(p)("명주", o) === "(+)전하")),
          ),
        [St + "g1-1"]: (_s, p) => only(optsOf(p), series(p)[0]),
        [St + "g1-2"]: (_s, p) => only(optsOf(p), charge(p)("나무", "유리")),
        [St + "g1-3"]: (_s, p) =>
          only(
            optsOf(p),
            series(p)
              .filter((x) => x !== "명주" && charge(p)(x, "명주") === "(-)전하")
              .join("와 "),
          ),
        "r3-21": (s) =>
          pick(
            circled(s).map((x) => x.split(" ")[0]),
            (x) => x !== "유리" && charge(tri)(x, "유리") === "(-)전하",
          ),
        // 전류 기록표
        [Cu + "r1"]: (_s, p) => Number(at(p)("읽은 전류(mA)", names(p)[1])),
        [Cu + "r3"]: (_s, p) => only(optsOf(p), `${r6(amps(p)[0] / 1000)} A`),
        [Cu + "g1-1"]: (_s, p) =>
          only(
            optsOf(p),
            new Set(amps(p)).size === 1 ? "모두 같다" : bad("다름"),
          ),
        [Cu + "g1-2"]: (_s, p) => one([...new Set(amps(p))]),
        [Cu + "g1-3"]: (_s, p) => r6(amps(p)[0] / 1000),
        // 니크롬선 기록표
        [Oh + "r1"]: (_s, p) => R(p, "A"),
        [Oh + "r2"]: (_s, p) => R(p, "B"),
        [Oh + "g1-1"]: (s, p) => I(p, "A", n(s)[0]),
        [Oh + "g1-2"]: (s, p) => r6(n(s)[0] / R(p, "A")),
        [Oh + "g1-3"]: (s, p) => r6(I(p, "A", n(s)[0]) / I(p, "B", n(s)[0])),
        [Oh + "g2-1"]: (s, p) => r6(n(s)[0] / ser(R(p, "A"), R(p, "B"))),
        [Oh + "g2-2"]: (_s, p) =>
          r6((prevN(Oh + "g2-1")[0] / ser(R(p, "A"), R(p, "B"))) * R(p, "B")),
        [Oh + "g2-3"]: (s, p) => r6(n(s)[0] / R(p, "A") + n(s)[0] / R(p, "B")),
        [Oh + "g3-1"]: (s, p) => r6(R(p, "A") / n(s)[0]),
        [Oh + "g3-2"]: (s, p) => r6(R(p, "A") / n(s)[0]),
        [Oh + "g3-3"]: (_s, p) => {
          const k = prevN(Oh + "g3-2")[0];
          return r6(par(...Array<number>(k).fill(R(p, "A") / k)));
        },
        // 힘의 방향 기록표
        [Mg + "g1-1"]: (_s, p) =>
          only(
            optsOf(p),
            names(p)
              .filter((e) => at(p)("도선이 움직인 쪽", e) === "자석 안쪽")
              .join("와 "),
          ),
        [Mg + "g1-2"]: (_s, p) =>
          only(
            optsOf(p),
            names(p)
              .filter((e) => flips(p, e) === 1)
              .join("와 "),
          ),
        [Mg + "g1-3"]: (_s, p) => only(optsOf(p), side(flips(p, "3") + 1)),
        [Mg + "r2"]: (_s, p) =>
          only(
            optsOf(p),
            side(flips(p, "4")) === side(flips(p, "1"))
              ? "실험 1과 같은 쪽"
              : "실험 1과 반대쪽",
          ),
        // 짝짓기·모두 고르기·순서
        "r1-08": (_s, p) => pairs(leftOf(p), look(WATER)),
        "r2-08": (_s, p) => pairs(leftOf(p), look(UNIT)),
        "r3-08": (_s, p) => pairs(leftOf(p), look(HAND)),
        "r1-21": (s) => pick(circled(s), fact(MOTOR)),
        "r2-21": (s) => pick(circled(s), fact(RAISE)),
        "r1-12": (_s, p) => sortBy(itemsOf(p), idx(PULSE_LEAF)),
        "r2-12": (_s, p) => sortBy(itemsOf(p), wireR),
        "r3-12": (_s, p) => sortBy(itemsOf(p), magnetStrength),
      },
      key: {
        [Cu + "c1"]: ["A(암페어)"],
        [Cu + "c2"]: ["(-)극에서 (+)극 쪽"],
        [Cu + "p1"]: ["물의 높이 차"],
        [Cu + "p2"]: ["전구의 양 끝에 병렬로"],
        [Cu + "r2"]: ["한 줄로 이은 회로에서 전류는 어디서나 같다"],
        [Cu + "a1"]: ["재려는 곳에 직렬로 연결한다"],
        [Cu + "a2"]: ["가장 큰 값(5 A) 단자"],
        [Cu + "a3"]: ["전압이 커져 전류가 더 세게 흘러서"],
        [Cu + "a4"]: ["전구"],
        [Cu + "a5"]: ["(+)단자와 (-)단자를 반대로 연결해서"],
        [Cu + "d1"]: ["도선 속 전자가 한꺼번에 움직이기 시작해서"],
        [Cu + "d2"]: ["전자가 가진 에너지"],
        [Cu + "g2-1"]: ["250 mA"],
        [Cu + "g2-2"]: ["전류가 거의 흐르지 않아 전구가 켜지지 않는다"],
        [Cu + "g2-3"]: ["전류계는 전구와 직렬, 전압계는 전구와 병렬"],
        [Cu + "g3-1"]: ["전압이 커지면 전류가 세진다"],
        [Cu + "g3-2"]: ["반대이다"],
        [Cu + "g3-3"]: ["스위치"],
        [Mg + "c1"]: ["나침반 N극이 가리키는 방향"],
        [Mg + "c2"]: ["N극에서 나와 S극으로 들어간다"],
        [Mg + "c3"]: ["바늘이 움직인다"],
        [Mg + "p1"]: ["도선을 중심으로 한 동심원"],
        [Mg + "p2"]: ["전류를 세게 하고 감은 수를 늘린다"],
        [Mg + "r1"]: ["전류의 방향을 바꾸면 힘의 방향이 반대가 된다"],
        [Mg + "r3"]: ["자석의 극을 바꾸면 힘의 방향이 반대가 된다"],
        [Mg + "a1"]: ["전류를 세게 한다"],
        [Mg + "a2"]: ["자기장 속 코일이 전류 때문에 힘을 받아 돈다"],
        [Mg + "a3"]: ["S극"],
        [Mg + "a4"]: ["전기다리미"],
        [Mg + "a5"]: ["반대쪽으로 돈다"],
        [Mg + "d1"]: ["반 바퀴마다 코일의 전류 방향을 바꾼다"],
        [Mg + "d2"]: ["코일의 감은 수를 늘린다"],
        [Mg + "g2-1"]: ["시계 반대 방향"],
        [Mg + "g2-2"]: ["시계 방향"],
        [Mg + "g2-3"]: ["N극"],
        [Mg + "g3-1"]: ["힘을 받지 않는다"],
        [Mg + "g3-2"]: ["처음과 같다"],
        [Mg + "g3-3"]: ["전류를 끄고 켜거나 세기와 극을 바꿀 수 있다"],
        [Oh + "c1"]: ["Ω(옴)"],
        [Oh + "c2"]: ["길고 가는 도선"],
        [Oh + "c3"]: ["저항이 작아 전류가 잘 흘러서"],
        [Oh + "r3"]: ["길이가 2배인 니크롬선의 저항이 2배이다"],
        [Oh + "a3"]: [
          "각 기구에 같은 전압이 걸리고 하나를 꺼도 나머지가 켜져서",
        ],
        [Oh + "a5"]: ["전체 저항이 작아져 멀티탭 전선에 센 전류가 흘러서"],
        [Oh + "d2"]: ["2 Ω보다 작다"],
        [St + "c1"]: ["전자"],
        [St + "c2"]: ["(+)전하"],
        [St + "c3"]: ["대전체"],
        [St + "p1"]: ["서로 밀어낸다"],
        [St + "p2"]: ["(+)전하"],
        [St + "a1"]: ["(-)전하를 띠었거나 대전되지 않았다"],
        [St + "a2"]: ["벌어진다"],
        [St + "a3"]: ["(-)전하"],
        [St + "a4"]: ["마찰로 대전된 전하가 이동하며 불꽃이 생겨서"],
        [St + "a5"]: ["더 벌어진다"],
        [St + "d1"]: ["양은 같고 종류는 다르다"],
        [St + "d2"]: ["구름 속에 쌓인 전하가 한꺼번에 이동해서"],
        [St + "g2-1"]: ["(-)전하"],
        [St + "g2-2"]: ["오므라든다"],
        [St + "g2-3"]: ["(-)전하"],
        [St + "g3-1"]: ["(-)전하를 띠거나 대전되지 않았다"],
        [St + "g3-2"]: ["(-)전하"],
        [St + "g3-3"]: ["벽의 가까운 쪽이 다른 종류의 전하를 띠어서"],
        "r1-01": ["전자"],
        "r1-02": ["V(볼트)"],
        "r1-03": ["각 저항을 모두 더한 값"],
        "r1-04": ["S극"],
        "r1-05": ["서로 밀어내는 힘"],
        "r1-06": ["재려는 곳에 직렬로"],
        "r1-07": ["자기장 속 전류가 받는 힘"],
        "r1-10": ["서로 밀어낸다"],
        "r1-14": ["세진다"],
        "r1-15": ["병렬"],
        "r1-16": ["캔의 가까운 쪽이 (+)전하를 띠어 끌려와서"],
        "r1-17": ["꺼진다"],
        "r1-18": ["오른쪽(N극 쪽)을 향한다"],
        "r1-19": ["처음과 같다"],
        "r1-20": ["전지를 반대로 끼운다"],
        "r2-01": ["(-)전하"],
        "r2-02": ["전지의 (+)극에서 (-)극 쪽"],
        "r2-03": ["전자가 도선 속 원자와 부딪혀서"],
        "r2-04": ["도선을 중심으로 한 동심원"],
        "r2-05": ["전동기가 돈다"],
        "r2-06": ["전구의 양 끝에 병렬로"],
        "r2-07": ["철심"],
        "r2-10": ["서로 끌어당긴다"],
        "r2-14": ["N극과 S극이 바뀐다"],
        "r2-15": ["그대로 켜져 있다"],
        "r2-16": ["(+)전하"],
        "r2-17": ["병렬일 때 더 밝다"],
        "r2-18": ["더 센 자석으로 바꾼다"],
        "r2-19": ["더 벌어진다"],
        "r2-20": ["저항이 더 작은 것"],
        "r3-01": ["대전"],
        "r3-03": ["V = I × R"],
        "r3-04": ["그곳의 자기장 방향"],
        "r3-05": ["대전체와 같은 종류의 전하"],
        "r3-06": ["서로 반대이다"],
        "r3-07": ["구리"],
        "r3-10": ["물체가 대전되었는지"],
        "r3-14": ["받지 않는다"],
        "r3-15": ["어두워진다"],
        "r3-16": ["공기가 건조해 쌓인 전하가 잘 빠져나가지 않아서"],
        "r3-17": ["10 V"],
        "r3-18": ["반 바퀴쯤 돌다가 앞뒤로 흔들리며 멈춘다"],
        "r3-19": ["전선이 뜨거워져 불이 날 수 있어서"],
        "r3-20": ["(+)전하"],
      },
    });
  });
});
