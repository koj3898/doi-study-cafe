import { describe, it } from "vitest";
import type { Problem } from "@/lib/content/types";
import { checkUnit, circled, nums, pick, unitProblems } from "./science-key";

/**
 * 중1 물질의 상태 변화 (T135) 정답 검증.
 * 기록표 문제는 그림 속 표(온도에 따른 잉크 확산 시간, 상태에 따른 물 1 g의 부피, 상태 변화 전후 질량·부피, 얼음 가열 곡선)에서 다시 읽고,
 * 부피(1 g당 부피 × 질량), 질량 보존, 가열 곡선의 구간 길이·기울기·열량(가열기 열 × 시간), 융해·기화 열량을 지문의 수로 다시 계산한다.
 * 현상의 상태 변화 이름, 열에너지 흡수·방출, 실온에서의 상태, 입자 배열은 사실 표로 다시 만든다.
 * 사실 표는 2022 개정 중학교 과학 「물질의 상태 변화」(확산·증발, 세 상태의 입자 배열, 융해·응고·기화·액화·승화, 열에너지 출입) 내용으로 검토했다.
 */
const n = nums;
const r2 = (x: number) => Math.round(x * 100) / 100;
type Table = { caption: string; headers: string[]; rows: string[][] };
const cfg = (p: Problem) => p.visual?.config as Table;
const rowOf = (p: Problem, name = cfg(p).rows[0][0]) => cfg(p).rows.find((r) => r[0] === name)!.slice(1);
const numRow = (p: Problem, name?: string) => rowOf(p, name).map(Number);
const col = (p: Problem, name: string, rowName?: string) => numRow(p, rowName)[cfg(p).headers.indexOf(name) - 1];
const headerAt = (p: Problem, i: number) => cfg(p).headers[i + 1];
const argmax = (p: Problem) => [headerAt(p, numRow(p).indexOf(Math.max(...numRow(p))))];
const argmin = (p: Problem) => [headerAt(p, numRow(p).indexOf(Math.min(...numRow(p))))];

/** 얼음 가열 곡선: 시간 머리글과 온도 줄 */
const times = (p: Problem) => cfg(p).headers.slice(1).map(Number);
const temps = (p: Problem) => numRow(p);
/** 온도가 같은 값으로 이어지는 첫 구간(녹는 동안)과 마지막 구간(끓는 동안) */
const flat = (p: Problem, value: number) => {
  const t = temps(p), idx = t.flatMap((x, i) => (x === value ? [i] : []));
  return { start: times(p)[idx[0]], end: times(p)[idx[idx.length - 1]], first: idx[0], last: idx[idx.length - 1] };
};
const meltT = (p: Problem) => temps(p).find((x, i, xs) => i > 0 && x === xs[i - 1])!;
const boilT = (p: Problem) => Math.max(...temps(p));
const melt = (p: Problem) => flat(p, meltT(p));
const boilStart = (p: Problem) => times(p)[temps(p).indexOf(boilT(p))];
/** 얼음 구간과 물 구간의 1분당 온도 변화 */
const iceRate = (p: Problem) => (temps(p)[melt(p).first] - temps(p)[0]) / (melt(p).start - times(p)[0]);
const waterRate = (p: Problem) => {
  const i = melt(p).last + 1;
  return (temps(p)[i] - meltT(p)) / (times(p)[i] - melt(p).end);
};
/** 확산 시간: 온도가 step °C 오를 때마다 반 */
const halve = (t0: number, temp0: number, temp1: number, step: number) => t0 / 2 ** ((temp1 - temp0) / step);

