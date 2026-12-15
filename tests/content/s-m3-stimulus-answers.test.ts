import { describe, expect, it } from "vitest";
import type { Problem } from "@/lib/content/types";
import { checkUnit, circled, nums, pick, unitProblems } from "./science-key";

/**
 * 중3 자극과 반응 (T151) 정답 검증.
 * 동공·감각점·자 잡기·혈당량 기록표는 표를 다시 읽어 계산하고, 자 잡기의 반응 시간은 떨어진 거리 = 4.9 × 시간²(m)으로,
 * 혈액 속 포도당은 혈액 L × 10 dL × 혈당량(mg/dL) ÷ 1000(g)으로 다시 계산한다.
 * 뇌의 부분·감각 기관·호르몬 짝과 모두 고르기는 사실 표로 확인한다.
 * 사실 표는 2022 개정 중학교 과학 3 「자극과 반응」 내용으로 검토했다.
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
const mean = (xs: number[]) => r6(xs.reduce((a, b) => a + b, 0) / xs.length);

/* ---------- 자 잡기 (자유 낙하) ---------- */
const cmOf = (t: number) => r6(4.9 * t * t * 100);
const tOf = (cm: number) => r6(Math.sqrt(cm / 100 / 4.9));
/* ---------- 혈액 속 포도당 ---------- */
const glucoseG = (liters: number, mgdl: number) =>
  r6((liters * 10 * mgdl) / 1000);

/* ---------- 사실 표 ---------- */
const BRAIN: Record<string, string> = {
  소뇌: "몸의 균형",
  연수: "심장 박동과 호흡",
  간뇌: "체온 조절",
};
const ORGAN: Record<string, string> = {
  눈: "빛",
  귀: "소리",
  코: "기체 상태의 화학 물질",
};
const GLAND: Record<string, string> = {
  인슐린: "이자",
  티록신: "갑상샘",
  아드레날린: "부신",
};
const REFLEX: Record<string, boolean> = {
  "무릎 반사": true,
  "공을 보고 잡기": false,
  "뜨거운 것에 닿아 손 떼기": true,
  기침: true,
  "시험 문제 풀기": false,
};
const BASIC: Record<string, boolean> = {
  단맛: true,
  매운맛: false,
  감칠맛: true,
  떫은맛: false,
  쓴맛: true,
};
const ENDOCRINE: Record<string, boolean> = {
  뇌하수체: true,
  갑상샘: true,
  이자: true,
  척수: false,
  부신: true,
};

const NODES = [
  "s.m3.stim.eyeear",
  "s.m3.stim.sense",
  "s.m3.stim.nerve",
  "s.m3.stim.hormone",
];
const problems = unitProblems(NODES, "s.m3.ut.stimulus");
const Ee = "s.m3.stim.eyeear/",
  Se = "s.m3.stim.sense/",
  Nv = "s.m3.stim.nerve/",
  Hm = "s.m3.stim.hormone/";
const get = (id: string) => problems.get(id) ?? bad(id);

/* ---------- 기록표 ---------- */
const colTable = (p: Problem) => {
  const t = cfg(p);
  return new Map(
    t.headers.slice(1).map((h, i) => [h, Number(t.rows[0][1 + i])]),
  );
};
const PUPIL = colTable(get(Ee + "r1"));
const SKIN = colTable(get(Se + "r1"));
const RULER = colTable(get(Nv + "r1"));
const SUGAR = colTable(get(Hm + "r1"));
const at = (m: Map<string, number>, k: string) => m.get(k) ?? bad(k);

