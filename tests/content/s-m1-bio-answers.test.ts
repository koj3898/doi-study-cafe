import { describe, it } from "vitest";
import type { Problem } from "@/lib/content/types";
import { checkUnit, circled, nums, pick, sum, unitProblems } from "./science-key";

/**
 * 중1 생물의 구성과 다양성 (T133) 정답 검증.
 * 기록표 문제는 그림 속 표(현미경 배율과 시야, 기관계와 기관, 두 지역 식물 조사, 생태 통로 횟수)에서 다시 읽고,
 * 배율(접안 × 대물), 세포 길이(시야 지름 ÷ 세포 수), 비율·합은 지문의 수로 다시 계산한다.
 * 세포 구조·구성 단계·5계·감소 원인과 보전 방법은 사실 표로 다시 만든다.
 * 사실 표는 2022 개정 중학교 과학 「생물의 구성과 다양성」과 과학1 교과서 내용(세포소기관, 구성 단계, 5계, 종의 뜻)으로 검토했다.
 */
const n = nums;
const r2 = (x: number) => Math.round(x * 100) / 100;
const pct = (part: number, whole: number) => r2((part / whole) * 100);
type Table = { caption: string; headers: string[]; rows: string[][] };
const cfg = (p: Problem) => p.visual?.config as Table;
const rowOf = (p: Problem, name = cfg(p).rows[0][0]) => cfg(p).rows.find((r) => r[0] === name)!.slice(1);
const numRow = (p: Problem, name?: string) => rowOf(p, name).map(Number);
const col = (p: Problem, name: string, rowName?: string) => numRow(p, rowName)[cfg(p).headers.indexOf(name) - 1];
const headerAt = (p: Problem, i: number) => cfg(p).headers[i + 1];
/** 기관계 표: 칸마다 쉼표로 적힌 기관 */
const organsIn = (p: Problem) => rowOf(p).map((c) => c.split(",").map((x) => x.trim()));
const systemOf = (p: Problem, organ: string) => [headerAt(p, organsIn(p).findIndex((xs) => xs.includes(organ)))];

/** 동물 세포와 식물 세포에 모두 있는 것 / 식물 세포에만 있는 것 */
const CELL_BOTH: Record<string, boolean> = { 핵: true, 세포막: true, 마이토콘드리아: true, 세포질: true, 세포벽: false, 엽록체: false };
const ORGANELLE_JOB: Record<string, string> = { 핵: "유전 물질이 있어 생명 활동을 조절한다", 세포막: "물질이 드나드는 것을 조절한다", 마이토콘드리아: "에너지를 만든다" };
const ORGANELLE_JOB_NODE: Record<string, string> = { 핵: "생명 활동을 조절한다", 엽록체: "광합성으로 양분을 만든다", 세포벽: "세포를 보호하고 모양을 유지한다" };
/** 구성 단계 */
const LEVEL_OF: Record<string, string> = { "신경 세포": "세포", "근육 조직": "조직", 심장: "기관", 위: "기관", 폐: "기관", 소화계: "기관계" };
const isOrgan = (x: string) => { if (x in LEVEL_OF) return LEVEL_OF[x] === "기관"; throw new Error(`사실 표에 없는 항목: ${x}`); };
const TISSUE_SYSTEM: Record<string, string> = { "표피 조직계": "식물의 겉을 싸서 보호한다", "관다발 조직계": "물과 양분이 이동하는 통로이다", "기본 조직계": "광합성을 하거나 양분을 저장한다" };
/** 산소가 폐에서 근육 세포까지 가는 길에 직접 관여하는 기관계 */
const OXYGEN_PATH = new Set(["호흡계", "순환계"]);
/** 5계 */
const KINGDOM_OF: Record<string, string> = { 대장균: "원핵생물계", 짚신벌레: "원생생물계", 버섯: "균계", 곰팡이: "균계", 효모: "균계", 고사리: "식물계", 참새: "동물계" };
const isFungus = (x: string) => { if (x in KINGDOM_OF) return KINGDOM_OF[x] === "균계"; throw new Error(`사실 표에 없는 생물: ${x}`); };
/** 분류 단계 번호와, 두 생물이 처음 같아지는 단계 (호랑이·사자는 Panthera 속, 고양이는 같은 고양잇과) */
const RANK = ["종", "속", "과", "목", "강", "문", "계"];
const FIRST_SHARED: Record<string, string> = { "호랑이-사자": "속", "호랑이-고양이": "과" };
/** 생물다양성 감소 원인과 보전 */
const THREAT: Record<string, boolean> = { "서식지 파괴": true, 남획: true, "외래종 유입": true, "보호 구역 지정": false, "종자 은행 운영": false };
const THREAT_FIX: Record<string, string> = { "서식지 파괴": "보호 구역 정하기", 남획: "잡는 시기와 양 정하기", "외래종 유입": "생태계 교란 생물 관리하기" };
const CONSERVE_JOB: Record<string, string> = { "보호 구역": "서식지를 법으로 지킨다", "생태 통로": "끊긴 서식지를 잇는다", "종자 은행": "씨앗을 저장한다" };
const fact = (table: Record<string, boolean>) => (x: string) => { if (x in table) return table[x]; throw new Error(`사실 표에 없는 항목: ${x}`); };
const pairs = (keys: string[], table: Record<string, string>) => keys.map((k) => [k, table[k]]);