/** 현상과 상태 변화 */
const SOLID_TO_GAS = "승화(고체→기체)", GAS_TO_SOLID = "승화(기체→고체)";
const PHENO: Record<string, string> = {
  "아이스크림이 녹는다": "융해", "얼음이 녹는다": "융해",
  "고드름이 생긴다": "응고",
  "젖은 수건이 마른다": "기화", "젖은 빨래가 마른다": "기화", "빨래가 마른다": "기화", "젖은 머리카락이 마른다": "기화", "어항 물이 줄어든다": "기화", "끓는 국물이 줄어든다": "기화", "손 소독제가 금방 마른다": "기화",
  "새벽 풀잎에 이슬이 맺힌다": "액화", "새벽에 이슬이 맺힌다": "액화", "이슬이 맺힌다": "액화", "컵 표면에 물방울이 맺힌다": "액화",
  "드라이아이스가 작아진다": SOLID_TO_GAS, "나프탈렌이 작아진다": SOLID_TO_GAS, "동결 건조할 때 음식 속 얼음이 바로 기체가 되어 빠져나간다": SOLID_TO_GAS,
  "유리창에 서리가 생긴다": GAS_TO_SOLID,
  "향수 냄새가 퍼진다": "확산", "국 냄새가 방에 퍼진다": "확산",
};
const change = (x: string) => { if (x in PHENO) return PHENO[x]; throw new Error(`사실 표에 없는 현상: ${x}`); };
/** 입자 사이가 멀어지는 변화는 열 흡수, 가까워지는 변화는 열 방출 */
const ABSORB = new Set(["융해", "기화", SOLID_TO_GAS]);
const RELEASE = new Set(["응고", "액화", GAS_TO_SOLID]);
const CHANGE_NAME: Record<string, string> = { 융해: "융해", 응고: "응고", 기화: "기화", 액화: "액화", "고체가 기체로 되는 승화": SOLID_TO_GAS };
const name = (x: string) => { if (x in CHANGE_NAME) return CHANGE_NAME[x]; throw new Error(`사실 표에 없는 이름: ${x}`); };
/** 실온(약 20 °C)에서의 상태 */
const ROOM: Record<string, string> = { 소금: "고체", 모래: "고체", 얼음: "고체", 우유: "액체", 식용유: "액체", 수은: "액체", 산소: "기체", 수소: "기체", 철: "고체" };
const roomState = (x: string) => { if (x in ROOM) return ROOM[x]; throw new Error(`사실 표에 없는 물질: ${x}`); };
const ARRANGE: Record<string, string> = { 고체: "규칙적으로 촘촘히 놓여 제자리에서 떤다", 액체: "불규칙하게 비교적 가까이 있고 자리를 바꾼다", 기체: "매우 멀리 떨어져 자유롭게 움직인다" };
const pairs = (keys: string[], f: (k: string) => string) => keys.map((k) => [k, f(k)]);
/** 상태 → 실온에서 그 상태인 물질 (보기 가운데 하나뿐이어야 한다) */
const exampleOf = (state: string, options: string[]) => {
  const xs = options.filter((o) => roomState(o) === state);
  if (xs.length !== 1) throw new Error(`${state} 예가 하나가 아님`);
  return xs[0];
};

const NODES = ["s.m1.state.motion", "s.m1.state.three", "s.m1.state.change", "s.m1.state.energy"];
const problems = unitProblems(NODES, "s.m1.ut.state");
const Mo = "s.m1.state.motion/", Th = "s.m1.state.three/", Ch = "s.m1.state.change/", En = "s.m1.state.energy/";
const ICE = "얼음", WATER = "물", STEAM = "수증기(100 °C)";
const CANDLE = "양초(고체 → 액체)", FREEZE = "물(액체 → 고체)";
const V0 = "변화 전 부피(cm³)", V1 = "변화 후 부피(cm³)";
const tempOf = (h: string) => Number(h.split(" ")[0]);

