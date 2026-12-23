import { describe, expect, it } from "vitest";
import type { Problem } from "@/lib/content/types";
import { checkUnit, circled, nums, pick, unitProblems } from "./science-key";

/**
 * 중3 날씨와 기후 변화 (T148) 정답 검증.
 * 습도 문제는 포화 수증기량 기록표(0~30 ℃)에서 값을 찾아 상대 습도 = 수증기량 ÷ 포화 수증기량 × 100,
 * 이슬점 = 수증기량이 포화 수증기량과 같아지는 기온, 응결량 = 처음 수증기량 − 식은 기온의 포화 수증기량으로 다시 계산한다.
 * 지문에 포화 수증기량을 적어 둔 문제는 지문의 수로, 구름 높이는 (기온 − 이슬점) × 100 m 로 계산한다.
 * 지구 열수지, 페트병, 관측 기록표는 표를 다시 읽고, 기권의 층·기단·구름 조건은 사실 표로 확인한다.
 * 사실 표는 2022 개정 중학교 과학 3 「날씨와 기후 변화」 내용으로 검토했다.
 */
const n = nums;
const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
type Table = { caption: string; headers: string[]; rows: string[][] };
const cfg = (p: Problem) => p.visual?.config as Table;
function bad(x: string): never {
  throw new Error(`사실 표에 없는 항목: ${x}`);
}
/** 첫 열이 이름인 표: 행 이름 → 열 이름 → 값 */
const cell = (p: Problem, row: string, col: string) => {
  const t = cfg(p);
  const r = t.rows.find((x) => x[0] === row) ?? bad(row);
  const i = t.headers.indexOf(col);
  if (i < 1) bad(col);
  return r[i];
};
const column = (p: Problem, col: string) => {
  const t = cfg(p);
  const i = t.headers.indexOf(col);
  if (i < 0) bad(col);
  return t.rows.map((r) => r[i]);
};
const fact = (table: Record<string, boolean>) => (x: string) =>
  x in table ? table[x] : bad(x);
const look = (table: Record<string, string>) => (x: string) =>
  x in table ? table[x] : bad(x);

/* ---------- 포화 수증기량 ---------- */
/** 교과서 값 (g/kg) */
const SAT_REF: Record<number, number> = {
  0: 3.8,
  10: 7.6,
  15: 10.6,
  20: 14.7,
  25: 20.0,
  30: 27.1,
};
let SAT: Record<number, number> = {};
const sat = (t: number) => (t in SAT ? SAT[t] : bad(`${t} ℃`));
const dew = (v: number) => {
  const hit = Object.entries(SAT).filter(([, s]) => s === r6(v));
  if (hit.length !== 1) bad(`수증기량 ${v}`);
  return Number(hit[0][0]);
};
const rh = (v: number, s: number) => r6((v / s) * 100);
/** 구름이 생기는 높이(m): 100 m 마다 1 ℃ */
const base = (t: number, d: number) => (t - d) * 100;

/* ---------- 사실 표 ---------- */
const WARMER_UP: Record<string, boolean> = {
  대류권: false,
  성층권: true,
  중간권: false,
  열권: true,
};
const LAYER: Record<string, string> = {
  대류권: "기상 현상이 나타난다",
  성층권: "오존층이 있다",
  열권: "오로라가 나타난다",
};
const SEASON: Record<string, string> = {
  "시베리아 기단": "겨울",
  "북태평양 기단": "여름",
  "오호츠크해 기단": "초여름",
  "양쯔강 기단": "봄·가을",
};
const OCEAN: Record<string, boolean> = {
  "시베리아 기단": false,
  "북태평양 기단": true,
  "오호츠크해 기단": true,
  "양쯔강 기단": false,
};
const LIFT: Record<string, boolean> = {
  "공기가 산을 타고 오른다": true,
  "고기압 중심에서 공기가 내려온다": false,
  "따뜻한 공기가 찬 공기 위로 오른다": true,
  "지표가 강하게 가열된다": true,
  "공기가 산을 넘어 내려간다": false,
};
const TERM: Record<string, string> = {
  병합설: "물방울이 부딪혀 합쳐진다",
  빙정설: "얼음 알갱이에 수증기가 달라붙어 커진다",
  "단열 팽창": "공기가 올라가며 기온이 내려간다",
};
const matchOf = (f: (k: string) => string) => (_: string, p: Problem) =>
  p.answer.kind === "match" ? p.answer.left.map((l) => [l, f(l)]) : bad("짝");