const NODES = ["s.m1.bio.cell", "s.m1.bio.level", "s.m1.bio.classify", "s.m1.bio.conserve"];
const problems = unitProblems(NODES, "s.m1.ut.bio");
const Ce = "s.m1.bio.cell/", Lv = "s.m1.bio.level/", Cl = "s.m1.bio.classify/", Co = "s.m1.bio.conserve/";
const A_ROW = "A 지역(개체)", B_ROW = "B 지역(개체)";
const kinds = (p: Problem, r: string) => numRow(p, r).filter((x) => x > 0).length;

describe("생물의 구성과 다양성 정답 (개념 노드와 단원 평가)", () => {
  it("기록표 다시 읽기, 배율·세포 길이·비율 다시 계산, 사실 표, 정답 글", () => {
    checkUnit(problems, {
      numbers: {
        // 배율 = 접안렌즈 × 대물렌즈
        [Ce + "r1"]: (s) => n(s)[0] * n(s)[1],
        [Ce + "g1-2"]: (s) => n(s)[0] * n(s)[1],
        "r1-09": (s) => n(s)[0] * n(s)[1],
        "r2-09": (s) => n(s)[0] * n(s)[1],
        "r3-09": (s) => n(s)[0] * n(s)[1],
        // 세포 길이 = 시야 지름 ÷ 세포 수 (100배, 1.6 mm, 4개)
        "r1-17": (s) => r2(n(s)[1] / n(s)[2]),
        "r2-17": (s) => r2(n(s)[1] / n(s)[2]),
        "r3-17": (s) => r2(n(s)[1] / n(s)[2]),
        // 배율 × 시야 지름 = 일정 (40배 4 mm → 160배)
        "r1-25": (s) => r2((n(s)[0] * n(s)[1]) / n(s)[2]),
        // 100배 1.6 mm, 세포 0.08 mm, 400배
        "r3-25": (s) => r2(n(s)[1] / n(s)[2]) - r2((n(s)[1] * n(s)[0]) / n(s)[3] / n(s)[2]),
        "r1-14": (s) => pct(n(s)[1], n(s)[0]),
        "r1-20": (s) => n(s)[0] + n(s)[1] - n(s)[2],
        "r1-23": (s) => pct(n(s)[1], n(s)[0]),
        "r2-14": (s) => pct(n(s)[1], n(s)[0]),
        // 1년 40마리, 1년 14마리
        "r2-20": (s) => pct(n(s)[1] - n(s)[3], n(s)[1]),
        "r2-23": (s) => n(s)[0] * n(s)[1] + n(s)[2] * n(s)[3],
        // 4종: 12, 9, 6, 3
        "r2-25": (s) => pct(Math.max(...n(s).slice(1)), sum(n(s).slice(1))),
        "r3-14": (s) => pct(n(s)[1], n(s)[0]),
        "r3-20": (s) => n(s)[1] / n(s)[0],
        "r3-23": (s) => (n(s)[0] * n(s)[1]) / 100,
        [Co + "g3-1"]: (s) => pct(n(s)[0] - n(s)[1], n(s)[0]),
        [Cl + "g4-1"]: () => RANK.indexOf(FIRST_SHARED["호랑이-사자"]) + 1 + RANK.indexOf(FIRST_SHARED["호랑이-고양이"]) + 1,
      },
      facts: {
        // 현미경 배율과 시야 기록표
        [Ce + "r2"]: (_s, p) => r2(col(p, "40배") / col(p, "400배")),
        [Ce + "a4"]: (s, p) => r2(col(p, "100배") / n(s)[1]),
        [Ce + "g1-3"]: (_s, p) => [numRow(p).every((x, i, xs) => i === 0 || x < xs[i - 1]) ? "작아진다" : "커진다"],
        [Ce + "g3-1"]: (s, p) => r2(col(p, "400배") / n(s)[1]),
        [Ce + "g3-2"]: (s, p) => r2(col(p, "40배") / n(s)[0]),
        // 기관계 기록표
        [Lv + "r1"]: (_s, p) => systemOf(p, "심장"),
        [Lv + "r2"]: (_s, p) => organsIn(p).flat().length,
        [Lv + "g1-3"]: (_s, p) => systemOf(p, "폐"),
        [Lv + "g3-3"]: (s, p) => organsIn(p).filter((xs) => xs.length >= n(s)[0]).length,
        // 두 지역 식물 기록표
        [Cl + "r1"]: (_s, p) => sum(numRow(p, A_ROW)),
        [Cl + "r2"]: (_s, p) => kinds(p, B_ROW),
        [Cl + "r3"]: (_s, p) => [kinds(p, A_ROW) > kinds(p, B_ROW) ? "A 지역" : "B 지역"],
        [Cl + "a4"]: (_s, p) => pct(col(p, "소나무", B_ROW), sum(numRow(p, B_ROW))),
        [Cl + "g1-2"]: (_s, p) => pct(col(p, "소나무", A_ROW) + col(p, "참나무", A_ROW), sum(numRow(p, A_ROW))),
        [Cl + "g3-1"]: (_s, p) => numRow(p, A_ROW).filter((x, i) => x > 0 || numRow(p, B_ROW)[i] > 0).length,
        // 생태 통로 기록표
        [Co + "r1"]: (_s, p) => sum(numRow(p)),
        [Co + "r2"]: (_s, p) => pct(col(p, "고라니"), sum(numRow(p))),
        [Co + "a4"]: (_s, p) => col(p, "너구리") - col(p, "삵"),
        [Co + "g1-2"]: (_s, p) => pct(col(p, "고라니") + col(p, "너구리"), sum(numRow(p))),
        [Co + "g1-3"]: (_s, p) => [headerAt(p, numRow(p).indexOf(Math.min(...numRow(p))))],
        [Co + "g3-2"]: (s, p) => col(p, "고라니") * n(s)[1],
        // 사실 표
        [Lv + "g1-2"]: (s) => pick(circled(s), isOrgan),
        [Lv + "g3-2"]: (s) => pick(circled(s), (x) => OXYGEN_PATH.has(x)),
        "r1-21": (s) => pick(circled(s), fact(CELL_BOTH)),
        "r2-21": (s) => pick(circled(s), fact(THREAT)),
        "r3-21": (s) => pick(circled(s), isFungus),
        [Ce + "g1-1"]: () => pairs(["핵", "엽록체", "세포벽"], ORGANELLE_JOB_NODE),
        "r1-08": () => pairs(["세포막", "마이토콘드리아", "핵"], ORGANELLE_JOB),
        [Lv + "g1-1"]: () => pairs(["신경 세포", "근육 조직", "심장"], LEVEL_OF),
        [Lv + "a5"]: () => pairs(["표피 조직계", "관다발 조직계", "기본 조직계"], TISSUE_SYSTEM),
        [Cl + "g1-1"]: () => [["원핵생물계", "대장균"], ["균계", "버섯"], ["동물계", "참새"]].map(([k, v]) => { if (KINGDOM_OF[v] !== k) throw new Error(v); return [k, v]; }),
        "r2-08": () => pairs(["짚신벌레", "고사리", "곰팡이"], KINGDOM_OF),
        [Co + "g1-1"]: () => pairs(["서식지 파괴", "남획", "외래종 유입"], THREAT_FIX),
        "r3-08": () => pairs(["보호 구역", "생태 통로", "종자 은행"], CONSERVE_JOB),
      },
      key: {
      [Ce + "c1"]: ["핵"],
      [Ce + "c2"]: ["마이토콘드리아"],
      [Ce + "c3"]: ["세포막"],
      [Ce + "p1"]: ["엽록체, 세포벽"],
      [Ce + "p2"]: ["세포를 보호하고 모양을 일정하게 유지한다"],
      [Ce + "r3"]: ["핵을 붉게 물들여 잘 보이게 하려고"],
      [Ce + "a1"]: ["식물의 잎 세포"],
      [Ce + "a2"]: ["단세포 생물"],
      [Ce + "a3"]: ["몸을 이루는 세포의 수가 달라서"],
      [Ce + "a5"]: ["마이토콘드리아"],
      [Ce + "d1"]: ["핵막으로 싸인 핵이 없다"],
      [Ce + "d2"]: ["핵막으로 싸인 핵이 있는지"],
      [Ce + "g2-1"]: ["동물 세포라서 세포벽이 없다"],
      [Ce + "g2-2"]: ["받침유리 위에 양파 표피를 펴 놓는다", "아세트산 카민 용액을 떨어뜨린다", "덮개유리를 덮는다"],
      [Ce + "g2-3"]: ["핵, 세포막, 마이토콘드리아"],
      [Ce + "g3-3"]: ["줄어든다"],
      [Lv + "c1"]: ["조직"],
      [Lv + "c2"]: ["기관"],
      [Lv + "c3"]: ["기관계"],
      [Lv + "p1"]: ["조직계"],
      [Lv + "p2"]: ["세포", "조직", "기관", "기관계", "개체"],
      [Lv + "r3"]: ["노폐물을 걸러 오줌으로 내보낸다"],
      [Lv + "a1"]: ["기관"],
      [Lv + "a2"]: ["기관"],
      [Lv + "a3"]: ["씨를 만들어 자손을 퍼뜨리는 일을 해서"],
      [Lv + "a4"]: ["기관계"],
      [Lv + "d1"]: ["순환계"],
      [Lv + "d2"]: ["호흡계와 순환계가 함께 일한다"],
      [Lv + "g2-1"]: ["세포", "조직", "조직계", "기관", "개체"],
      [Lv + "g2-2"]: ["동물에는 기관계가, 식물에는 조직계가 있다"],
      [Lv + "g2-3"]: ["관다발 조직계"],
      [Lv + "g3-1"]: ["노폐물"],
      [Cl + "c1"]: ["유전적 다양성"],
      [Cl + "c2"]: ["생태계 다양성"],
      [Cl + "c3"]: ["종 다양성"],
      [Cl + "p1"]: ["속", "과", "목", "강", "문", "계"],
      [Cl + "p2"]: ["둘 사이에서 태어난 노새가 생식 능력이 없어서"],
      [Cl + "a1"]: ["버섯과 곰팡이"],
      [Cl + "a2"]: ["환경에 알맞은 변이를 가진 개체가 살아남아 자손을 남기면서 오랜 시간이 지나 다양한 생물이 나타날 수 있다"],
      [Cl + "a3"]: ["엽록체가 없어 광합성을 하지 못하고 다른 생물을 분해해 양분을 얻어서"],
      [Cl + "a5"]: ["사자"],
      [Cl + "d1"]: ["나라마다 다른 생물 이름 대신 세계 공통의 이름으로 부르려고"],
      [Cl + "d2"]: ["C 지역"],
      [Cl + "g1-3"]: ["식물계"],
      [Cl + "g2-1"]: ["광합성을 하는가?"],
      [Cl + "g2-2"]: ["대장균"],
      [Cl + "g2-3"]: ["강"],
      [Cl + "g3-2"]: ["식물 대부분이 소나무라 생태계가 크게 흔들린다"],
      [Cl + "g3-3"]: ["새로운 병이 돌아도 살아남는 개체가 있을 수 있다"],
      [Cl + "g4-2"]: ["균계"],
      [Cl + "g4-3"]: ["자연 상태에서 짝짓기해 생식 능력이 있는 자손을 낳는지 확인한다"],
      [Co + "c1"]: ["먹이 그물이 복잡해 한 생물이 줄어도 다른 먹이를 먹을 수 있어서"],
      [Co + "c2"]: ["의약품의 원료"],
      [Co + "c3"]: ["서식지 파괴"],
      [Co + "p1"]: ["생태 통로"],
      [Co + "p2"]: ["천적이 없어 크게 늘어나 토종 생물을 잡아먹거나 서식지를 차지해서"],
      [Co + "r3"]: ["여러 종류의 동물이 생태 통로를 이용해 도로를 건넜다"],
      [Co + "a1"]: ["토종 생물을 잡아먹거나 서식지를 빼앗아서"],
      [Co + "a2"]: ["잡을 수 있는 시기와 크기, 양을 정해 지킨다"],
      [Co + "a3"]: ["토종 생물이 사라지면 오히려 생물다양성이 줄 수 있다"],
      [Co + "a5"]: ["사라질 수 있는 식물의 씨앗을 보존해 나중에 다시 기를 수 있게 한다"],
      [Co + "d1"]: ["철새가 여러 나라를 오가며 살아서"],
      [Co + "d2"]: ["키우던 외래 동물을 자연에 함부로 놓아주지 않는다"],
      [Co + "g2-1"]: ["개구리"],
      [Co + "g2-2"]: ["먹이를 찾거나 짝을 만나기 어려워지고 도로에서 다칠 수 있다"],
      [Co + "g2-3"]: ["줄어든다"],
      [Co + "g3-3"]: ["그 지역에 사는 삵의 수가 원래 적을 수 있어서"],
      "r1-01": ["세포"],
      "r1-02": ["엽록체"],
      "r1-03": ["기관계"],
      "r1-04": ["종"],
      "r1-05": ["균계"],
      "r1-06": ["서식지 파괴"],
      "r1-07": ["유전적 다양성"],
      "r1-10": ["세포벽"],
      "r1-11": ["개체", "기관", "조직계", "조직"],
      "r1-12": ["말과 당나귀는 서로 다른 종이다"],
      "r1-13": ["짚신벌레"],
      "r1-15": ["생태 통로"],
      "r1-16": ["세포벽이 있어서"],
      "r1-18": ["혈액 속 노폐물을 걸러 내는 일"],
      "r1-19": ["광합성을 하는지"],
      "r1-22": ["반드시 같은 과에 속한다"],
      "r1-24": ["원생생물계"],
      "r2-01": ["세포막"],
      "r2-02": ["세포벽"],
      "r2-03": ["기관"],
      "r2-04": ["대장균"],
      "r2-05": ["목"],
      "r2-06": ["식량과 의약품의 원료를 얻는다"],
      "r2-07": ["종 다양성"],
      "r2-10": ["아세트산 카민 용액"],
      "r2-11": ["개체", "기관계", "기관", "조직", "세포"],
      "r2-12": ["꽃"],
      "r2-13": ["같은 목에도 속한다"],
      "r2-15": ["새로운 곳에 천적이 없어서"],
      "r2-16": ["호흡계와 순환계"],
      "r2-18": ["환경 변화나 병에 견디는 품종을 찾을 수 있어서"],
      "r2-19": ["죽은 생물을 분해해 물질이 다시 쓰이게 한다"],
      "r2-22": ["조리개를 열거나 빛의 양을 늘린다"],
      "r2-24": ["원핵생물계에 속한다"],
      "r3-01": ["마이토콘드리아"],
      "r3-02": ["식물 세포"],
      "r3-03": ["조직"],
      "r3-04": ["자연 상태에서 짝짓기해 생식 능력이 있는 자손을 낳는 무리"],
      "r3-05": ["동물계"],
      "r3-06": ["종자 은행"],
      "r3-07": ["생태계 다양성"],
      "r3-10": ["메틸렌 블루 용액"],
      "r3-11": ["속", "과", "강", "계"],
      "r3-12": ["꽃, 열매"],
      "r3-13": ["개와 늑대는 같은 종으로 볼 수 있다"],
      "r3-15": ["남획"],
      "r3-16": ["여러 세포가 일을 나누어 맡아 복잡한 생명 활동을 할 수 있다"],
      "r3-18": ["외래 물고기를 관리하고 토종 물고기의 서식지를 보호한다"],
      "r3-19": ["핵과 세포벽이 있고 광합성을 하지 않는다"],
      "r3-22": ["A와 C"],
      "r3-24": ["유전적 다양성이 낮으면 환경 변화나 병에 약하다"],
      },
    });
  });
});
