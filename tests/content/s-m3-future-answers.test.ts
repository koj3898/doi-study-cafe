import { describe, expect, it } from "vitest";
import type { Problem } from "@/lib/content/types";
import { checkUnit, circled, nums, pick, unitProblems } from "./science-key";

/**
 * 중3 과학과 나의 미래 (T154) 정답 검증.
 * 달리기 구간 기록·흙 수분·세균 수·이동 수단 이산화 탄소 기록표는 표를 다시 읽어 계산한다.
 * 속력은 거리 ÷ 시간, 세균 수는 분열 간격마다 2배(2의 거듭제곱), 정확도는 맞은 수 ÷ 전체 × 100으로 지문의 수에서 다시 구한다.
 * 직업·기술·변인 짝과 모두 고르기는 사실 표로 확인한다.
 * 사실 표는 2022 개정 중학교 과학 3 「과학과 나의 미래」 내용으로 검토했다.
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
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

/* ---------- 계산 ---------- */
/** 분열 간격 period(분)마다 2배일 때 t분 뒤 배수 */
const growth = (t: number, period: number) => 2 ** (t / period);
/** a마리가 period분마다 2배일 때 처음으로 limit 를 넘는 시각(분) */
const firstOver = (a: number, period: number, limit: number) => {
  let k = 0;
  while (a * 2 ** k <= limit) k++;
  return k * period;
};
/** 가득 차는 시각에서 분수 1/q 가 찬 시각 (q 는 2의 거듭제곱) */
const fracTime = (fullMin: number, period: number, q: number) =>
  fullMin - Math.log2(q) * period;

/* ---------- 사실 ---------- */
const JOB: Record<string, string> = {
  법과학자: "DNA 분석",
  "기상 예보관": "대기와 날씨",
  "스포츠 과학자": "운동과 에너지",
};
const TECH: Record<string, string> = {
  "유전자 재조합": "대장균으로 인슐린을 만든다",
  "사물 인터넷": "센서와 기기가 데이터를 주고받는다",
  "유전자 가위": "DNA의 특정 부분을 자르고 고친다",
};
const VAR: Record<string, string> = {
  "조작 변인": "일부러 바꾸는 조건",
  "종속 변인": "결과로 측정하는 값",
  "통제 변인": "같게 유지하는 조건",
};
const PRIVATE: Record<string, boolean> = {
  이름: true,
  "전국 평균 기온": false,
  "얼굴 사진": true,
  "휴대 전화 번호": true,
  "지구의 반지름": false,
};
const CARBON: Record<string, boolean> = {
  "대중교통 이용": true,
  "일회용 컵 자주 쓰기": false,
  "재생 에너지 쓰기": true,
  "쓰지 않는 전등 끄기": true,
  "가까운 거리도 승용차로 다니기": false,
};
const ETHIC: Record<string, boolean> = {
  "충분히 설명한 뒤 동의 받기": true,
  "유전 정보로 차별하기": false,
  "안전성 시험하기": true,
  "나쁜 결과 숨기기": false,
  "개인 유전 정보 보호하기": true,
};

const NODES = [
  "s.m3.future.work",
  "s.m3.future.data",
  "s.m3.future.bio",
  "s.m3.future.plan",
];
const problems = unitProblems(NODES, "s.m3.ut.future");
const Wk = "s.m3.future.work/",
  Dt = "s.m3.future.data/",
  Bi = "s.m3.future.bio/",
  Pl = "s.m3.future.plan/";
const get = (id: string) => problems.get(id) ?? bad(id);

/* ---------- 기록표 ---------- */
const rowMap = (p: Problem) => {
  const t = cfg(p);
  return new Map(
    t.headers.slice(1).map((h, i) => [h, Number(t.rows[0][1 + i])]),
  );
};
const at = (m: Map<string, number>, k: string) => m.get(k) ?? bad(k);
const RUN = rowMap(get(Wk + "r1"));
const SOIL = rowMap(get(Dt + "r1"));
const BACT = rowMap(get(Bi + "r1"));
const CO2 = rowMap(get(Pl + "r1"));
const SEG = 20;
const runTimes = [...RUN.values()];
const soilVals = [...SOIL.values()];
const PERIOD = 20;