const setOf = (f: (k: string) => boolean) => (s: string) =>
  pick(
    circled(s).map((x) => x.replace(/^\d+ /, "")),
    f,
  );

const NODES = [
  "s.m3.weather.atmos",
  "s.m3.weather.circulation",
  "s.m3.weather.humid",
  "s.m3.weather.cloud",
  "s.m3.weather.front",
];
const problems = unitProblems(NODES, "s.m3.ut.weather");
const At = "s.m3.weather.atmos/",
  Hm = "s.m3.weather.humid/",
  Cl = "s.m3.weather.cloud/",
  Fr = "s.m3.weather.front/",
  Ci = "s.m3.weather.circulation/";

/** 북반구 바람대 (2022 개정 중학교 과학 3 「날씨와 기후변화」 대기 대순환): 위도대 → 바람, 바람 → 부는 방향 */
const BELT: Record<string, [number, number, string]> = {
  "0°~30°": [0, 30, "무역풍"],
  "30°~60°": [30, 60, "편서풍"],
  "60°~90°": [60, 90, "극동풍"],
};
const beltAt = (lat: number) => (Object.values(BELT).find(([lo, hi]) => lo <= lat && lat < hi) ?? bad(String(lat)))[2];
const DIR: Record<string, string> = { 무역풍: "동쪽에서 서쪽으로", 편서풍: "서쪽에서 동쪽으로", 극동풍: "동쪽에서 서쪽으로" };
/** 우리나라 위도: 북위 약 33°~38° */
const KOREA_LAT = 35.5;
const get = (id: string) => problems.get(id) ?? bad(id);
{
  const t = cfg(get(Hm + "r1"));
  SAT = Object.fromEntries(
    t.headers.slice(1).map((x, i) => [Number(x), Number(t.rows[0][1 + i])]),
  );
}

/* ---------- 기록표 ---------- */
const bud = (row: string) => Number(cell(get(At + "r1"), row, "양"));
const reflect = () => bud("대기와 구름이 반사") + bud("지표가 반사");
const absorb = () => bud("대기와 구름이 흡수") + bud("지표가 흡수");
const pet = (row: string) => Number(cell(get(Cl + "r2"), row, "병 속 온도(℃)"));
const PRESS = "펌프로 공기를 넣어 압축한 뒤",
  EXPAND = "뚜껑을 열어 공기가 팽창한 뒤";
const obs = (time: string, col: string) => cell(get(Fr + "r1"), time, col);
const obsN = (time: string, col: string) => Number(obs(time, col));

