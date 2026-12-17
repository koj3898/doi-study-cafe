import { describe, expect, it } from "vitest";
import type { Problem } from "@/lib/content/types";
import { checkUnit, circled, nums, pick, unitProblems } from "./science-key";

/**
 * 중3 재해·재난과 안전 (T153) 정답 검증.
 * PS시·미세먼지·기체 질량·S파 도착 기록표는 표를 다시 읽어 계산한다.
 * 진원 거리는 두 지진파 속력에서 거리 = PS시 × (P파 속력 × S파 속력) ÷ (P파 속력 − S파 속력)으로 다시 구하고,
 * 미세먼지 등급은 PM10 예보 기준(좋음 0~30, 보통 31~80, 나쁨 81~150, 매우 나쁨 151 이상)으로, 감염 확산은 단계마다 같은 배수로 늘어나는 수로 센다.
 * 사실 표는 2022 개정 중학교 과학 3 「재해·재난과 안전」 내용으로 검토했다.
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
const setOf = (f: (k: string) => boolean) => (s: string) => pick(circled(s), f);
const rounded = (o: Record<string, (s: string) => number>) =>
  Object.fromEntries(
    Object.entries(o).map(([k, f]) => [k, (s: string) => r6(f(s))]),
  );
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

/* ---------- 계산 ---------- */
/** PS시와 두 지진파 속력(km/s)으로 진원 거리(km) */
const dist = (ps: number, vp: number, vs: number) => (ps * vp * vs) / (vp - vs);
/** 예시 속력: P파 8 km/s, S파 4 km/s → 진원 거리 = 8 × PS시 */
const VP = 8,
  VS = 4;
/** 규모 차이 d 의 에너지 배수 (1 차이에 약 32배) */
const energy = (d: number) => 32 ** d;
/** PM10 예보 등급 */
const grade = (x: number) =>
  x <= 30 ? "좋음" : x <= 80 ? "보통" : x <= 150 ? "나쁨" : "매우 나쁨";
/** 1단계 a명, 단계마다 r배일 때 k단계의 새 감염자 */
const nth = (a: number, r: number, k: number) => a * r ** (k - 1);
/** 몰 질량(g/mol): 공기 약 29 보다 크면 공기보다 무겁다 */
const MOLAR: Record<string, number> = {
  염소: 71,
  암모니아: 17,
  "황화 수소": 34,
  수소: 2,
  "이산화 탄소": 44,
};

/* ---------- 사실 ---------- */
const TERM: Record<string, string> = {
  진원: "땅속에서 지진이 처음 생긴 곳",
  진앙: "진원 바로 위의 지표",
  규모: "지진이 내놓은 에너지의 크기",
};
const ACT: Record<string, string> = {
  태풍: "창문을 단단히 고정하기",
  폭염: "물을 자주 마시기",
  "미세먼지 매우 나쁨": "보건용 마스크 쓰기",
};
const STAGE: Record<string, string> = {
  예방: "낡은 축대 보강하기",
  대응: "사람 구조하기",
  복구: "무너진 도로 고치기",
};
const NATURAL: Record<string, boolean> = {
  태풍: true,
  화재: false,
  황사: true,
  "감염병 확산": false,
  지진: true,
};
const KIT: Record<string, boolean> = {
  식수: true,
  손전등: true,
  게임기: false,
  구급약: true,
  향수: false,
};

const NODES = [
  "s.m3.safe.quake",
  "s.m3.safe.weather",
  "s.m3.safe.social",
  "s.m3.safe.respond",
];
const problems = unitProblems(NODES, "s.m3.ut.safety");
const Qk = "s.m3.safe.quake/",
  Wt = "s.m3.safe.weather/",
  So = "s.m3.safe.social/",
  Rp = "s.m3.safe.respond/";
const get = (id: string) => problems.get(id) ?? bad(id);

