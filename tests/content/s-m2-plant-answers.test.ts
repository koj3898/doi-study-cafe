import { describe, expect, it } from "vitest";
import type { Problem } from "@/lib/content/types";
import { checkUnit, circled, nums, pick, unitProblems } from "./science-key";

/**
 * 중2 식물과 에너지 (T143) 정답 검증.
 * 녹말 기록표는 "빛과 엽록체가 모두 있어야 녹말이 생긴다"는 모형과 맞는지 보고 다시 읽는다.
 * 기포 기록표는 거리별 기포 수를, 증산 기록표는 앞면(A − B)·뒷면(A − C)으로 빠져나간 물과 그 합(+ 잎 없는 가지)을,
 * 기체 출입 기록표는 실제 광합성량 = 이산화 탄소 순흡수량 + 호흡량으로 다시 계산한다.
 * 단원 평가의 수는 지문의 수로 다시 계산하고, 광합성·호흡·증산 조건과 저장 양분은 사실 표로 확인한다.
 * 사실 표는 2022 개정 중학교 과학 2 「식물과 에너지」(광합성, 광합성에 영향을 미치는 요인, 증산 작용, 식물의 호흡과 양분의 이동) 내용으로 검토했다.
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
const idx = (list: string[]) => (x: string) =>
  list.includes(x) ? list.indexOf(x) : bad(x);
const sortBy = (items: string[], key: (x: string) => number) =>
  [...items].sort((a, b) => key(a) - key(b));

/** 녹말 모형: 빛과 엽록체(초록색)가 모두 있어야 녹말이 생긴다 */
const starch = (part: string) =>
  part.startsWith("빛을 받은") && part.includes("초록")
    ? "청람색"
    : "변화 없음";
/** 기포 기록표: 거리 → 기포 수 */
const bub = (p: Problem) => (d: number) => cell(p, 0)(String(d));
const dists = (p: Problem) => names(p).map(Number);
/** 지문의 "10 cm에서 50개" */
const bubIn = (s: string) => {
  const m = new Map<number, number>();
  for (const x of s.matchAll(/(\d+) cm에서 (\d+)개/g))
    m.set(Number(x[1]), Number(x[2]));
  return (d: number) => m.get(d) ?? bad(String(d));
};
/** 증산 기록표: 1번 줄이 줄어든 물 */
const water = (p: Problem) => cell(p, 1);
const front = (p: Problem) => water(p)("A") - water(p)("B");
const back = (p: Problem) => water(p)("A") - water(p)("C");
/** 기체 출입 기록표: "흡수 2" → +2, "방출 4" → -4. 호흡량은 표 제목의 수 */
const net = (p: Problem) => (light: number) => {
  const [kind, v] = cellS(p, 0)(String(light)).split(" ");
  return kind === "흡수" ? Number(v) : kind === "방출" ? -Number(v) : bad(kind);
};
const resp = (p: Problem) => n(cfg(p).caption).at(-1) ?? bad("호흡량");
const photo = (p: Problem) => (light: number) => net(p)(light) + resp(p);
const lights = (p: Problem) => names(p).map(Number);

const PHOTO: Record<string, boolean> = {
  "산소를 쓴다": false,
  "빛이 필요하다": true,
  "엽록체에서 일어난다": true,
  "낮과 밤 모두 일어난다": false,
  "이산화 탄소를 쓴다": true,
  "에너지를 얻는다": false,
  "포도당을 만든다": true,
};
const RESP: Record<string, boolean> = {
  "산소를 쓴다": true,
  "빛이 필요하다": false,
  "에너지를 얻는다": true,
  "낮과 밤 모두 일어난다": true,
  "포도당을 만든다": false,
};
const TRANS_UP: Record<string, boolean> = {
  "빛이 강하다": true,
  "습도가 높다": false,
  "바람이 분다": true,
  "캄캄한 밤이다": false,
  "온도가 높다": true,
};
const PHOTO_PART: Record<string, string> = {
  재료: "이산화 탄소와 물",
  산물: "포도당과 산소",
  장소: "엽록체",
};
const PLACE: Record<string, string> = {
  광합성: "엽록체",
  "증산 작용": "기공",
  "양분의 이동": "체관",
};
const TEST: Record<string, string> = {
  산소: "꺼져 가는 불씨",
  "이산화 탄소": "석회수",
  녹말: "아이오딘-아이오딘화 칼륨 용액",
};
const STORE: Record<string, string> = {
  감자: "녹말",
  콩: "단백질",
  참깨: "지방",
  양파: "포도당",
};
const STARCH_TEST = [
  "식물을 빛에 둔다",
  "잎을 따서 에탄올에 넣고 물중탕한다",
  "아이오딘-아이오딘화 칼륨 용액을 떨어뜨린다",
];
const WATER_PATH = ["뿌리털", "물관", "기공"];
const TEMP_CURVE = ["늘어난다", "가장 많아진다", "빠르게 줄어든다"];