describe("물질의 상태 변화 정답 (개념 노드와 단원 평가)", () => {
  it("기록표 다시 읽기, 부피·질량·가열 곡선·열량 다시 계산, 사실 표, 정답 글", () => {
    checkUnit(problems, {
      numbers: {
        // 1 g당 부피 × 질량
        "r1-09": (s) => n(s)[2] * n(s)[3],
        "r3-09": (s) => r2(n(s)[2] * n(s)[3]),
        "r1-23": (s) => r2(n(s)[1] * n(s)[2]),
        "r2-09": (s) => r2(n(s)[1] * n(s)[2]),
        "r3-14": (s) => r2(n(s)[1] * n(s)[2]),
        "r2-20": (s) => n(s)[3] / n(s)[2],
        "r1-25": (s) => r2(n(s)[1] / n(s)[0]),
        [Ch + "g3-2"]: (s) => r2(n(s)[0] * n(s)[1]),
        // 질량 보존
        "r1-14": (s) => n(s)[0],
        [Ch + "a4"]: (s) => n(s)[0],
        "r1-20": (s) => n(s)[0] + n(s)[1],
        [Ch + "g3-1"]: (s) => n(s)[0] + n(s)[1],
        // 증발·기화로 줄어든 양
        [Mo + "g3-2"]: (s) => n(s)[0] - n(s)[2] * n(s)[3],
        "r2-14": (s) => r2(n(s)[0] - n(s)[2] * n(s)[3]),
        // 온도가 step 오를 때마다 확산 시간이 반
        "r2-17": (s) => halve(n(s)[2], n(s)[1], n(s)[3], n(s)[0]),
        "r3-17": (s) => halve(n(s)[2], n(s)[1], n(s)[3], n(s)[0]),
        // 융해·기화 열량 ÷ 가열기 열 = 시간, 열량 = kg당 열량 × 질량
        "r1-17": (s) => (n(s)[1] * n(s)[5]) / n(s)[3],
        "r2-23": (s) => (n(s)[1] * n(s)[5]) / n(s)[3],
        "r3-23": (s) => (n(s)[1] * n(s)[5]) / n(s)[3],
        [En + "g4-3"]: (s) => (n(s)[2] * n(s)[5]) / n(s)[4],
        "r2-25": (s) => r2(n(s)[2] * n(s)[4]),
        // 데우기: 비열 × 질량 × 온도 변화 ÷ 가열기 열
        "r3-20": (s) => (n(s)[5] * n(s)[3] * (n(s)[4] - n(s)[2])) / n(s)[1],
        // 녹이기 + 데우기
        "r3-25": (s) => n(s)[4] * n(s)[1] + n(s)[5] * n(s)[1] * (n(s)[2] - n(s)[0]),
      },
      facts: {
        // 잉크 확산 기록표
        [Mo + "r1"]: (_s, p) => argmin(p),
        [Mo + "r2"]: (_s, p) => col(p, "10 °C") - col(p, "50 °C"),
        [Mo + "r3"]: (_s, p) => col(p, "10 °C") / col(p, "50 °C"),
        [Mo + "a4"]: (_s, p) => col(p, "30 °C") - col(p, "50 °C"),
        [Mo + "g1-2"]: (_s, p) => col(p, "10 °C") / col(p, "30 °C"),
        [Mo + "g3-1"]: (s, p) => {
          const last = cfg(p).headers.length - 2;
          return halve(numRow(p)[last], tempOf(headerAt(p, last)), n(s)[1], n(s)[0]);
        },
        // 상태에 따른 부피 기록표
        [Th + "r1"]: (_s, p) => argmax(p),
        [Th + "r2"]: (_s, p) => r2(col(p, ICE) - col(p, WATER)),
        [Th + "r3"]: (_s, p) => col(p, STEAM) / col(p, WATER),
        [Th + "a4"]: (s, p) => r2(col(p, ICE) * n(s)[0]),
        [Th + "g1-2"]: (s, p) => col(p, STEAM) * n(s)[0],
        [Th + "g3-1"]: (s, p) => r2((col(p, ICE) - col(p, WATER)) * n(s)[0]),
        [Th + "g3-2"]: (s, p) => n(s)[0] / col(p, STEAM),
        // 상태 변화 전후 기록표
        [Ch + "r1"]: (_s, p) => col(p, CANDLE, V1) - col(p, CANDLE, V0),
        [Ch + "r3"]: (_s, p) => col(p, FREEZE, V1) - col(p, FREEZE, V0),
        [Ch + "r2"]: (_s, p) => [numRow(p, "변화 전 질량(g)").every((x, i) => x === numRow(p, "변화 후 질량(g)")[i]) ? "변하지 않았다" : "변했다"],
        [Ch + "g1-2"]: (s, p) => r2(n(s)[2] * (col(p, FREEZE, V1) / col(p, FREEZE, V0))),
        // 얼음 가열 곡선
        [En + "r1"]: (_s, p) => meltT(p),
        [En + "r2"]: (_s, p) => boilT(p),
        [En + "r3"]: (_s, p) => melt(p).end - melt(p).start,
        [En + "a4"]: (_s, p) => meltT(p) - temps(p)[0],
        [En + "g1-2"]: (_s, p) => boilT(p) - meltT(p),
        [En + "g3-1"]: (_s, p) => waterRate(p),
        [En + "g3-2"]: (_s, p) => iceRate(p),
        [En + "g4-1"]: (s, p) => n(s)[1] * (melt(p).end - melt(p).start),
        [En + "g4-2"]: (_s, p) => [`약 ${waterRate(p) / iceRate(p)}배`],
        // 사실 표
        [Mo + "g2-1"]: (s) => pick(circled(s), (x) => change(x) === "기화"),
        [Ch + "g2-1"]: (s) => pick(circled(s), (x) => change(x) === "기화"),
        [Th + "g2-1"]: (s) => pick(circled(s), (x) => roomState(x) === "고체"),
        [En + "g1-1"]: (s) => pick(circled(s), (x) => ABSORB.has(name(x))),
        "r1-21": (s) => pick(circled(s), (x) => RELEASE.has(change(x))),
        "r2-21": (s) => pick(circled(s), (x) => ABSORB.has(change(x))),
        "r3-21": (s) => pick(circled(s), (x) => change(x) === SOLID_TO_GAS),
        [Th + "g1-1"]: () => pairs(["고체", "액체", "기체"], (k) => ARRANGE[k]),
        [Ch + "g1-1"]: () => pairs(["아이스크림이 녹는다", "젖은 수건이 마른다", "새벽 풀잎에 이슬이 맺힌다"], change),
        "r1-08": () => pairs(["고드름이 생긴다", "드라이아이스가 작아진다", "새벽에 이슬이 맺힌다"], (x) => change(x).replace(/\(.*\)/, "")),
        "r2-08": () => pairs(["고체", "액체", "기체"], (k) => exampleOf(k, ["산소", "소금", "식용유"])),
        "r3-08": () => pairs(["수은", "철", "수소"], roomState),
      },
      key: {
      [Mo + "c1"]: ["확산"],
      [Mo + "c2"]: ["증발"],
      [Mo + "c3"]: ["스스로 끊임없이 모든 방향으로 움직인다"],
      [Mo + "p1"]: ["뜨거운 물"],
      [Mo + "p2"]: ["따뜻하고 바람이 불며 습도가 낮을 때"],
      [Mo + "a1"]: ["가스가 새면 냄새 물질이 확산해 알아챌 수 있어서"],
      [Mo + "a2"]: ["맑고 바람이 부는 날"],
      [Mo + "a3"]: ["기체 속에는 입자 운동을 방해하는 입자가 적어서"],
      [Mo + "a5"]: ["물 표면에서 증발이 일어나서"],
      [Mo + "d1"]: ["증발은 표면에서, 끓음은 표면과 내부에서 일어난다"],
      [Mo + "d2"]: ["공기 중"],
      [Mo + "g1-1"]: ["물에 넣은 티백에서 우러난 색이 젓지 않아도 퍼진다"],
      [Mo + "g1-3"]: ["넓은 접시"],
      [Mo + "g2-2"]: ["냄새를 내는 입자가 확산해 코까지 오기 때문"],
      [Mo + "g2-3"]: ["물의 온도"],
      [Mo + "g3-3"]: ["액체가 없는 듯한 젤리 속에서도 입자는 스스로 움직여 퍼진다"],
      [Th + "c1"]: ["고체"],
      [Th + "c2"]: ["액체"],
      [Th + "c3"]: ["공기"],
      [Th + "p1"]: ["기체"],
      [Th + "p2"]: ["제자리에서 끊임없이 떤다"],
      [Th + "a1"]: ["눌러서 부피를 줄일 수 있어 충격을 흡수한다"],
      [Th + "a2"]: ["고체"],
      [Th + "a3"]: ["늘어난다"],
      [Th + "a5"]: ["불규칙하게 비교적 가까이 있고 자리를 바꾼다"],
      [Th + "d1"]: ["같은 질량일 때 얼음의 부피가 물보다 커서"],
      [Th + "d2"]: ["담은 풍선 모양이 된다"],
      [Th + "g1-3"]: ["공기를 넣은 공이 더 무겁다"],
      [Th + "g2-2"]: ["고체", "액체", "기체"],
      [Th + "g2-3"]: ["부피가 거의 줄지 않는다"],
      [Th + "g3-3"]: ["물이 얼면서 부피가 늘어나서"],
      [Ch + "c1"]: ["융해"],
      [Ch + "c2"]: ["기화"],
      [Ch + "c3"]: ["액화"],
      [Ch + "p1"]: ["질량"],
      [Ch + "p2"]: ["입자 사이의 거리와 배열이 달라져서"],
      [Ch + "a1"]: ["승화"],
      [Ch + "a2"]: ["응고"],
      [Ch + "a3"]: ["공기 중 수증기가 차가운 안경알에서 액화해서"],
      [Ch + "a5"]: ["융해 후 응고"],
      [Ch + "d1"]: ["수증기가 액체를 거치지 않고 바로 고체가 된다"],
      [Ch + "d2"]: ["승화"],
      [Ch + "g1-3"]: ["기체 → 고체"],
      [Ch + "g2-2"]: ["바닷물이 증발해 수증기가 된다", "수증기가 높은 하늘에서 물방울이 된다", "구름 속 물방울이 얼음 알갱이가 된다"],
      [Ch + "g2-3"]: ["같다"],
      [Ch + "g3-3"]: ["물이 얼면서 부피가 늘어나 병을 밀어서"],
      [En + "c1"]: ["융해"],
      [En + "c2"]: ["방출된다"],
      [En + "c3"]: ["일정하다"],
      [En + "p1"]: ["입자 배열을 바꾸는 데"],
      [En + "p2"]: ["물이 얼면서 열에너지를 방출해서"],
      [En + "a1"]: ["땀이 기화하면서 몸의 열을 흡수해서"],
      [En + "a2"]: ["수증기가 액화하면서 열에너지를 방출해서"],
      [En + "a3"]: ["얼음이 녹으면서 주위의 열을 흡수해서"],
      [En + "a5"]: ["기체 냉매가 액화하면서 열에너지를 방출해서"],
      [En + "d1"]: ["일정하다"],
      [En + "d2"]: ["거의 그대로다"],
      [En + "g1-3"]: ["받은 열에너지가 얼음을 녹이는 데 쓰여서"],
      [En + "g2-1"]: ["물이 기화하면서 주위의 열을 흡수해서"],
      [En + "g2-2"]: ["얼음의 온도가 오른다", "얼음이 녹는다(온도 일정)", "물의 온도가 오른다", "물이 끓는다(온도 일정)"],
      [En + "g2-3"]: ["물이 얼면서 열에너지를 방출해서"],
      [En + "g3-3"]: ["물의 비열이 얼음보다 커서"],
      "r1-01": ["확산"],
      "r1-02": ["고체"],
      "r1-03": ["기화"],
      "r1-04": ["승화"],
      "r1-05": ["흡수된다"],
      "r1-06": ["액체 표면"],
      "r1-07": ["입자 사이가 매우 멀고 자유롭게 움직인다"],
      "r1-10": ["뜨거운 물"],
      "r1-11": ["얼음의 온도가 오른다", "얼음이 녹는다", "물의 온도가 오른다", "물이 끓는다"],
      "r1-12": ["실내 공기 중 수증기가 차가운 유리에서 액화해서"],
      "r1-13": ["30 g"],
      "r1-15": ["수건의 물이 기화하면서 열을 흡수해서"],
      "r1-16": ["햇빛 아래 바람이 부는 곳의 넓은 접시"],
      "r1-18": ["물이 얼면서 부피가 늘어나서"],
      "r1-19": ["기체 냉매가 액화하면서 열을 방출해서"],
      "r1-22": ["입자가 스스로 움직여 퍼지는 것만 보려고"],
      "r1-24": ["그대로 0 °C이다"],
      "r2-01": ["응고"],
      "r2-02": ["기체"],
      "r2-03": ["액화"],
      "r2-04": ["질량"],
      "r2-05": ["방출된다"],
      "r2-06": ["기체 속"],
      "r2-07": ["규칙적으로 촘촘히 놓여 제자리에서 떤다"],
      "r2-10": ["드라이아이스가 승화하면서 주위의 열을 흡수해서"],
      "r2-11": ["얼음", "물", "수증기"],
      "r2-12": ["수증기가 차가운 거울 표면에서 액화해서"],
      "r2-13": ["꽃향기가 정원에 퍼진다"],
      "r2-15": ["물이 기화하면서 주위의 열을 흡수해서"],
      "r2-16": ["양초가 응고하면서 부피가 줄어서"],
      "r2-18": ["수증기가 물을 거치지 않고 바로 얼음이 되어서"],
      "r2-19": ["물이 수증기가 되는 데(입자 배열을 바꾸는 데)"],
      "r2-22": ["바람의 세기"],
      "r2-24": ["얼음"],
      "r3-01": ["융해"],
      "r3-02": ["끓음"],
      "r3-03": ["일정하다"],
      "r3-04": ["멀어진다"],
      "r3-05": ["불규칙하게 비교적 가까이 있고 자리를 바꾼다"],
      "r3-06": ["있다"],
      "r3-07": ["변하지 않는다"],
      "r3-10": ["넓게 펴서 바람이 잘 드는 곳에 둔다"],
      "r3-11": ["수증기가 물이 된다", "물의 온도가 내려간다", "물이 얼어 얼음이 된다"],
      "r3-12": ["승화"],
      "r3-13": ["기체 입자 사이에 빈 공간이 많아서"],
      "r3-15": ["공기 중 수증기가 액화해 물병 겉에 붙어서"],
      "r3-16": ["물이 얼면서 열에너지를 방출해서"],
      "r3-18": ["수증기가 뚜껑에 닿아 식으면서 액화해서"],
      "r3-19": ["물이 얼면서(응고) 열에너지를 방출한다"],
      "r3-22": ["얼음이 더 크다"],
      "r3-24": ["2 kg이 약 2배 길다"],
      },
    });
  });
});
