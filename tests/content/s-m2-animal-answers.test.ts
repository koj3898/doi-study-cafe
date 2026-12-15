import { describe, expect, it } from "vitest";
import type { Problem } from "@/lib/content/types";
import { checkUnit, circled, nums, pick, unitProblems } from "./science-key";

/**
 * 중2 동물과 에너지 (T144) 정답 검증.
 * 침 실험 기록표는 "끓이지 않은 침이 있어야 녹말이 분해된다"는 모형과, 혈관 기록표는 동맥·모세 혈관·정맥의 차례와,
 * 들숨·날숨 기록표는 질소는 그대로·산소는 줄고·이산화 탄소는 늘어난다는 것과, 오줌 성분 기록표는 여과·재흡수 모형과 맞는지 본다.
 * 기록표를 읽는 수와 단원 평가의 수는 지문과 기록표의 수로 다시 계산하고, 짝짓기·순서·고르기는 사실 표로 확인한다.
 * 사실 표는 2022 개정 중학교 과학 2 「동물과 에너지」(소화, 순환, 호흡, 배설) 내용으로 검토했다.
 */
const n = nums;
const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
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
const num = (p: Problem) => (row: string, col: string) =>
  Number(at(p)(row, col));
const colsWhere = (p: Problem, row: string, f: (v: string) => boolean) =>
  names(p).filter((c) => f(at(p)(row, c)));
const rowsWhere = (p: Problem, f: (row: string) => boolean) =>
  cfg(p)
    .rows.map((r) => r[0])
    .filter(f);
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
const one = (xs: string[]) => {
  if (xs.length !== 1) throw new Error(`하나가 아님: ${xs.join(", ")}`);
  return xs[0];
};
const idx = (list: string[]) => (x: string) =>
  list.includes(x) ? list.indexOf(x) : bad(x);
const sortBy = (items: string[], key: (x: string) => number) =>
  [...items].sort((a, b) => key(a) - key(b));

/** 침 실험 모형: 끓이지 않은 침이 들어 있어야 녹말이 당으로 분해된다 */
const active = (content: string) =>
  content.includes("침") && !content.includes("끓");
const IODINE = "아이오딘 반응",
  BENEDICT = "베네딕트 반응(가열)",
  PUT = "넣은 것";
/** 혈관 차례 */
const LEVEL: Record<string, number> = {
  "가장 높음": 3,
  "가장 빠름": 3,
  중간: 2,
  "가장 낮음": 1,
  "가장 느림": 1,
};
const IN = "들숨(%)",
  OUT = "날숨(%)";

const TEST_COLOR: Record<string, string> = {
  녹말: "청람색",
  단백질: "보라색",
  지방: "선홍색",
};
const ENZYME: Record<string, string> = {
  아밀레이스: "녹말",
  펩신: "단백질",
  라이페이스: "지방",
};
const BLOOD: Record<string, string> = {
  적혈구: "산소 운반",
  백혈구: "식균 작용",
  혈소판: "혈액 응고",
};
const VESSEL: Record<string, string> = {
  동맥: "혈압이 가장 높다",
  정맥: "판막이 있다",
  "모세 혈관": "벽이 아주 얇다",
};
const BELL_JAR: Record<string, string> = {
  풍선: "폐",
  "고무 막": "가로막",
  "유리병 속 공간": "흉강",
};
const NEPHRON: Record<string, string> = {
  사구체: "혈액이 걸러지는 모세 혈관 덩어리",
  보먼주머니: "걸러진 여과액을 받는 주머니",
  세뇨관: "재흡수와 분비",
};
const SYSTEM: Record<string, string> = {
  소화계: "영양소를 분해해 흡수한다",
  호흡계: "산소를 받아들이고 이산화 탄소를 내보낸다",
  배설계: "노폐물을 걸러 내보낸다",
};
/** 사구체에서 보먼주머니로 걸러지는가 */
const FILTERED: Record<string, boolean> = {
  물: true,
  포도당: true,
  단백질: false,
  요소: true,
  적혈구: false,
};
/** 체순환이 지나는 곳 */
const SYSTEMIC: Record<string, boolean> = {
  좌심실: true,
  우심방: true,
  대동맥: true,
  폐동맥: false,
  대정맥: true,
};
/** 건강한 사람의 세뇨관에서 모두 재흡수되는가 */
const FULL_REABSORB: Record<string, boolean> = {
  포도당: true,
  아미노산: true,
  요소: false,
  물: false,
  단백질: false,
};
const DIGEST_PATH = ["입", "식도", "위", "소장", "대장"];
const AIR_PATH = ["코", "기관", "기관지", "폐포"];
const URINE_PATH = ["콩팥", "오줌관", "방광", "요도"];
const BODY_LOOP = ["좌심실", "대동맥", "온몸의 모세 혈관", "대정맥", "우심방"];
const LUNG_LOOP = ["우심실", "폐동맥", "폐의 모세 혈관", "폐정맥", "좌심방"];