describe("자극과 반응 정답 (개념 노드와 단원 평가)", () => {
  it("기록표: 밝을수록 동공이 작고, 통점이 가장 많고 온점이 가장 적으며, 혈당량은 처음으로 돌아온다", () => {
    expect(at(PUPIL, "어두운 방")).toBeGreaterThan(at(PUPIL, "교실"));
    expect(at(PUPIL, "교실")).toBeGreaterThan(at(PUPIL, "햇빛 아래"));
    const skin = [...SKIN.values()];
    expect(Math.max(...skin)).toBe(at(SKIN, "통점"));
    expect(Math.min(...skin)).toBe(at(SKIN, "온점"));
    const sugar = [...SUGAR.values()];
    expect(sugar[sugar.length - 1]).toBe(sugar[0]);
    expect(cmOf(0.2)).toBe(19.6);
    expect(tOf(44.1)).toBe(0.3);
  });

  it("기록표 다시 읽기, 지문의 수로 다시 계산, 사실 표, 정답 글", () => {
    checkUnit(problems, {
      numbers: {
        [Ee + "r1"]: () => at(PUPIL, "어두운 방"),
        [Ee + "r2"]: () => at(PUPIL, "어두운 방") - at(PUPIL, "햇빛 아래"),
        [Ee + "g1-1"]: () => at(PUPIL, "교실") - at(PUPIL, "햇빛 아래"),
        [Ee + "g1-2"]: () =>
          r6(at(PUPIL, "어두운 방") / at(PUPIL, "햇빛 아래")),
        [Se + "r1"]: () => at(SKIN, "통점"),
        [Se + "r2"]: () => at(SKIN, "냉점") + at(SKIN, "온점"),
        [Se + "a3"]: () => at(SKIN, "통점") / at(SKIN, "온점"),
        [Se + "g1-1"]: () => at(SKIN, "압점") + at(SKIN, "촉점"),
        [Se + "g1-2"]: () => at(SKIN, "통점") - at(SKIN, "압점"),
        [Nv + "r1"]: () => mean([...RULER.values()]),
        [Nv + "d1"]: (s) => tOf(n(s)[0]),
        [Nv + "g1-1"]: () => at(RULER, "1회") - at(RULER, "4회"),
        [Nv + "g1-2"]: () => mean([at(RULER, "1회"), at(RULER, "2회")]),
        [Nv + "g4-1"]: (s) => tOf(n(s)[0]),
        [Nv + "g4-2"]: (s) => cmOf(n(s)[0]),
        [Nv + "g4-3"]: (s) => r6(tOf(n(s)[1]) - tOf(n(s)[0])),
        [Hm + "r1"]: () => Math.max(...SUGAR.values()),
        [Hm + "r2"]: () => at(SUGAR, "1") - at(SUGAR, "0"),
        [Hm + "a5"]: (s) =>
          at(SUGAR, String(n(s)[0])) - at(SUGAR, String(n(s)[1])),
        [Hm + "g1-1"]: () => mean([...SUGAR.values()]),
        [Hm + "g1-2"]: (s) =>
          Math.max(...SUGAR.values()) - at(SUGAR, String(n(s)[0])),
        "r1-09": (s) => n(s)[0] / n(s)[1],
        "r1-13": (s) => n(s)[1] / n(s)[2],
        "r1-15": (s) => mean(n(s)),
        "r1-17": (s) => n(s)[2] - n(s)[0],
        "r1-22": (s) => tOf(n(s)[0]),
        "r1-23": (s) => n(s)[1] / n(s)[0],
        "r1-24": (s) => cmOf(n(s)[0]),
        "r1-25": (s) => r6(cmOf(n(s)[0]) - cmOf(n(s)[1])),
        "r2-09": (s) => r6(n(s)[0] - n(s)[1]),
        "r2-15": (s) => mean(n(s)),
        "r2-17": (s) => n(s)[2] - n(s)[4],
        "r2-22": (s) => cmOf(n(s)[0]),
        "r2-23": (s) => n(s)[1] * n(s)[2],
        "r2-24": (s) => tOf(n(s)[0]),
        "r2-25": (s) => glucoseG(n(s)[0], n(s)[1]),
        "r3-09": (s) => n(s)[1] / n(s)[0],
        "r3-13": (s) => n(s)[1] / n(s)[2],
        "r3-15": (s) => mean(n(s)),
        "r3-17": (s) => n(s)[1] - n(s)[3],
        "r3-22": (s) => cmOf(n(s)[0]),
        "r3-23": (s) => glucoseG(n(s)[0], n(s)[1]),
        "r3-24": (s) => r6(cmOf(n(s)[1]) - cmOf(n(s)[0])),
        "r3-25": (s) => r6(cmOf(n(s)[0]) - cmOf(n(s)[1])),
      },
      facts: {
        "r1-08": matchOf(look(BRAIN)),
        "r2-08": matchOf(look(ORGAN)),
        "r3-08": matchOf(look(GLAND)),
        "r1-21": setOf(fact(REFLEX)),
        "r2-21": setOf(fact(BASIC)),
        "r3-21": setOf(fact(ENDOCRINE)),
      },
      key: {
        [Ee + "c1"]: ["망막"],
        [Ee + "c2"]: ["홍채"],
        [Ee + "c3"]: ["수정체"],
        [Ee + "p1"]: ["작아진다"],
        [Ee + "p2"]: ["두꺼워진다"],
        [Ee + "r3"]: ["햇빛 아래"],
        [Ee + "a1"]: ["달팽이관"],
        [Ee + "a2"]: ["반고리관"],
        [Ee + "a3"]: ["귀인두관이 열려 고막 안팎의 압력이 같아져서"],
        [Ee + "a4"]: ["고막", "귓속뼈", "달팽이관", "청각 신경"],
        [Ee + "a5"]: ["동공이 커져 빛이 더 많이 들어와서"],
        [Ee + "d1"]: ["오목 렌즈"],
        [Ee + "d2"]: ["시각 세포가 없어서"],
        [Ee + "g1-3"]: ["밝을수록 동공이 작아진다"],
        [Ee + "g2-1"]: ["맥락막"],
        [Ee + "g2-2"]: ["전정 기관"],
        [Ee + "g2-3"]: ["귓속뼈"],
        [Ee + "g3-1"]: ["섬모체가 수축하고 수정체가 두꺼워진다"],
        [Ee + "g3-2"]: ["반고리관 속 액체가 계속 움직여서"],
        [Ee + "g3-3"]: ["소리를 잘 듣지 못한다"],
        [Hm + "c1"]: ["혈액"],
        [Hm + "c2"]: ["인슐린"],
        [Hm + "c3"]: ["갑상샘"],
        [Hm + "p1"]: ["작용이 느리지만 효과가 오래 간다"],
        [Hm + "p2"]: ["땀이 많이 나고 피부 혈관이 넓어진다"],
        [Hm + "r3"]: ["인슐린"],
        [Hm + "a1"]: ["글루카곤"],
        [Hm + "a2"]: ["혈당량이 높게 유지된다"],
        [Hm + "a3"]: ["근육을 움직여 열을 만들기 위해서"],
        [Hm + "a4"]: ["뇌하수체"],
        [Hm + "d1"]: ["아드레날린"],
        [Hm + "d2"]: ["쉽게 피로하고 추위를 잘 탄다"],
        [Hm + "g1-3"]: ["식사 뒤 3시간"],
        [Hm + "g2-1"]: ["글루카곤"],
        [Hm + "g2-2"]: ["이자"],
        [Hm + "g2-3"]: ["분비량이 아주 많아야만 효과가 있다"],
        [Hm + "g3-1"]: ["인슐린"],
        [Hm + "g3-2"]: ["땀 분비가 늘어난다"],
        [Hm + "g3-3"]: ["신경과 호르몬이 함께 항상성을 유지한다"],
        [Nv + "c1"]: ["가지 돌기"],
        [Nv + "c2"]: ["감각 뉴런"],
        [Nv + "c3"]: ["뇌와 척수"],
        [Nv + "p1"]: ["소뇌"],
        [Nv + "p2"]: ["척수"],
        [Nv + "r2"]: ["4회"],
        [Nv + "r3"]: ["대뇌"],
        [Nv + "a1"]: ["연수"],
        [Nv + "a2"]: ["중간뇌"],
        [Nv + "a3"]: ["대뇌를 거치지 않아 반응이 빠르다"],
        [Nv + "a4"]: ["눈", "감각 신경", "대뇌", "운동 신경", "팔 근육"],
        [Nv + "a5"]: ["교감 신경"],
        [Nv + "d2"]: ["무조건 반사가 더 짧다"],
        [Nv + "g1-3"]: ["시도할수록 반응이 빨라졌다"],
        [Nv + "g2-1"]: ["간뇌"],
        [Nv + "g2-2"]: ["대뇌"],
        [Nv + "g2-3"]: ["중추의 명령을 반응 기관으로 전달한다"],
        [Nv + "g3-1"]: ["척수"],
        [Nv + "g3-2"]: ["소뇌"],
        [Nv + "g3-3"]: ["대뇌의 명령이 다리로 전달되지 못해서"],
        [Se + "c1"]: ["후각 상피"],
        [Se + "c2"]: ["매운맛"],
        [Se + "c3"]: ["통점"],
        [Se + "p1"]: ["후각 세포가 쉽게 피로해져서"],
        [Se + "p2"]: ["음식 맛은 미각과 후각이 함께 작용해서 느끼기 때문에"],
        [Se + "r3"]: ["온점"],
        [Se + "a1"]: ["통점이 자극받아 느끼는 아픈 감각"],
        [Se + "a2"]: ["감각점이 더 많이 분포해서"],
        [Se + "a4"]: ["침에 녹은 액체 상태"],
        [Se + "a5"]: ["냉점"],
        [Se + "d1"]: ["감각 순응"],
        [Se + "d2"]: ["따뜻하게 느껴진다"],
        [Se + "g1-3"]: ["통점, 압점, 촉점, 냉점, 온점"],
        [Se + "g2-1"]: ["후각"],
        [Se + "g2-2"]: ["혀로 느끼는 기본 맛의 하나이다"],
        [Se + "g2-3"]: ["온점과 통점"],
        [Se + "g3-1"]: ["맛을 구별하기 어려워진다"],
        [Se + "g3-2"]: ["후각 세포가 훨씬 많아서"],
        [Se + "g3-3"]: ["손끝에 감각점이 더 많이 분포한다"],
        "r1-01": ["망막"],
        "r1-02": ["고막"],
        "r1-03": ["맛봉오리"],
        "r1-04": ["연합 뉴런"],
        "r1-05": ["척수"],
        "r1-06": ["글루카곤"],
        "r1-07": ["항상성"],
        "r1-10": ["얇아진다"],
        "r1-11": ["몸의 회전을 느낀다"],
        "r1-12": ["귀", "감각 신경", "대뇌", "운동 신경", "입"],
        "r1-14": ["통점이 자극받아 느끼는 감각"],
        "r1-16": ["척수"],
        "r1-18": ["후각이 쉽게 피로해져서"],
        "r1-19": ["인슐린이 부족하거나 제대로 작용하지 못해서"],
        "r1-20": ["볼록 렌즈"],
        "r2-01": ["홍채"],
        "r2-02": ["전정 기관"],
        "r2-03": ["맛세포"],
        "r2-04": ["축삭 돌기"],
        "r2-05": ["대뇌"],
        "r2-06": ["티록신"],
        "r2-07": ["내분비샘"],
        "r2-10": ["수축한다"],
        "r2-11": ["고막 안팎의 압력을 같게 한다"],
        "r2-12": ["피부", "감각 신경", "척수", "운동 신경", "팔 근육"],
        "r2-13": ["차갑게 느껴진다"],
        "r2-14": ["심장 박동이 빨라진다"],
        "r2-16": ["몸 밖으로 빠져나가는 열을 줄이려고"],
        "r2-18": ["교감 신경과 아드레날린"],
        "r2-19": ["망막보다 앞"],
        "r2-20": ["큰 소리로부터 청각 세포를 보호하려고"],
        "r3-01": ["공막"],
        "r3-02": ["반고리관"],
        "r3-03": ["짠맛"],
        "r3-04": ["운동 뉴런"],
        "r3-05": ["대뇌"],
        "r3-06": ["이자"],
        "r3-07": ["체온을 낮추려고"],
        "r3-10": ["홍채가 늘어나 동공이 작아진다"],
        "r3-11": ["소리를 잘 듣지 못한다"],
        "r3-12": ["귓바퀴", "고막", "귓속뼈", "청각 세포"],
        "r3-14": ["침에 녹아야 한다"],
        "r3-16": ["연수"],
        "r3-18": ["중간뇌"],
        "r3-19": ["간에 저장된 영양소를 포도당으로 바꾸어 혈당량을 높인다"],
        "r3-20": ["신경보다 느리지만 효과가 오래 간다"],
      },
    });
  });
});