const NODES = [
  "s.m2.plant.photo",
  "s.m2.plant.factor",
  "s.m2.plant.transpire",
  "s.m2.plant.respire",
];
const problems = unitProblems(NODES, "s.m2.ut.plant");
const Ph = "s.m2.plant.photo/",
  Fa = "s.m2.plant.factor/",
  Tr = "s.m2.plant.transpire/",
  Re = "s.m2.plant.respire/";
const get = (id: string) => problems.get(id) ?? bad(id);

describe("식물과 에너지 정답 (개념 노드와 단원 평가)", () => {
  it("기록표는 모형과 맞는다: 녹말, 기포, 증산, 기체 출입", () => {
    const l = get(Ph + "r1");
    for (const x of names(l)) expect(cellS(l, 0)(x), x).toBe(starch(x));
    const b = get(Fa + "r1");
    const ds = dists(b);
    expect(
      ds.every((d, i) => i === 0 || bub(b)(d) < bub(b)(ds[i - 1])),
      "멀수록 기포가 줄어든다",
    ).toBe(true);
    const t = get(Tr + "r1");
    expect(front(t) + back(t) + water(t)("D")).toBe(water(t)("A"));
    const g = get(Re + "r1");
    expect(photo(g)(0)).toBe(0);
  });

  it("기록표 다시 읽기, 지문의 수로 다시 계산, 사실 표, 정답 글", () => {
    checkUnit(problems, {
      numbers: {
        "r1-09": (s) => n(s)[1] - n(s)[2],
        "r1-13": (s) => n(s)[0] - n(s)[1],
        "r1-22": (s) => n(s)[0] + n(s)[1],
        "r1-23": (s) => n(s)[0] - n(s)[2] - (n(s)[0] - n(s)[1]),
        "r1-24": (s) => n(s)[4] * n(s)[2] - n(s)[1] * (n(s)[2] + n(s)[5]),
        "r1-25": (s) => (n(s)[1] * (n(s)[2] + n(s)[3])) / n(s)[3],
        "r2-09": (s) => n(s)[1] - n(s)[3],
        "r2-13": (s) => n(s)[0] + n(s)[1],
        "r2-22": (s) => n(s)[0] - n(s)[1],
        "r2-23": (s) => bubIn(s)(10) - bubIn(s)(30),
        "r2-24": (s) => (n(s)[1] * 24) / n(s)[3],
        "r2-25": (s) => (n(s)[1] + n(s)[2]) * n(s)[3],
        "r3-09": (s) => n(s)[0] + n(s)[1],
        "r3-13": (s) => n(s)[0] - n(s)[1],
        "r3-22": (s) => n(s)[0],
        "r3-23": (s) => bubIn(s)(10) / bubIn(s)(40),
        "r3-24": (s) => n(s)[3] * n(s)[4] - n(s)[1] * n(s)[5],
        "r3-25": (s) => r2(n(s)[2] * n(s)[3] * n(s)[4]),
      },
      facts: {
        // 녹말 기록표
        [Ph + "r1"]: (_s, p) =>
          only(
            optsOf(p),
            names(p).find((x) => cellS(p, 0)(x) === "청람색") ?? bad("청람색"),
          ),
        [Ph + "g1-1"]: (_s, p) =>
          only(
            optsOf(p),
            `${names(p).filter((x) => cellS(p, 0)(x) === "변화 없음").length}군데`,
          ),
        [Ph + "g2-2"]: (_s, p) =>
          only(optsOf(p), starch("은박지로 가린 흰색 부분")),
        [Ph + "g1-2"]: (_s, p) => pairs(leftOf(p), look(PHOTO_PART)),
        "r1-08": (_s, p) => pairs(leftOf(p), look(PLACE)),
        "r2-08": (_s, p) => pairs(leftOf(p), look(TEST)),
        [Re + "g1-3"]: (_s, p) => pairs(leftOf(p), look(STORE)),
        "r3-08": (_s, p) => pairs(leftOf(p), look(STORE)),
        "r1-21": (s) => pick(circled(s), fact(PHOTO)),
        "r3-21": (s) => pick(circled(s), fact(RESP)),
        "r2-21": (s) => pick(circled(s), fact(TRANS_UP)),
        "r1-12": (_s, p) => sortBy(itemsOf(p), idx(STARCH_TEST)),
        "r2-12": (_s, p) => sortBy(itemsOf(p), idx(WATER_PATH)),
        "r3-12": (_s, p) => sortBy(itemsOf(p), idx(TEMP_CURVE)),
        // 기포 기록표
        [Fa + "r1"]: (s, p) => bub(p)(n(s)[0]),
        [Fa + "r2"]: (_s, p) =>
          only(optsOf(p), `${argBy(names(p), (x) => bub(p)(Number(x)), 1)} cm`),
        [Fa + "a2"]: (s, p) => r2(bub(p)(n(s)[0]) / bub(p)(n(s)[1])),
        [Fa + "g1-1"]: (s, p) => bub(p)(n(s)[0]),
        [Fa + "g1-2"]: (s, p) => bub(p)(n(s)[0]) - bub(p)(n(s)[1]),
        [Fa + "g2-1"]: (_s, p) => sum(dists(p).map(bub(p))),
        [Fa + "g2-2"]: (_s, p) => {
          const ds = dists(p);
          const drops = ds.slice(1).map((d, i) => bub(p)(ds[i]) - bub(p)(d));
          return only(
            optsOf(p),
            drops.every((x, i) => i === 0 || x < drops[i - 1])
              ? "줄어드는 양이 점점 작아진다"
              : "줄어드는 양이 같다",
          );
        },
        [Fa + "g2-3"]: (_s, p) =>
          only(optsOf(p), `${bub(p)(Math.max(...dists(p)))}개보다 적다`),
        // 증산 기록표
        [Tr + "r1"]: (_s, p) => water(p)("B"),
        [Tr + "r2"]: (_s, p) => [argBy(optsOf(p), water(p), -1)],
        [Tr + "r3"]: (_s, p) =>
          only(
            optsOf(p),
            back(p) > front(p)
              ? "기공은 잎 뒷면에 더 많다"
              : "기공은 잎 앞면에 더 많다",
          ),
        [Tr + "a2"]: (_s, p) => back(p),
        [Tr + "g1-1"]: (_s, p) => water(p)("A"),
        [Tr + "g1-2"]: (_s, p) => [argBy(names(p), water(p), -1)],
        [Tr + "g1-3"]: (_s, p) => front(p),
        [Tr + "g2-1"]: (_s, p) =>
          only(
            optsOf(p),
            back(p) > 2 * front(p)
              ? "뒷면으로 빠져나간 물이 2배보다 많다"
              : bad("2배"),
          ),
        [Tr + "g2-2"]: (_s, p) => water(p)("A") - front(p) - back(p),
        [Tr + "g3-1"]: (_s, p) =>
          only(optsOf(p), `${water(p)("A")} mL보다 많아진다`),
        // 기체 출입 기록표
        [Re + "r2"]: (_s, p) => [
          String(lights(p).find((l) => net(p)(l) > 0) ?? bad("흡수")),
        ],
        [Re + "r3"]: (s, p) => net(p)(n(s)[0]),
        [Re + "a4"]: (s, p) => photo(p)(n(s)[0]),
        [Re + "g1-1"]: (s, p) => -net(p)(n(s)[0]),
        [Re + "g1-2"]: (_s, p) =>
          only(
            optsOf(p),
            lights(p)
              .filter((l) => net(p)(l) < 0)
              .join("과 "),
          ),
        [Re + "g2-1"]: (s, p) => photo(p)(n(s)[0]),
        [Re + "g2-2"]: (s, p) => photo(p)(n(s)[0]),
        [Re + "g2-3"]: (_s, p) => {
          const ls = lights(p);
          const d = ls.slice(1).map((l, i) => photo(p)(l) - photo(p)(ls[i]));
          if (!d.every((x) => x === d[0])) throw new Error("일정하지 않음");
          return only(optsOf(p), `${d[0]}씩 늘어난다`);
        },
        [Re + "g3-1"]: (_s, p) => {
          const ls = lights(p);
          const i = ls.findIndex(
            (l, k) =>
              k > 0 && photo(p)(ls[k - 1]) < resp(p) && photo(p)(l) > resp(p),
          );
          return only(optsOf(p), `${ls[i - 1]}과 ${ls[i]} 사이`);
        },
        [Re + "g3-2"]: (_s, p) =>
          only(
            optsOf(p),
            photo(p)(1) < resp(p)
              ? "양분이 줄어 잘 자라지 못한다"
              : "양분이 늘어 잘 자란다",
          ),
        [Re + "g4-1"]: (s, p) => net(p)(n(s)[0]) * n(s)[1] - resp(p) * n(s)[2],
        [Re + "g4-2"]: (s, p) => (resp(p) * n(s)[0]) / net(p)(n(s)[1]),
        [Re + "g4-3"]: (s, p) => photo(p)(n(s)[0]) / photo(p)(n(s)[1]),
      },
      key: {
        [Fa + "c1"]: ["화분의 색깔"],
        [Fa + "c2"]: ["늘어나다가 어느 정도 이상이면 일정해진다"],
        [Fa + "c3"]: ["늘어난다"],
        [Fa + "p1"]: ["늘다가 알맞은 온도를 넘으면 줄어든다"],
        [Fa + "p2"]: ["온도는 알맞은 값을 넘으면 광합성량이 줄어든다"],
        [Fa + "r3"]: ["빛이 셀수록 광합성량이 많다"],
        [Fa + "a1"]: ["산소"],
        [Fa + "a3"]: ["이산화 탄소를 공급한다"],
        [Fa + "a4"]: ["물의 온도와 검정말의 양"],
        [Fa + "a5"]: ["온도가 알맞은 온도보다 너무 높아서"],
        [Fa + "d1"]: ["이산화 탄소 농도를 높인다"],
        [Fa + "d2"]: ["가장 부족한 요인"],
        [Fa + "g1-3"]: ["전등과의 거리"],
        [Fa + "g3-1"]: ["이산화 탄소 농도"],
        [Fa + "g3-2"]: ["45 ℃"],
        [Fa + "g3-3"]: ["햇빛의 세기가 시간마다 바뀌어서"],
        [Ph + "c1"]: ["이산화 탄소와 물"],
        [Ph + "c2"]: ["엽록체"],
        [Ph + "c3"]: ["산소"],
        [Ph + "p1"]: ["아이오딘-아이오딘화 칼륨 용액, 청람색"],
        [Ph + "p2"]: ["광합성으로 스스로 만든다"],
        [Ph + "r2"]: ["광합성에 빛이 필요하다"],
        [Ph + "r3"]: ["광합성은 엽록체가 있는 곳에서 일어난다"],
        [Ph + "a1"]: ["불씨가 다시 타오른다"],
        [Ph + "a2"]: ["초록색을 거쳐 파란색 쪽으로 변한다"],
        [Ph + "a3"]: ["나무가 광합성으로 양분을 만들어서"],
        [Ph + "a4"]: ["녹말"],
        [Ph + "a5"]: ["색이 거의 변하지 않는다"],
        [Ph + "d1"]: ["빛에너지가 양분 속 에너지로 바뀐다"],
        [Ph + "d2"]: ["양분과 산소를 만들어서"],
        [Ph + "g1-3"]: ["빛을 받지 못하게 하려고"],
        [Ph + "g2-1"]: ["빛을 받은 초록색 부분과 빛을 받은 흰색 부분"],
        [Ph + "g2-3"]: ["잎에 원래 있던 녹말을 없애려고"],
        [Ph + "g3-1"]: ["색 변화가 검정말 때문인지 확인하려고"],
        [Ph + "g3-2"]: ["빛을 비춘 쪽만 초록색 쪽으로 변한다"],
        [Ph + "g3-3"]: ["공기 속 이산화 탄소와 물로 광합성을 해서 자랐다"],
        [Re + "c1"]: ["낮과 밤 모두 일어난다"],
        [Re + "c2"]: ["산소"],
        [Re + "c3"]: ["생명 활동에 필요한 에너지"],
        [Re + "p1"]: ["이산화 탄소"],
        [Re + "p2"]: ["광합성으로 만드는 산소가 호흡에 쓰는 산소보다 많아서"],
        [Re + "r1"]: ["광합성 없이 호흡만 해서"],
        [Re + "a1"]: ["설탕"],
        [Re + "a2"]: ["녹말"],
        [Re + "a3"]: ["밤에는 식물이 호흡만 해 산소를 쓰고 이산화 탄소를 내서"],
        [Re + "a5"]: ["콩: 단백질, 땅콩: 지방"],
        [Re + "d1"]: ["설탕"],
        [Re + "d2"]: ["체관"],
        [Re + "g3-3"]: ["체관"],
        [Tr + "c1"]: ["수증기"],
        [Tr + "c2"]: ["공변세포"],
        [Tr + "c3"]: ["잎 뒷면"],
        [Tr + "p1"]: ["햇빛이 강하고 바람이 부는 건조한 날"],
        [Tr + "p2"]: ["뿌리에서 흡수한 물을 위로 끌어올린다"],
        [Tr + "a1"]: ["잎에서 나온 수증기가 물로 바뀌어서"],
        [Tr + "a3"]: ["증산 작용으로 물이 너무 많이 빠져나가는 것을 줄이려고"],
        [Tr + "a4"]: ["물이 수면에서 직접 증발하지 않게 하려고"],
        [Tr + "a5"]: ["건조할수록 증산 작용이 활발해서"],
        [Tr + "d1"]: ["열린다"],
        [Tr + "d2"]: ["이산화 탄소가 잘 들어오지 못해서"],
        [Tr + "g2-3"]: ["줄기 표면 등에서 조금 증발해서"],
        [Tr + "g3-2"]: ["증산 작용으로 잃는 물을 줄이기 위해서"],
        [Tr + "g3-3"]: ["이산화 탄소"],
        "r1-01": ["포도당"],
        "r1-02": ["빛에너지"],
        "r1-03": ["청람색"],
        "r1-04": ["빛의 세기, 이산화 탄소 농도, 온도"],
        "r1-05": ["공변세포"],
        "r1-06": ["이산화 탄소"],
        "r1-07": ["체관"],
        "r1-10": ["꺼져 가는 불씨를 넣어 본다"],
        "r1-11": ["비가 오고 습도가 높은 날"],
        "r1-14": ["호흡만 한다"],
        "r1-15": ["녹말"],
        "r1-16": ["엽록체가 없어서"],
        "r1-17": ["늘어난다, 줄어든다"],
        "r1-18": ["뿌리에서 흡수해 잎으로 나간 물"],
        "r1-19": ["광합성량이 호흡량보다 많아서"],
        "r1-20": ["색 변화가 검정말의 광합성 때문인지 확인하려고"],
        "r2-01": ["산소"],
        "r2-02": ["녹말"],
        "r2-03": ["물"],
        "r2-04": ["세진다"],
        "r2-05": ["습도가 낮을 때"],
        "r2-06": ["생명 활동에 필요한 에너지"],
        "r2-07": ["단백질"],
        "r2-10": ["날숨 속 이산화 탄소가 녹아서"],
        "r2-11": ["낮"],
        "r2-14": ["잎에서 물이 증발하며 열을 빼앗아서"],
        "r2-15": ["설탕"],
        "r2-16": ["녹말이 다른 곳으로 옮겨 가고 새로 만들어지지 않아서"],
        "r2-17": ["이산화 탄소를 더 공급한다"],
        "r2-18": ["증산 작용으로 잃는 물이 적어서"],
        "r2-19": ["호흡으로 저장 양분을 써서"],
        "r2-20": ["광합성은 이산화 탄소를 쓰고 호흡은 이산화 탄소를 낸다"],
        "r3-01": ["엽록체"],
        "r3-02": ["잠시 저장하기 좋아서"],
        "r3-03": ["이산화 탄소를 공급하려고"],
        "r3-04": ["물을 뿌리에서 잎까지 끌어올리는 힘"],
        "r3-05": ["잎 뒷면"],
        "r3-06": ["낮과 밤 모두"],
        "r3-07": ["지방"],
        "r3-10": ["빛의 세기의 효과만 알아보려고"],
        "r3-11": ["닫힌다"],
        "r3-14": ["증산 작용"],
        "r3-15": ["노란색 쪽으로 변한다"],
        "r3-16": ["빛을 받은 초록색 부분과 가린 초록색 부분"],
        "r3-17": ["알맞은 온도에 더 가까워서"],
        "r3-18": ["물관"],
        "r3-19": ["이산화 탄소가 늘어난다"],
        "r3-20": ["잎에서 광합성으로 만들어 체관으로 옮겨 왔다"],
      },
    });
  });
});