/* ---------- 기록표 ---------- */
const rowMap = (p: Problem) => {
  const t = cfg(p);
  return new Map(
    t.headers.slice(1).map((h, i) => [h, Number(t.rows[0][1 + i])]),
  );
};
const at = (m: Map<string, number>, k: string) => m.get(k) ?? bad(k);
const PS = rowMap(get(Qk + "r1"));
const PM = rowMap(get(Wt + "r1"));
const GAS = rowMap(get(So + "r1"));
const SW = rowMap(get(Rp + "r1"));
const sSpeed = 40 / at(SW, "40");
const sArrive = (km: number) => km / sSpeed;
const pmVals = [...PM.values()];
/** 거리 글("진원 거리 120 km")이 짧은 것부터 */
const byDistance = (_: string, p: Problem) =>
  p.answer.kind === "order"
    ? [...p.answer.items].sort((a, b) => n(a)[0] - n(b)[0])
    : bad("순서");

describe("재해·재난과 안전 정답 (개념 노드와 단원 평가)", () => {
  it("기록표와 식: 진원 거리 = 8 × PS시, S파 표는 4 km/s, PM10 등급 경계, 기체 무게 순서", () => {
    expect(dist(1, VP, VS)).toBe(8);
    for (const [k, v] of SW) expect(v).toBe(Number(k) / VS);
    expect([30, 31, 80, 81, 150, 151].map(grade)).toEqual([
      "좋음",
      "보통",
      "보통",
      "나쁨",
      "나쁨",
      "매우 나쁨",
    ]);
    expect(at(GAS, "염소")).toBeGreaterThan(at(GAS, "황화 수소"));
    expect(at(GAS, "암모니아")).toBeLessThan(at(GAS, "공기"));
    for (const g of ["염소", "암모니아", "황화 수소"])
      expect(at(GAS, g) > at(GAS, "공기")).toBe(MOLAR[g] > 29);
  });

  it("기록표 다시 읽기, 지문의 수로 다시 계산, 사실 표, 정답 글", () => {
    checkUnit(problems, {
      numbers: rounded({
        [Qk + "r1"]: () => at(PS, "B"),
        [Qk + "r2"]: () => dist(at(PS, "A"), VP, VS),
        [Qk + "a5"]: () =>
          dist(at(PS, "C"), VP, VS) / dist(at(PS, "A"), VP, VS),
        [Qk + "d1"]: (s) => energy(n(s)[0] - n(s)[1]),
        [Qk + "d2"]: (s) => energy(n(s)[0] - n(s)[1]),
        [Qk + "g1-1"]: () => at(PS, "C") - at(PS, "A"),
        [Qk + "g1-2"]: (s) => n(s)[0] * at(PS, "B"),
        [Qk + "g3-1"]: (s) => n(s)[0] / n(s)[1],
        [Qk + "g3-2"]: (s) => n(s)[2] / n(s)[1],
        [Qk + "g4-1"]: (s) => n(s)[2] / n(s)[1],
        [Qk + "g4-2"]: (s) => dist(n(s)[4], n(s)[1], n(s)[3]),
        [Qk + "g4-3"]: (s) => n(s)[2] * (n(s)[1] - n(s)[0]),
        [Wt + "r1"]: () => at(PM, "수"),
        [Wt + "a4"]: () => Math.max(...pmVals) - Math.min(...pmVals),
        [Wt + "g1-1"]: () => mean(pmVals),
        [Wt + "g1-2"]: (s) => pmVals.filter((v) => v >= n(s)[0]).length,
        [Wt + "g3-1"]: (s) => n(s)[2] / n(s)[1],
        [Wt + "g3-2"]: (s) => n(s)[1] - n(s)[2],
        [So + "r1"]: () => at(GAS, "염소"),
        [So + "a5"]: () =>
          Math.round((at(GAS, "염소") / at(GAS, "공기")) * 10) / 10,
        [So + "d1"]: (s) => nth(n(s)[1], n(s)[2], n(s)[3]),
        [So + "g1-1"]: () => at(GAS, "황화 수소") - at(GAS, "공기"),
        [So + "g1-2"]: (s) => n(s)[0] * at(GAS, "염소"),
        [So + "g3-1"]: (s) => nth(n(s)[1], n(s)[2], n(s)[3]),
        [So + "g3-2"]: (s) => n(s)[2] / n(s)[1],
        [Rp + "r1"]: (s) => sArrive(n(s)[0]),
        [Rp + "r2"]: (s) => at(SW, String(n(s)[1])) - n(s)[0],
        [Rp + "a4"]: (s) => at(SW, String(n(s)[1])) - n(s)[0],
        [Rp + "g1-1"]: (s) => sArrive(n(s)[0]),
        [Rp + "g1-2"]: (s) => sArrive(n(s)[0]),
        [Rp + "g3-1"]: (s) => (n(s)[2] + n(s)[3]) * n(s)[1],
        [Rp + "g3-2"]: (s) => n(s)[2] * n(s)[1],
        "r1-09": (s) => n(s)[1] * n(s)[0],
        "r1-13": (s) => mean(n(s).slice(1)),
        "r1-15": (s) => energy(n(s)[0] - n(s)[1]),
        "r1-17": (s) => n(s)[2] / n(s)[1],
        "r1-20": (s) => nth(n(s)[1], n(s)[2], n(s)[3]),
        "r1-22": (s) => dist(n(s)[4], n(s)[1], n(s)[3]),
        "r1-23": (s) => n(s)[3] / n(s)[1] - n(s)[2],
        "r1-24": (s) => dist(n(s)[4], n(s)[1], n(s)[3]),
        "r1-25": (s) => energy(n(s)[0] - n(s)[1]),
        "r2-09": (s) => n(s)[0] / n(s)[1],
        "r2-13": (s) => mean(n(s).slice(1)),
        "r2-15": (s) => energy(n(s)[0] - n(s)[1]),
        "r2-17": (s) => n(s)[1] * n(s)[2],
        "r2-20": (s) => nth(n(s)[1], n(s)[2], n(s)[3]),
        "r2-22": (s) => dist(n(s)[4], n(s)[1], n(s)[3]),
        "r2-23": (s) => n(s)[3] / n(s)[1] - n(s)[2],
        "r2-24": (s) => dist(n(s)[4], n(s)[1], n(s)[3]),
        "r2-25": (s) => energy(n(s)[0] - n(s)[1]),
        "r3-09": (s) => n(s)[0] * n(s)[1],
        "r3-13": (s) => mean(n(s).slice(1)),
        "r3-15": (s) => energy(n(s)[0] - n(s)[1]),
        "r3-17": (s) => n(s)[2] / n(s)[1],
        "r3-20": (s) => nth(n(s)[1], n(s)[2], n(s)[3]),
        "r3-22": (s) => dist(n(s)[4], n(s)[1], n(s)[3]),
        "r3-23": (s) => n(s)[3] / n(s)[1] - n(s)[2],
        "r3-24": (s) => dist(n(s)[4], n(s)[1], n(s)[3]),
        "r3-25": (s) =>
          Array.from({ length: n(s)[4] }, (_, i) =>
            nth(n(s)[1], n(s)[2], i + 1),
          ).reduce((a, b) => a + b, 0),
      }),
      facts: {
        [Wt + "r2"]: () => [
          [...PM]
            .filter(([, v]) => grade(v) === "매우 나쁨")
            .map(([d]) => d + "요일")[0],
        ],
        [Wt + "r3"]: () => [grade(at(PM, "화"))],
        [Wt + "g1-3"]: () => [grade(mean(pmVals))],
        [So + "r2"]: () =>
          [...GAS]
            .filter(([g, v]) => g !== "공기" && v < at(GAS, "공기"))
            .map(([g]) => g),
        [So + "r3"]: () => [
          [...GAS]
            .filter(([g, v]) => g !== "공기" && v > at(GAS, "공기"))
            .map(([g]) => g)
            .join(", "),
        ],
        [So + "g1-3"]: () => [
          [...GAS].reduce((a, b) => (b[1] > a[1] ? b : a))[0],
        ],
        [Rp + "g1-3"]: () => [`1초에 ${sSpeed} km`],
        "r1-18": (s) => [grade(n(s)[1])],
        "r2-18": (s) => [grade(n(s)[1])],
        "r3-18": (s) => [grade(n(s)[1])],
        "r2-12": byDistance,
        "r3-12": byDistance,
        "r1-08": matchOf(look(TERM)),
        "r2-08": matchOf(look(ACT)),
        "r3-08": matchOf(look(STAGE)),
        "r1-21": setOf(fact(NATURAL)),
        "r2-21": setOf((g) => (g in MOLAR ? MOLAR[g] > 29 : bad(g))),
        "r3-21": setOf(fact(KIT)),
      },
      key: {
        [Qk + "c1"]: ["진원"],
        [Qk + "c2"]: ["진도"],
        [Qk + "c3"]: ["지진 해일"],
        [Qk + "p1"]: ["P파"],
        [Qk + "p2"]: ["길어진다"],
        [Qk + "r3"]: ["A"],
        [Qk + "a1"]: ["튼튼한 탁자 아래로 들어가 머리를 보호한다"],
        [Qk + "a2"]: ["계단을 이용해 넓은 곳으로 대피한다"],
        [Qk + "a3"]: ["바로 높은 곳으로 대피한다"],
        [Qk + "a4"]: ["마스크를 쓰고 창문을 닫는다"],
        [Qk + "g1-3"]: ["PS시가 길수록 진원에서 멀다"],
        [Qk + "g2-1"]: ["즉시 높은 곳으로 대피한다"],
        [Qk + "g2-2"]: ["면진 설계"],
        [Qk + "g2-3"]: ["땅속 열로 지열 발전을 할 수 있다"],
        [Qk + "g3-3"]: ["진원이 얕은 지진"],
        [Rp + "c1"]: ["대응"],
        [Rp + "c2"]: ["게임기"],
        [Rp + "c3"]: ["복구"],
        [Rp + "p1"]: ["P파가 S파보다 빨라 먼저 감지되기 때문에"],
        [Rp + "p2"]: ["기상 위성"],
        [Rp + "r3"]: ["진원에서 멀수록 경보 뒤 대비할 시간이 길다"],
        [Rp + "a1"]: ["정부 기관과 기상청의 공식 발표"],
        [Rp + "a2"]: ["가까운 대피소 위치를 알아 둔다"],
        [Rp + "a3"]: ["예방", "대비", "대응", "복구"],
        [Rp + "a5"]: ["제진"],
        [Rp + "d1"]: ["침수 흔적도"],
        [Rp + "d2"]: ["S파가 5초 만에 도착해 경보를 만들 시간이 부족해서"],
        [Rp + "g2-1"]: ["무너질 위험이 있는 낡은 축대를 미리 고친다"],
        [Rp + "g2-2"]: ["비구름 속 비나 눈의 양과 움직임"],
        [Rp + "g2-3"]: ["내용을 확인하고 안내에 따라 행동한다"],
        [Rp + "g3-3"]: ["지진 관측소를 더 촘촘하게 설치한다"],
        [So + "c1"]: ["화학 물질 유출"],
        [So + "c2"]: ["비말 감염"],
        [So + "c3"]: ["비누로 손을 자주 씻는다"],
        [So + "p1"]: ["바람이 불어오는 쪽"],
        [So + "p2"]: ["높은 곳"],
        [So + "a1"]: ["자세를 낮추고 젖은 수건으로 코와 입을 막는다"],
        [So + "a2"]: [
          "안전핀을 뽑는다",
          "노즐을 불 쪽으로 향한다",
          "손잡이를 움켜쥔다",
          "빗자루로 쓸듯이 뿌린다",
        ],
        [So + "a3"]: ["기름이 튀면서 불이 더 번질 수 있어서"],
        [So + "a4"]: ["젖은 담요로 덮는다"],
        [So + "d2"]: ["점점 줄어든다"],
        [So + "g2-1"]: ["산불이 번질 길목의 나무를 미리 베어 낸다"],
        [So + "g2-2"]: ["접촉 감염"],
        [So + "g2-3"]: ["황사"],
        [So + "g3-3"]: ["동쪽"],
        [Wt + "c1"]: ["열대 바다"],
        [Wt + "c2"]: ["황사"],
        [Wt + "c3"]: ["위험 반원"],
        [Wt + "p1"]: ["수증기 공급이 줄어서"],
        [Wt + "p2"]: ["바람이 약하고 날씨가 비교적 맑다"],
        [Wt + "a1"]: ["계곡과 하천 주변"],
        [Wt + "a2"]: ["물을 자주 마시고 한낮 야외 활동을 줄인다"],
        [Wt + "a3"]: ["보건용 마스크를 쓰고 실외 활동을 줄인다"],
        [Wt + "a5"]: ["수도관을 보온재로 감싼다"],
        [Wt + "d1"]: ["공기가 품을 수 있는 수증기량이 늘어서"],
        [Wt + "d2"]: ["열섬 현상"],
        [Wt + "g2-1"]: ["태풍 경로의 동쪽"],
        [Wt + "g2-2"]: ["지름이 2.5 ㎛ 이하인 먼지"],
        [Wt + "g2-3"]: ["빗물을 모아 두고 물을 아껴 쓴다"],
        [Wt + "g3-3"]: ["빗방울이 공기 중 먼지를 씻어 내려서"],
        "r1-01": ["진앙"],
        "r1-02": ["태풍"],
        "r1-03": ["유도등"],
        "r1-04": ["병원체"],
        "r1-05": ["대비"],
        "r1-06": ["규모"],
        "r1-07": ["미세먼지"],
        "r1-10": ["건물의 높은 층"],
        "r1-11": ["진행 방향의 오른쪽(동쪽)"],
        "r1-12": [
          "탁자 아래에서 머리를 보호한다",
          "흔들림이 멈추면 문을 연다",
          "계단으로 건물 밖에 나간다",
          "넓은 공터로 이동한다",
        ],
        "r1-14": ["뚜껑을 덮어 산소를 막는다"],
        "r1-16": ["곧 지진 해일이 올 수 있으니 높은 곳으로 간다"],
        "r1-19": ["탈 물질"],
        "r2-01": ["S파"],
        "r2-02": ["태풍의 눈"],
        "r2-03": ["바람"],
        "r2-04": ["기침 예절"],
        "r2-05": ["복구"],
        "r2-06": ["화산재"],
        "r2-07": ["봄"],
        "r2-10": ["위로 올라간다"],
        "r2-11": ["에너지원인 수증기가 적게 공급되어서"],
        "r2-14": ["몸에 미리 면역이 생기게 해서"],
        "r2-16": ["지하 차도에 들어가지 않고 다른 길로 간다"],
        "r2-19": ["산소"],
        "r3-01": ["진도"],
        "r3-02": ["태풍"],
        "r3-03": ["산소"],
        "r3-04": ["접촉 감염"],
        "r3-05": ["대비"],
        "r3-06": ["진원"],
        "r3-07": ["한낮에 오래 밖에서 운동하기"],
        "r3-10": ["유독 기체를 덜 들이마시려고"],
        "r3-11": ["창문을 단단히 고정하고 바닷가에 가지 않는다"],
        "r3-14": ["열이 나도 참고 등교한다"],
        "r3-16": ["건물에서 떨어진 넓은 공터"],
        "r3-19": ["발화점 이상의 온도"],
      },
    });
  });
});