const NODES = [
  "s.m2.animal.digest",
  "s.m2.animal.circulate",
  "s.m2.animal.breathe",
  "s.m2.animal.excrete",
];
const problems = unitProblems(NODES, "s.m2.ut.animal");
const Dg = "s.m2.animal.digest/",
  Ci = "s.m2.animal.circulate/",
  Br = "s.m2.animal.breathe/",
  Ex = "s.m2.animal.excrete/";
const get = (id: string) => problems.get(id) ?? bad(id);

describe("동물과 에너지 정답 (개념 노드와 단원 평가)", () => {
  it("기록표는 모형과 맞는다: 침 실험, 혈관, 들숨·날숨, 오줌 성분", () => {
    const s = get(Dg + "r1");
    for (const t of names(s)) {
      const on = active(at(s)(PUT, t));
      expect(at(s)(IODINE, t), t).toBe(on ? "변화 없음" : "청람색");
      expect(at(s)(BENEDICT, t), t).toBe(on ? "황적색" : "변화 없음");
    }
    const v = get(Ci + "r1");
    const lv = (row: string) => (c: string) => LEVEL[at(v)(row, c)];
    expect(lv("혈압")("동맥")).toBeGreaterThan(lv("혈압")("모세 혈관"));
    expect(lv("혈압")("모세 혈관")).toBeGreaterThan(lv("혈압")("정맥"));
    expect(lv("혈액이 흐르는 빠르기")("모세 혈관")).toBe(1);
    const a = get(Br + "r1");
    expect(num(a)(IN, "질소")).toBe(num(a)(OUT, "질소"));
    expect(num(a)(OUT, "산소")).toBeLessThan(num(a)(IN, "산소"));
    expect(num(a)(OUT, "이산화 탄소")).toBeGreaterThan(
      num(a)(IN, "이산화 탄소"),
    );
    const u = get(Ex + "r1");
    expect(num(u)("단백질", "여과액")).toBe(0);
    expect(num(u)("포도당", "여과액")).toBe(num(u)("포도당", "혈장"));
    expect(num(u)("포도당", "오줌")).toBe(0);
    expect(num(u)("요소", "오줌")).toBeGreaterThan(num(u)("요소", "여과액"));
  });

  it("기록표 다시 읽기, 지문의 수로 다시 계산, 사실 표, 정답 글", () => {
    checkUnit(problems, {
      numbers: {
        "r1-09": (s) => n(s)[0] * n(s)[2],
        "r1-13": (s) => n(s)[0] - n(s)[1],
        "r1-22": (s) => (n(s)[0] * n(s)[1]) / 100,
        "r1-23": (s) => r6(n(s)[0] - n(s)[1]),
        "r1-24": (s) => r6(n(s)[2] / n(s)[0]),
        "r1-25": (s) => (n(s)[1] * n(s)[2] * (n(s)[3] - n(s)[4])) / 100,
        "r2-09": (s) => n(s)[0] * n(s)[2],
        "r2-13": (s) => r6(n(s)[1] / n(s)[0]),
        "r2-22": (s) => r6((n(s)[1] * n(s)[2] * 1000) / n(s)[0]),
        "r2-23": (s) => (n(s)[0] * n(s)[1]) / 100,
        "r2-24": (s) => (n(s)[4] * n(s)[5]) / (n(s)[1] * n(s)[2]),
        "r2-25": (s) => (n(s)[0] / n(s)[2]) * 60,
        "r3-09": (s) => n(s)[1] * n(s)[2],
        "r3-13": (s) => r6(n(s)[3] / n(s)[1]),
        "r3-22": (s) => (n(s)[0] * n(s)[1]) / 100,
        "r3-23": (s) => r6((n(s)[0] * (100 - n(s)[1])) / 100),
        "r3-24": (s) => r6(((n(s)[1] * n(s)[2] * n(s)[3]) / 100) * 60),
        "r3-25": (s) => (n(s)[0] * n(s)[3] * 60 * n(s)[1]) / 1000,
        [Ex + "g4-1"]: (s) => r6(n(s)[0] - n(s)[1]),
        [Ex + "g4-2"]: (s) => r6(((n(s)[0] - n(s)[1]) / n(s)[0]) * 100),
      },
      facts: {
        // 침 실험 기록표
        [Dg + "r1"]: (_s, p) =>
          only(optsOf(p), one(colsWhere(p, IODINE, (x) => x === "변화 없음"))),
        [Dg + "g1-1"]: (_s, p) =>
          only(
            optsOf(p),
            colsWhere(p, IODINE, (x) => x === "청람색").join("와 "),
          ),
        [Dg + "g1-3"]: (_s, p) =>
          only(optsOf(p), one(colsWhere(p, BENEDICT, (x) => x === "황적색"))),
        // 혈관 기록표
        [Ci + "r1"]: (_s, p) =>
          only(optsOf(p), one(colsWhere(p, "혈압", (x) => x === "가장 높음"))),
        [Ci + "r2"]: (_s, p) =>
          only(
            optsOf(p),
            one(colsWhere(p, "혈액이 흐르는 빠르기", (x) => x === "가장 느림")),
          ),
        [Ci + "g1-1"]: (_s, p) =>
          only(
            optsOf(p),
            one(colsWhere(p, "혈관 벽", (x) => x === "아주 얇음")),
          ),
        [Ci + "g1-3"]: (_s, p) =>
          only(optsOf(p), one(colsWhere(p, "혈압", (x) => x === "가장 낮음"))),
        [Ci + "g3-1"]: (_s, p) =>
          only(optsOf(p), one(colsWhere(p, "혈압", (x) => x === "가장 높음"))),
        // 들숨·날숨 기록표
        [Br + "r1"]: (_s, p) => num(p)(OUT, "산소"),
        [Br + "r2"]: (_s, p) =>
          only(
            optsOf(p),
            one(names(p).filter((g) => num(p)(OUT, g) > num(p)(IN, g))),
          ),
        [Br + "a3"]: (_s, p) => num(p)(IN, "산소") - num(p)(OUT, "산소"),
        [Br + "g1-1"]: (_s, p) => num(p)(IN, "산소"),
        [Br + "g1-2"]: (_s, p) =>
          r6(num(p)(OUT, "이산화 탄소") / num(p)(IN, "이산화 탄소")),
        [Br + "g2-1"]: (s, p) => (n(s)[0] * num(p)(IN, "산소")) / 100,
        [Br + "g2-2"]: (s, p) => (n(s)[0] * num(p)(OUT, "이산화 탄소")) / 100,
        [Br + "g2-3"]: (s, p) =>
          (n(s)[1] * n(s)[2] * (num(p)(IN, "산소") - num(p)(OUT, "산소"))) /
          100,
        // 오줌 성분 기록표
        [Ex + "r1"]: (_s, p) =>
          only(optsOf(p), one(rowsWhere(p, (x) => num(p)(x, "여과액") === 0))),
        [Ex + "r2"]: (_s, p) =>
          only(
            optsOf(p),
            one(
              rowsWhere(
                p,
                (x) => num(p)(x, "여과액") > 0 && num(p)(x, "오줌") === 0,
              ),
            ),
          ),
        [Ex + "r3"]: (_s, p) =>
          r6(num(p)("요소", "오줌") / num(p)("요소", "혈장")),
        [Ex + "g1-1"]: (_s, p) => num(p)("요소", "오줌"),
        [Ex + "g1-2"]: (_s, p) =>
          only(
            optsOf(p),
            rowsWhere(p, (x) => num(p)(x, "혈장") === num(p)(x, "여과액")).join(
              "과 ",
            ),
          ),
        [Ex + "g2-2"]: (_s, p) =>
          only(
            optsOf(p),
            one(rowsWhere(p, (x) => num(p)(x, "오줌") > num(p)(x, "여과액"))),
          ),
        [Ex + "g2-3"]: (s, p) => r6((num(p)("요소", "여과액") * n(s)[2]) / 100),
        [Ex + "g4-3"]: (s, p) =>
          r6((num(p)("포도당", "혈장") * n(s)[2] * 1000) / 100),
        // 짝짓기
        [Dg + "g1-2"]: (_s, p) => pairs(leftOf(p), look(TEST_COLOR)),
        [Ci + "g1-2"]: (_s, p) => pairs(leftOf(p), look(BLOOD)),
        [Br + "g1-3"]: (_s, p) => pairs(leftOf(p), look(BELL_JAR)),
        [Ex + "g1-3"]: (_s, p) => pairs(leftOf(p), look(NEPHRON)),
        "r1-08": (_s, p) => pairs(leftOf(p), look(ENZYME)),
        "r2-08": (_s, p) => pairs(leftOf(p), look(VESSEL)),
        "r3-08": (_s, p) => pairs(leftOf(p), look(SYSTEM)),
        // 모두 고르기
        "r1-21": (s) => pick(circled(s), fact(FILTERED)),
        "r2-21": (s) => pick(circled(s), fact(SYSTEMIC)),
        "r3-21": (s) => pick(circled(s), fact(FULL_REABSORB)),
        // 순서
        "r1-12": (_s, p) => sortBy(itemsOf(p), idx(DIGEST_PATH)),
        "r2-12": (_s, p) => sortBy(itemsOf(p), idx(AIR_PATH)),
        "r3-12": (_s, p) => sortBy(itemsOf(p), idx(URINE_PATH)),
        [Ci + "g2-1"]: (_s, p) => sortBy(itemsOf(p), idx(BODY_LOOP)),
        [Ci + "g2-2"]: (_s, p) => sortBy(itemsOf(p), idx(LUNG_LOOP)),
      },
      key: {
        [Br + "c1"]: ["코 → 기관 → 기관지 → 폐포"],
        [Br + "c2"]: ["산소"],
        [Br + "c3"]: ["공기와 닿는 표면적이 넓어 기체 교환이 잘 된다"],
        [Br + "p1"]: ["내려간다"],
        [Br + "p2"]: ["흉강이 넓어지며 폐 속 압력이 낮아져 공기가 들어와서"],
        [Br + "r3"]: ["몸에서 질소를 쓰거나 만들지 않아서"],
        [Br + "a1"]: ["날숨에 이산화 탄소가 많아서"],
        [Br + "a2"]: ["인공호흡으로 숨을 불어넣어 줄 수 있다"],
        [Br + "a4"]: ["갈비뼈는 내려가고 가로막은 올라간다"],
        [Br + "a5"]: ["혈액 속 이산화 탄소 농도가 폐포보다 높아서"],
        [Br + "d1"]: ["영양소를 분해해 에너지를 얻는다"],
        [Br + "d2"]: ["세포 → 혈액 → 폐포 → 날숨"],
        [Br + "g3-1"]: ["작아진다"],
        [Br + "g3-2"]: ["숨쉬기가 어려워진다"],
        [Br + "g3-3"]: ["산소가 많아지고 이산화 탄소가 적어졌다"],
        [Ci + "c1"]: ["동맥"],
        [Ci + "c2"]: ["판막"],
        [Ci + "c3"]: ["심실"],
        [Ci + "p1"]: ["적혈구"],
        [Ci + "p2"]: ["좌심방"],
        [Ci + "r3"]: ["벽이 아주 얇고 혈액이 느리게 흘러서"],
        [Ci + "a1"]: ["좌심실"],
        [Ci + "a2"]: ["혈소판"],
        [Ci + "a3"]: ["정맥에 판막이 있어서"],
        [Ci + "a4"]: ["이산화 탄소가 많은 혈액이 폐로 간다"],
        [Ci + "a5"]: ["백혈구"],
        [Ci + "d1"]: ["산소가 많은 혈액"],
        [Ci + "d2"]: ["혈액이 심장에서 나가는지 들어오는지"],
        [Ci + "g2-3"]: ["우심방"],
        [Ci + "g3-2"]: ["폐정맥"],
        [Ci + "g3-3"]: ["온몸으로 혈액을 보내려면 더 큰 힘이 필요해서"],
        [Dg + "c1"]: ["탄수화물, 단백질, 지방"],
        [Dg + "c2"]: ["뷰렛 용액, 보라색"],
        [Dg + "c3"]: ["가열한다"],
        [Dg + "p1"]: ["입"],
        [Dg + "p2"]: ["소화 효소는 없지만 지방의 소화를 돕는다"],
        [Dg + "r2"]: ["녹말이 분해되어 당이 생겼다"],
        [Dg + "r3"]: ["끓여서 침 속 소화 효소가 제 기능을 잃어서"],
        [Dg + "a1"]: ["위"],
        [Dg + "a2"]: ["소장의 융털"],
        [Dg + "a3"]: ["융털의 모세 혈관"],
        [Dg + "a4"]: ["녹말 용액만으로는 변화가 없음을 비교하려고"],
        [Dg + "a5"]: ["지방"],
        [Dg + "d1"]: ["지방"],
        [Dg + "d2"]: ["사람의 몸 온도와 비슷하게 하려고"],
        [Dg + "g2-1"]: ["A와 B"],
        [Dg + "g2-2"]: ["B와 C"],
        [Dg + "g2-3"]: ["청람색이 남는다"],
        [Dg + "g3-1"]: ["기름진 고기"],
        [Dg + "g3-2"]: [
          "입에서 엿당으로 분해되기 시작한다",
          "소장에서 포도당으로 분해된다",
          "융털의 모세 혈관으로 흡수된다",
        ],
        [Dg + "g3-3"]: ["위에는 녹말을 분해하는 효소가 없어서"],
        [Ex + "c1"]: ["간"],
        [Ex + "c2"]: ["콩팥"],
        [Ex + "c3"]: ["콩팥 → 오줌관 → 방광 → 요도"],
        [Ex + "p1"]: ["단백질"],
        [Ex + "p2"]: ["세뇨관에서 모두 재흡수되어서"],
        [Ex + "a1"]: ["사구체"],
        [Ex + "a2"]: ["물이 세뇨관에서 많이 재흡수되어서"],
        [Ex + "a3"]: ["세뇨관에서 물이 더 많이 재흡수되어서"],
        [Ex + "a4"]: ["호흡계"],
        [Ex + "a5"]: ["순환계"],
        [Ex + "d1"]: ["호흡계"],
        [Ex + "d2"]: ["세포가 에너지를 얻고 생명 활동을 하게 하려고"],
        [Ex + "g2-1"]: ["세뇨관의 재흡수"],
        [Ex + "g3-1"]: [
          "소장에서 아미노산으로 흡수된다",
          "세포에서 분해되며 암모니아가 생긴다",
          "간에서 요소로 바뀐다",
          "콩팥에서 걸러져 오줌으로 나간다",
        ],
        [Ex + "g3-2"]: ["요소"],
        [Ex + "g3-3"]: ["날숨과 오줌, 땀"],
        "r1-01": ["바이타민"],
        "r1-02": ["아밀레이스"],
        "r1-03": ["정맥"],
        "r1-04": ["혈소판"],
        "r1-05": ["폐포"],
        "r1-06": ["방광"],
        "r1-07": ["황적색"],
        "r1-10": ["좌심실"],
        "r1-11": ["낮아진다"],
        "r1-14": ["요소"],
        "r1-15": ["융털의 암죽관"],
        "r1-16": ["침이 녹말을 분해하는지 확인하려고"],
        "r1-17": ["폐정맥, 폐에서 산소를 받은 뒤라서"],
        "r1-18": ["병 속 압력이 낮아져 공기가 들어와서"],
        "r1-19": ["요소"],
        "r1-20": ["세포에 산소와 영양소를 더 많이 보내려고"],
        "r2-01": ["뷰렛 용액"],
        "r2-02": ["펩신"],
        "r2-03": ["모세 혈관"],
        "r2-04": ["백혈구"],
        "r2-05": ["갈비뼈와 가로막"],
        "r2-06": ["간"],
        "r2-07": ["소장"],
        "r2-10": ["우심실"],
        "r2-11": ["올라간다"],
        "r2-14": ["포도당"],
        "r2-15": ["펩신"],
        "r2-16": ["청람색이 나타난다"],
        "r2-17": ["혈압이 높고 벽이 두껍다"],
        "r2-18": ["산소가 많고 이산화 탄소가 적다"],
        "r2-19": ["사구체"],
        "r2-20": ["세포가 에너지를 얻는 세포 호흡"],
        "r3-01": ["수단 Ⅲ 용액, 선홍색"],
        "r3-02": ["쓸개즙"],
        "r3-03": ["심방"],
        "r3-04": ["적혈구"],
        "r3-05": ["기체 교환 표면적이 넓다"],
        "r3-06": ["사구체"],
        "r3-07": ["산소"],
        "r3-10": ["우심방"],
        "r3-11": ["올라간다"],
        "r3-14": ["위"],
        "r3-15": ["혈압이 낮아 혈액이 거꾸로 흐르는 것을 막으려고"],
        "r3-16": ["지방"],
        "r3-17": ["온몸으로 혈액을 보내야 해서"],
        "r3-18": ["날숨에도 산소가 들어 있어서"],
        "r3-19": ["세뇨관에서 물을 더 많이 재흡수해서"],
        "r3-20": ["모세 혈관 → 심장 → 대동맥 → 다리의 모세 혈관"],
      },
    });
  });
});