describe("과학과 나의 미래 정답 (개념 노드와 단원 평가)", () => {
  it("기록표: 구간은 20 m씩 다섯 개, 수분은 계속 줄고, 세균은 20분마다 2배, 자전거 배출은 0", () => {
    expect(RUN.size).toBe(5);
    for (let i = 1; i < soilVals.length; i++)
      expect(soilVals[i]).toBeLessThan(soilVals[i - 1]);
    for (const [t, v] of BACT) expect(v).toBe(growth(Number(t), PERIOD));
    expect(at(CO2, "자전거")).toBe(0);
    expect(firstOver(1, 20, 1000)).toBe(200);
    expect(fracTime(120, 20, 2)).toBe(100);
  });

  it("기록표 다시 읽기, 지문의 수로 다시 계산, 사실 표, 정답 글", () => {
    checkUnit(problems, {
      numbers: rounded({
        [Wk + "r1"]: () => at(RUN, "0~20"),
        [Wk + "r2"]: () => sum(runTimes),
        [Wk + "a1"]: () => SEG / at(RUN, "20~40"),
        [Wk + "a2"]: () => SEG / at(RUN, "0~20"),
        [Wk + "g1-1"]: () => at(RUN, "0~20") - at(RUN, "40~60"),
        [Wk + "g1-2"]: () => at(RUN, "0~20") + at(RUN, "20~40"),
        [Wk + "g3-1"]: (s) => n(s)[0] / n(s)[1],
        [Wk + "g3-2"]: (s) => n(s)[1] / n(s)[0],
        [Dt + "r1"]: () => at(SOIL, "12시"),
        [Dt + "r2"]: () => at(SOIL, "6시") - at(SOIL, "18시"),
        [Dt + "a2"]: () => mean(soilVals),
        [Dt + "a5"]: () =>
          (soilVals[0] - soilVals[soilVals.length - 1]) / (soilVals.length - 1),
        [Dt + "g1-1"]: () => at(SOIL, "9시") - at(SOIL, "15시"),
        [Dt + "g1-2"]: (s) => soilVals.filter((v) => v >= n(s)[0]).length,
        [Dt + "g3-1"]: (s) => (60 / n(s)[0]) * n(s)[1],
        [Dt + "g3-2"]: (s) => (n(s)[1] / n(s)[0]) * 100,
        [Bi + "p2"]: (s) => 2 ** n(s)[1],
        [Bi + "r1"]: () => at(BACT, "40"),
        [Bi + "r2"]: (s) => growth(n(s)[0], PERIOD),
        [Bi + "a4"]: (s) => growth(n(s)[1] * 60, n(s)[0]),
        [Bi + "d1"]: (s) => n(s)[1] / n(s)[0],
        [Bi + "g1-1"]: () => at(BACT, "60") / at(BACT, "0"),
        [Bi + "g1-2"]: (s) => growth(n(s)[0], PERIOD),
        [Bi + "g3-1"]: (s) => firstOver(n(s)[0], n(s)[1], n(s)[3]),
        [Bi + "g3-2"]: (s) => n(s)[0] * growth(n(s)[3] * 60, n(s)[1]),
        [Bi + "g4-1"]: (s) => growth(n(s)[2] * 60, n(s)[0]),
        [Bi + "g4-2"]: (s) => (n(s)[2] * 60) / Math.log2(n(s)[3]),
        [Bi + "g4-3"]: (s) => fracTime(n(s)[2] * 60, n(s)[0], 2),
        [Pl + "r1"]: () => at(CO2, "버스"),
        [Pl + "r2"]: (s) => at(CO2, "승용차") * n(s)[0],
        [Pl + "a1"]: (s) => (at(CO2, "승용차") - at(CO2, "지하철")) * n(s)[0],
        [Pl + "a2"]: () => at(CO2, "버스") / at(CO2, "지하철"),
        [Pl + "g1-1"]: () => at(CO2, "승용차") - at(CO2, "버스"),
        [Pl + "g1-2"]: (s) => at(CO2, "지하철") * n(s)[0],
        [Pl + "g3-1"]: (s) => 2 * n(s)[0] * n(s)[2],
        [Pl + "g3-2"]: (s) => n(s)[1] * n(s)[2] * n(s)[3],
        "r1-09": (s) => n(s)[0] / n(s)[1],
        "r1-13": (s) => growth(n(s)[3], n(s)[1]),
        "r1-15": (s) => n(s)[1] * n(s)[2],
        "r1-17": (s) => (n(s)[1] / n(s)[0]) * 100,
        "r1-20": (s) => mean(n(s)),
        "r1-22": (s) => growth(n(s)[2] * 60 + n(s)[3], n(s)[0]),
        "r1-23": (s) => (60 / n(s)[0]) * n(s)[1],
        "r1-24": (s) => fracTime(n(s)[2] * 60, n(s)[0], n(s)[3] / n(s)[4]),
        "r1-25": (s) => (n(s)[1] - n(s)[3]) * n(s)[4] * n(s)[5],
        "r2-09": (s) => n(s)[0] / n(s)[1],
        "r2-13": (s) => growth(n(s)[3] * 60 + n(s)[4], n(s)[1]),
        "r2-15": (s) => n(s)[1] * n(s)[2],
        "r2-17": (s) => (n(s)[1] / n(s)[0]) * 100,
        "r2-20": (s) => mean(n(s)),
        "r2-22": (s) => growth(n(s)[2] * 60, n(s)[0]),
        "r2-23": (s) => (60 / n(s)[0]) * n(s)[1],
        "r2-24": (s) => fracTime(n(s)[2] * 60, n(s)[0], n(s)[3] / n(s)[4]),
        "r2-25": (s) => (n(s)[1] - n(s)[3]) * n(s)[4] * n(s)[5],
        "r3-09": (s) => n(s)[0] / n(s)[1],
        "r3-13": (s) => growth(n(s)[3] * 60 + n(s)[4], n(s)[1]),
        "r3-15": (s) => n(s)[1] * n(s)[2],
        "r3-17": (s) => (n(s)[1] / n(s)[0]) * 100,
        "r3-20": (s) => mean(n(s)),
        "r3-22": (s) => growth(n(s)[2], n(s)[0]),
        "r3-23": (s) => (60 / n(s)[0]) * n(s)[1],
        "r3-24": (s) => firstOver(n(s)[0], n(s)[1], n(s)[3]),
        "r3-25": (s) => n(s)[0] * n(s)[1] * (n(s)[3] - n(s)[5]) * n(s)[6],
      }),
      facts: {
        [Wk + "r3"]: () => [
          [...RUN].reduce((a, b) => (b[1] < a[1] ? b : a))[0] + " m",
        ],
        [Dt + "r3"]: () => [
          [...SOIL].find(([, v]) => v <= 25)?.[0] ?? bad("물 주기"),
        ],
        [Dt + "g1-3"]: () => {
          const ks = [...SOIL.keys()];
          let best = 0;
          for (let i = 1; i < ks.length - 1; i++)
            if (
              soilVals[i] - soilVals[i + 1] >
              soilVals[best] - soilVals[best + 1]
            )
              best = i;
          return [`${ks[best]}~${ks[best + 1]}`];
        },
        [Pl + "r3"]: () => [
          [...CO2].reduce((a, b) => (b[1] < a[1] ? b : a))[0],
        ],
        "r1-08": matchOf(look(JOB)),
        "r2-08": matchOf(look(TECH)),
        "r3-08": matchOf(look(VAR)),
        "r1-21": setOf(fact(PRIVATE)),
        "r2-21": setOf(fact(CARBON)),
        "r3-21": setOf(fact(ETHIC)),
      },
      key: {
        [Bi + "c1"]: ["유전자 재조합"],
        [Bi + "c2"]: ["줄기세포"],
        [Bi + "c3"]: ["유전자 가위"],
        [Bi + "p1"]: ["빠르게 불어나 많은 양을 만들 수 있다"],
        [Bi + "r3"]: ["20분마다 2배가 된다"],
        [Bi + "a1"]: ["공정성"],
        [Bi + "a2"]: ["스스로 결정할 권리를 존중하려고"],
        [Bi + "a3"]: ["생태계와 사람에게 미칠 영향을 충분히 확인해야 한다"],
        [Bi + "a5"]: ["이로운 점과 위험한 점을 함께 따져 책임 있게 쓴다"],
        [Bi + "d2"]: ["양분과 공간이 부족해지기 때문에"],
        [Bi + "g1-3"]: ["시간이 갈수록 점점 가파르게 올라가는 곡선"],
        [Bi + "g2-1"]: ["당뇨병 환자를 위한 인슐린"],
        [Bi + "g2-2"]: ["손상된 조직을 되살리는 재생 의학"],
        [Bi + "g2-3"]: ["새 약을 충분히 시험해 부작용을 확인한다"],
        [Bi + "g3-3"]: ["2배가 된다"],
        [Dt + "c1"]: ["센서"],
        [Dt + "c2"]: ["많은 고양이 사진 데이터에서 특징을 학습한다"],
        [Dt + "c3"]: ["사물 인터넷"],
        [Dt + "p1"]: ["학습 데이터가 한쪽에 치우쳐서"],
        [Dt + "p2"]: ["기온이 오른 것이 두 가지 모두에 영향을 주었을 수 있다"],
        [Dt + "a1"]: ["조건문"],
        [Dt + "a3"]: ["18 %보다 낮아질 것이다"],
        [Dt + "a4"]: ["센서 고장이나 물을 준 일이 있었는지 확인한다"],
        [Dt + "d1"]: ["꼭 필요한 정보만 동의를 받아 모은다"],
        [Dt + "d2"]: ["익명화"],
        [Dt + "g2-1"]: ["오늘의 전국 평균 기온"],
        [Dt + "g2-2"]: ["판단이 한쪽으로 치우치지 않게 하려고"],
        [Dt + "g2-3"]: ["양이 매우 많고 쌓이는 속도가 크며 종류가 다양하다"],
        [Dt + "g3-3"]: ["여러 환경의 데이터로 골고루 시험한 인공지능"],
        [Pl + "c1"]: ["데이터 과학자"],
        [Pl + "c2"]: ["창의적으로 문제를 해결하고 협업하는 능력"],
        [Pl + "c3"]: ["탄소 중립"],
        [Pl + "p1"]: ["내가 좋아하고 잘하는 것을 알아본다"],
        [Pl + "p2"]: ["실천하면서 점검하고 필요하면 고친다"],
        [Pl + "a3"]: ["가까운 거리는 걷거나 자전거를 탄다"],
        [Pl + "a4"]: ["누구에게 이롭고 어떤 위험이 있는지"],
        [Pl + "a5"]: ["플라스틱은 편리하지만 쓰레기 문제를 일으킨다"],
        [Pl + "d1"]: ["지속가능발전목표"],
        [Pl + "d2"]: ["햇빛으로 물을 끓여 깨끗하게 하는 장치"],
        [Pl + "g1-3"]: [
          "여럿이 함께 타는 교통수단일수록 한 사람당 배출이 적다",
        ],
        [Pl + "g2-1"]: ["기후 변화 전문가"],
        [Pl + "g2-2"]: ["날씨와 바람, 힘과 운동"],
        [Pl + "g2-3"]: ["과학 기술이 계속 바뀌어 새로 배울 것이 생기기 때문에"],
        [Pl + "g3-3"]: ["30 × (200 − 100)"],
        [Wk + "c1"]: ["법과학자"],
        [Wk + "c2"]: ["스포츠 과학자"],
        [Wk + "c3"]: ["힘과 재료의 성질"],
        [Wk + "p1"]: ["조작 변인"],
        [Wk + "p2"]: ["종속 변인"],
        [Wk + "a3"]: ["멈춘 상태에서 출발해 속력을 높이는 중이라서"],
        [Wk + "a4"]: ["출발 동작과 마지막 구간의 속력 유지를 연습한다"],
        [Wk + "a5"]: [
          "문제 인식",
          "가설 설정",
          "실험과 자료 분석",
          "결론 도출",
        ],
        [Wk + "d1"]: ["과학 커뮤니케이터"],
        [Wk + "d2"]: ["빛과 색을 연구해 무대 조명을 꾸미는 조명 디자이너"],
        [Wk + "g1-3"]: ["끝으로 갈수록 속력이 조금 줄었다"],
        [Wk + "g2-1"]: ["농업 연구원"],
        [Wk + "g2-2"]: ["미생물이 잘 자라는 조건"],
        [Wk + "g2-3"]: ["조작 변인의 효과만 알아보려고"],
        [Wk + "g3-3"]: ["선수의 이름"],
        "r1-01": ["운동과 에너지"],
        "r1-02": ["조작 변인"],
        "r1-03": ["인공지능"],
        "r1-04": ["유전자 재조합"],
        "r1-05": ["탄소 중립"],
        "r1-06": ["개인 정보"],
        "r1-07": ["나의 흥미와 적성을 알아본다"],
        "r1-10": ["통제 변인"],
        "r1-11": ["판단이 한쪽으로 치우친다"],
        "r1-12": [
          "나를 이해하기",
          "직업 탐색하기",
          "목표 세우기",
          "실천하고 점검하기",
        ],
        "r1-14": ["여러 종류의 세포로 자랄 수 있어서"],
        "r1-16": ["기온이 오른 것이 두 판매량에 함께 영향을 주었을 수 있다"],
        "r1-18": ["자기 결정의 존중"],
        "r1-19": [
          "스마트폰은 편리하지만 지나치게 쓰면 건강과 관계에 문제가 생길 수 있다",
        ],
        "r2-01": ["법과학자"],
        "r2-02": ["종속 변인"],
        "r2-03": ["센서"],
        "r2-04": ["유전자 가위"],
        "r2-05": ["지속가능발전목표"],
        "r2-06": ["익명화"],
        "r2-07": ["평생 학습"],
        "r2-10": ["종속 변인"],
        "r2-11": ["센서 고장이나 특별한 일이 있었는지 확인한다"],
        "r2-12": [
          "문제 인식",
          "가설 설정",
          "실험 설계와 수행",
          "자료 분석",
          "결론 도출",
        ],
        "r2-14": ["유전자 변형 작물"],
        "r2-16": ["여러 색의 고양이 사진을 골고루 더 학습시킨다"],
        "r2-18": ["공정성"],
        "r2-19": ["이로운 점, 위험한 점, 다른 방법을 함께 따진다"],
        "r3-01": ["힘과 재료의 성질"],
        "r3-02": ["통제 변인"],
        "r3-03": ["빅데이터"],
        "r3-04": ["줄기세포"],
        "r3-05": ["탄소 중립"],
        "r3-06": ["꼭 필요한 정보만 동의를 받아 모은다"],
        "r3-07": ["창의적 문제 해결과 협업"],
        "r3-10": ["통제 변인"],
        "r3-11": ["조건문"],
        "r3-12": [
          "연구 계획 세우기",
          "윤리 심사 받기",
          "안전성 시험",
          "결과 공개와 검토",
        ],
        "r3-14": ["빠르게 불어나 많이 만들 수 있어서"],
        "r3-16": ["개인 정보를 동의 없이 수집했다"],
        "r3-18": ["안전성"],
        "r3-19": ["양면성"],
      },
    });
  });
});