describe("날씨와 기후 변화 정답 (개념 노드와 단원 평가)", () => {
  it("기록표: 포화 수증기량은 교과서 값, 열수지는 100, 전선 통과 기록", () => {
    expect(SAT).toEqual(SAT_REF);
    const vals = Object.values(SAT);
    expect(vals.every((v, i) => i === 0 || v > vals[i - 1])).toBe(true);
    expect(reflect() + absorb()).toBe(100);
    expect(obsN("12시", "기온(℃)")).toBeLessThan(obsN("09시", "기온(℃)"));
    expect(obsN("12시", "기압(hPa)")).toBeGreaterThan(
      obsN("09시", "기압(hPa)"),
    );
    expect(obs("09시", "풍향")).toBe("남서풍");
    expect(obs("12시", "풍향")).toBe("북서풍");
    expect(pet(EXPAND)).toBeLessThan(pet(PRESS));
  });

  it("기록표 다시 읽기, 지문의 수로 다시 계산, 사실 표, 정답 글", () => {
    checkUnit(problems, {
      numbers: {
        // 대기 대순환: 빠르기 × 시간, 남는 에너지 = 받는 에너지 − 내보내는 에너지
        [Ci + "a3"]: (s) => n(s)[0] * n(s)[1],
        [Ci + "g2-1"]: (s) => n(s)[0],
        [Ci + "g2-2"]: (s) => n(s)[0] - n(s)[1],
        [Ci + "g3-2"]: (s) => n(s)[0] * n(s)[1],
        [At + "r1"]: () => reflect(),
        [At + "r2"]: () => absorb(),
        [At + "r3"]: () => 100 - reflect(),
        [At + "g1-1"]: () => bud("지표가 흡수") / bud("대기와 구름이 흡수"),
        [At + "g1-2"]: () =>
          bud("대기와 구름이 반사") + bud("대기와 구름이 흡수"),
        [Hm + "p1"]: (s) => rh(n(s)[2], n(s)[4]),
        [Hm + "r1"]: (s) => sat(n(s)[0]),
        [Hm + "r2"]: (s) => dew(n(s)[0]),
        [Hm + "r3"]: (s) => dew(n(s)[1]),
        [Hm + "a1"]: (s) => rh(n(s)[2], sat(n(s)[0])),
        [Hm + "a2"]: (s) => r6(sat(n(s)[0]) - sat(n(s)[2])),
        [Hm + "a4"]: (s) => r6((sat(n(s)[1]) * n(s)[0]) / 100),
        [Hm + "d2"]: (s) => r6((sat(n(s)[0]) - sat(n(s)[2])) * n(s)[1]),
        [Hm + "g1-1"]: (s) => sat(n(s)[0]),
        [Hm + "g1-2"]: (s) => r6(sat(n(s)[1]) - sat(n(s)[0])),
        [Hm + "g2-1"]: (s) => sat(n(s)[1]),
        [Hm + "g2-2"]: (s) => rh(sat(n(s)[0]), sat(n(s)[1])),
        [Hm + "g2-3"]: (s) => rh(n(s)[2], sat(n(s)[0])),
        [Hm + "g3-1"]: (s) => r6(sat(n(s)[0]) - sat(n(s)[3])),
        [Hm + "g3-3"]: (s) => r6(sat(n(s)[0]) * n(s)[2]),
        [Hm + "g4-1"]: (s) => dew((sat(n(s)[1]) * n(s)[0]) / 100),
        [Hm + "g4-2"]: (s) => r6((sat(n(s)[1]) * n(s)[0]) / 100 - sat(n(s)[3])),
        [Hm + "g4-3"]: (s) => r6((sat(n(s)[0]) - sat(n(s)[3])) * n(s)[2]),
        [Cl + "r2"]: () => pet(PRESS) - pet(EXPAND),
        [Cl + "a4"]: (s) => n(s)[2] - (n(s)[3] / n(s)[0]) * n(s)[1],
        [Cl + "g1-1"]: () => pet(PRESS),
        [Cl + "g3-1"]: (s) => base(n(s)[2], n(s)[3]),
        [Fr + "r1"]: () => obsN("09시", "기온(℃)") - obsN("12시", "기온(℃)"),
        [Fr + "a4"]: () =>
          obsN("15시", "기압(hPa)") - obsN("09시", "기압(hPa)"),
        [Fr + "g1-1"]: () =>
          Math.min(...column(get(Fr + "r1"), "기압(hPa)").map(Number)),
        [Fr + "g1-2"]: () => obsN("06시", "기온(℃)") - obsN("15시", "기온(℃)"),
        "r1-09": (s) => rh(n(s)[2], n(s)[4]),
        "r1-11": (s) => n(s)[2] - (n(s)[3] / n(s)[0]) * n(s)[1],
        "r1-15": (s) => (n(s)[0] === n(s)[1] ? 100 : bad(s)),
        "r1-17": (s) => r6(n(s)[1] - n(s)[4]),
        "r1-22": (s) => r6(n(s)[1] - n(s)[5]),
        "r1-23": (s) => base(n(s)[0], n(s)[1]),
        "r1-24": (s) => {
          const v = r6((n(s)[1] * n(s)[2]) / 100);
          return v === n(s)[4] ? n(s)[3] : bad(s);
        },
        "r1-25": (s) => r6((n(s)[1] - n(s)[4]) * n(s)[2]),
        "r2-09": (s) => rh(n(s)[3], n(s)[1]),
        "r2-13": (s) => (n(s)[0] === n(s)[1] ? 100 : bad(s)),
        "r2-15": (s) => n(s)[0] - n(s)[1],
        "r2-17": (s) => r6(((n(s)[1] * n(s)[2]) / 100) * n(s)[3]),
        "r2-22": (s) => r6((n(s)[1] * n(s)[3]) / 100),
        "r2-23": (s) => base(n(s)[0], n(s)[1]),
        "r2-24": (s) => r6((n(s)[1] - n(s)[5]) * n(s)[3]),
        "r2-25": (s) => n(s)[0] - (n(s)[1] + n(s)[3]),
        "r3-09": (s) => rh(n(s)[3], n(s)[1]),
        "r3-11": () => 76,
        "r3-15": (s) => n(s)[2] - ((n(s)[3] * 1000) / n(s)[0]) * n(s)[1],
        "r3-17": (s) => r6(n(s)[1] - n(s)[4]),
        "r3-22": (s) => rh(n(s)[3], n(s)[1]),
        "r3-23": (s) => base(n(s)[0], n(s)[1]),
        "r3-24": (s) => r6(((n(s)[2] * n(s)[0]) / 100 - n(s)[5]) * n(s)[3]),
        "r3-25": (s) => {
          const [, , , slow, t, d, h] = n(s);
          const cloudAt = base(t, d);
          return r6(d - ((h - cloudAt) / 100) * slow);
        },
      },
      facts: {
        // 바람대 사실 표
        [Ci + "c1"]: (s) => [beltAt((n(s)[0] + n(s)[1]) / 2)],
        [Ci + "c3"]: () => [Object.keys(BELT).find((k) => BELT[k][2] === "무역풍") ?? bad("무역풍")],
        [Ci + "p2"]: (_s, p) => (p.answer.kind === "order" ? [...p.answer.items].sort((a, b) => Object.values(BELT).findIndex((v) => v[2] === a) - Object.values(BELT).findIndex((v) => v[2] === b)) : []),
        [Ci + "r1"]: () => [`${beltAt(KOREA_LAT)}대에 있어서`],
        [Ci + "r2"]: () => [Object.keys(DIR).find((k) => DIR[k] === "서쪽에서 동쪽으로") ?? bad("서→동")],
        [Ci + "a1"]: () => [DIR["편서풍"]],
        [Ci + "a2"]: () => [DIR["무역풍"]],
        [Ci + "g1-1"]: (_s, p) => (p.answer.kind === "match" ? p.answer.left.map((k) => [k, BELT[k][2]]) : []),
        [Ci + "g1-3"]: (s) => [beltAt(n(s)[0])],
        "r1-08": matchOf(look(LAYER)),
        "r2-08": matchOf(look(SEASON)),
        "r3-08": matchOf(look(TERM)),
        "r1-21": setOf(fact(WARMER_UP)),
        "r2-21": setOf(fact(LIFT)),
        "r3-21": setOf(fact(OCEAN)),
      },
      key: {
        [Ci + "c2"]: ["위도에 따라 받는 태양 에너지의 양이 달라서"],
        [Ci + "p1"]: ["저위도에서 고위도로"],
        [Ci + "r3"]: ["갈 때 편서풍을 등 뒤로 받아서"],
        [Ci + "a4"]: ["저위도의 남는 에너지를 고위도로 옮긴다"],
        [Ci + "a5"]: ["겨울을 덜 춥게 한다"],
        [Ci + "d1"]: ["북동쪽"],
        [Ci + "d2"]: ["북쪽에서 남쪽으로 곧게 분다"],
        [Ci + "g1-2"]: ["적도를 경계로 북반구와 같은 위도대에 비슷한 바람대가 있다"],
        [Ci + "g2-3"]: ["대기 대순환과 해류"],
        [Ci + "g3-1"]: ["곧 비가 올 가능성이 크다"],
        [Ci + "g3-3"]: ["비행 시간이 줄어든다"],
        [At + "c1"]: ["대류권"],
        [At + "c2"]: ["성층권"],
        [At + "c3"]: ["열권"],
        [At + "p1"]: ["흡수하는 에너지와 내보내는 에너지의 양이 같다"],
        [At + "p2"]: ["더 낮다"],
        [At + "a1"]: ["그 높이는 기상 현상이 거의 없어 안정적이어서"],
        [At + "a2"]: ["대류권"],
        [At + "a3"]: ["대중교통을 이용해 화석 연료 사용을 줄인다"],
        [At + "a4"]: ["오존층이 두꺼워진다"],
        [At + "a5"]: ["수증기가 거의 없어서"],
        [At + "d1"]: ["화석 연료를 많이 태워서"],
        [At + "d2"]: ["식물이 광합성으로 이산화 탄소를 많이 흡수해서"],
        [At + "g1-3"]: ["지표가 흡수"],
        [At + "g2-1"]: ["대류권과 중간권"],
        [At + "g2-2"]: ["대류권과 중간권"],
        [At + "g2-3"]: ["질소"],
        [At + "g3-1"]: ["높아지다가 새로운 복사 평형에서 일정해진다"],
        [At + "g3-2"]: ["대기가 없어 온실 효과가 없어서"],
        [At + "g3-3"]: ["반사하는 태양 에너지가 줄고 흡수하는 에너지가 늘어서"],
        [Cl + "c1"]: ["부피가 팽창하고 기온이 낮아진다"],
        [Cl + "c2"]: ["기온이 이슬점에 이를 때"],
        [Cl + "c3"]: ["올라간다"],
        [Cl + "p1"]: ["위로 솟은 적운형 구름"],
        [Cl + "p2"]: ["공기가 고기압 중심에서 내려올 때"],
        [Cl + "r1"]: ["공기가 팽창한 뒤"],
        [Cl + "r3"]: ["수증기가 달라붙어 응결하기 쉽게 하려고"],
        [Cl + "a1"]: ["병합설"],
        [Cl + "a2"]: ["빙정설"],
        [Cl + "a3"]: ["층운형 구름"],
        [Cl + "a5"]: ["바람이 불어 올라가는 쪽"],
        [Cl + "d1"]: ["엔진에서 나온 수증기가 차가운 공기에서 응결해서"],
        [Cl + "d2"]: ["물방울이 매우 작아 상승하는 공기에 떠받쳐져서"],
        [Cl + "g1-2"]: ["공기가 팽창한 뒤"],
        [Cl + "g1-3"]: ["공기가 팽창하면 기온이 내려가 응결이 일어난다"],
        [Cl + "g2-1"]: ["적운형 구름"],
        [Cl + "g2-2"]: ["얼음 알갱이"],
        [Cl + "g2-3"]: ["고기압 중심 – 공기가 모여 올라간다"],
        [Cl + "g3-2"]: ["더 낮다"],
        [Cl + "g3-3"]: [
          "올라가는 쪽에서 비로 수증기를 잃고 내려가며 압축되어 데워져서",
        ],
        [Fr + "c1"]: ["기압이 높은 곳에서 낮은 곳으로"],
        [Fr + "c2"]: ["북쪽"],
        [Fr + "c3"]: ["바깥 기압이 낮아져서"],
        [Fr + "p1"]: ["하강 기류가 생겨 구름이 사라져서"],
        [Fr + "p2"]: ["내려간다"],
        [Fr + "r2"]: ["남서풍에서 북서풍으로"],
        [Fr + "r3"]: ["한랭 전선"],
        [Fr + "a1"]: ["북태평양 기단"],
        [Fr + "a2"]: ["바다에서 육지로 부는 해풍"],
        [Fr + "a3"]: ["온난 전선"],
        [Fr + "a5"]: ["구름이 끼고 비가 오기 쉽다"],
        [Fr + "d1"]: ["등압선 사이가 가장 좁은 곳"],
        [Fr + "d2"]: ["매우 낮다"],
        [Fr + "g1-3"]: ["12시"],
        [Fr + "g2-1"]: ["북쪽의 넓은 대륙"],
        [Fr + "g2-2"]: ["오호츠크해 기단"],
        [Fr + "g2-3"]: ["높은 하늘에 넓게 퍼진 층운형 구름"],
        [Fr + "g3-1"]: ["찬 공기가 들어와서"],
        [Fr + "g3-2"]: [
          "육지가 더 빠르게 식어 육지의 기압이 바다보다 높아져서",
        ],
        [Fr + "g3-3"]: ["시계 반대 방향으로 돌며 불어 들어간다"],
        [Hm + "c1"]: ["커진다"],
        [Hm + "c2"]: ["이슬점"],
        [Hm + "c3"]: [
          "컵 주위 공기가 이슬점 아래로 냉각되어 수증기가 응결해서",
        ],
        [Hm + "p2"]: ["낮아진다"],
        [Hm + "a3"]: ["가장 낮다"],
        [Hm + "a5"]: ["B"],
        [Hm + "d1"]: ["기온이 이슬점 아래로 내려가서"],
        [Hm + "g1-3"]: ["20 ℃에서 30 ℃"],
        [Hm + "g3-2"]: ["더 높다"],
        "r1-01": ["대류권"],
        "r1-02": ["복사 평형"],
        "r1-03": ["포화 수증기량"],
        "r1-04": ["단열 팽창"],
        "r1-05": ["등압선"],
        "r1-06": ["한랭 전선"],
        "r1-07": ["시베리아 기단"],
        "r1-10": ["높아진다"],
        "r1-12": [
          "공기가 올라간다",
          "공기가 팽창해 기온이 내려간다",
          "기온이 이슬점에 이른다",
          "수증기가 응결한다",
        ],
        "r1-13": ["육지가 바다보다 빠르게 데워져 육지의 기압이 낮아져서"],
        "r1-14": ["화석 연료 사용으로 온실 기체가 늘어서"],
        "r1-16": ["기온이 내려가고 기압이 올라간다"],
        "r1-18": ["늘어난다"],
        "r1-19": ["하강 기류"],
        "r1-20": ["크기가 다른 물방울이 부딪혀 합쳐지며 커진다"],
        "r2-01": ["오존층"],
        "r2-02": ["이슬점"],
        "r2-03": ["이산화 탄소"],
        "r2-04": ["적운형 구름"],
        "r2-05": ["1013 hPa"],
        "r2-06": ["온난 전선"],
        "r2-07": ["남동쪽"],
        "r2-10": ["수증기량이 더 적다"],
        "r2-11": ["기압이 낮아서"],
        "r2-12": [
          "지표가 태양 복사 에너지를 흡수한다",
          "지표가 지구 복사 에너지를 내보낸다",
          "온실 기체가 지구 복사 에너지를 흡수한다",
          "대기가 다시 지표로 에너지를 내보낸다",
        ],
        "r2-14": ["온난 전선"],
        "r2-16": ["기온이 높을 때 상대 습도가 낮다"],
        "r2-18": ["내려오며 압축되어 기온이 올라가서"],
        "r2-19": ["공기가 모여 올라가며 단열 팽창해서"],
        "r2-20": ["빙정설 – 얼음 알갱이에 수증기가 달라붙어 커진다"],
        "r3-01": ["중간권"],
        "r3-02": ["현재 기온의 포화 수증기량"],
        "r3-03": ["단열 압축"],
        "r3-04": ["바람"],
        "r3-05": ["기단"],
        "r3-06": ["해수면이 높아진다"],
        "r3-07": ["맑다"],
        "r3-10": ["기온이 가장 낮은 공기"],
        "r3-12": ["대류권", "성층권", "중간권", "열권"],
        "r3-13": ["육풍"],
        "r3-14": ["적운형 구름"],
        "r3-16": ["평균 기온이 지금보다 훨씬 낮아진다"],
        "r3-18": ["기온이 올라간다"],
        "r3-19": ["공기가 팽창해 기온이 이슬점 아래로 내려가서"],
        "r3-20": ["강하다"],
      },
    });
  });
});
