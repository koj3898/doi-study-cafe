import { describe, it } from "vitest";
import type { Problem } from "@/lib/content/types";
import { checkUnit, circled, nums, pick, unitProblems } from "./science-key";

/**
 * 중1 태양계 (T138) 정답 검증.
 * 기록표 문제는 그림 속 표(행성의 반지름과 거리, 흑점의 위치, 북쪽 하늘 별의 움직임, 같은 시각 달의 위치)에서 다시 읽고,
 * 하루·한 시간에 움직인 각도, 빛이 가는 시간(지구까지 8분 × 거리), 달이 늦게 뜨는 시간(하루 50분)을 지문의 수로 다시 계산한다.
 * 행성의 무리, 자전·공전으로 생기는 현상, 태양 활동, 달의 위상은 사실 표로 다시 만들고, 순서 문제는 그 표로 다시 줄 세운다.
 * 사실 표는 2022 개정 중학교 과학 「태양계」(태양계의 구성, 태양, 지구의 운동, 달의 운동) 내용으로 검토했다.
 */
const n = nums;
const r2 = (x: number) => Math.round(x * 100) / 100;
type Table = { caption: string; headers: string[]; rows: string[][] };
const cfg = (p: Problem) => p.visual?.config as Table;
const numRow = (p: Problem) => cfg(p).rows[0].slice(1).map(Number);
const heads = (p: Problem) => cfg(p).headers.slice(1).map(Number);
const at = (p: Problem, h: number) => numRow(p)[heads(p).indexOf(h)];
/** 한 칸(시간·날)마다 늘어난 각도, 모든 칸에서 같은지 확인 */
const rate = (p: Problem) => {
  const hs = heads(p), vs = numRow(p);
  const rs = hs.slice(1).map((h, i) => (vs[i + 1] - vs[i]) / (h - hs[i]));
  if (!rs.every((x) => x === rs[0])) throw new Error("기록표의 변화가 일정하지 않음");
  return rs[0];
};
const first = (p: Problem) => heads(p)[0];
/** 행성 기록표: 첫째 줄 반지름, 둘째 줄 거리 (지구 = 1) */
const names = (p: Problem) => cfg(p).headers.slice(1);
const rowOf = (p: Problem, k: number) => (x: string) => Number(cfg(p).rows[k][1 + names(p).indexOf(x)]);
const rad = (p: Problem) => rowOf(p, 0);
const dist = (p: Problem) => rowOf(p, 1);

/** 태양에서 가까운 차례 */
const PLANETS = ["수성", "금성", "지구", "화성", "목성", "토성", "천왕성", "해왕성"];
const TERRESTRIAL = new Set(["수성", "금성", "지구", "화성"]);
/** 반지름 (지구 = 1, 대략) */
const RADIUS: Record<string, number> = { 수성: 0.38, 금성: 0.95, 지구: 1, 화성: 0.53, 목성: 11.2, 토성: 9.4, 천왕성: 4, 해왕성: 3.9 };
const KIND = (x: string) => (x === "달" ? "위성" : TERRESTRIAL.has(x) ? "지구형 행성" : PLANETS.includes(x) ? "목성형 행성" : bad(x));
const TERRESTRIAL_TRAIT: Record<string, boolean> = { "크기가 작다": true, "고리가 있다": false, "단단한 표면이 있다": true, "주로 기체로 되어 있다": false, "위성이 없거나 적다": true };
/** 현상의 원인 */
const CAUSE: Record<string, string> = {
  "낮과 밤이 생긴다": "지구의 자전", "해가 동쪽에서 뜬다": "지구의 자전", "별이 북극성 둘레를 돈다": "지구의 자전",
  "계절마다 한밤중의 별자리가 다르다": "지구의 공전", "계절마다 한밤중의 별자리가 달라진다": "지구의 공전", "계절마다 별자리가 달라진다": "지구의 공전",
  "계절마다 보이는 별자리가 다르다": "지구의 공전", "태양이 별자리 사이를 옮겨 간다": "지구의 공전", "같은 별이 매일 약 4분씩 일찍 뜬다": "지구의 공전",
  "달의 모양이 바뀐다": "달의 공전",
};
const SUN_FEATURE: Record<string, string> = {
  흑점: "주위보다 온도가 낮은 어두운 부분", 쌀알무늬: "대류로 생긴 작은 알갱이 무늬", 홍염: "불꽃처럼 솟아오르는 기체",
  플레어: "갑자기 밝아지며 에너지를 내뿜는 현상", 태양풍: "태양에서 나오는 입자의 흐름", 코로나: "개기 일식 때 보이는 바깥 대기",
};
/** 태양 활동이 활발할 때 늘어나는가 */
const SOLAR_ACTIVE: Record<string, boolean> = { 오로라: true, 지진: false, "무선 통신 장애": true, "밀물과 썰물": false, "인공위성 고장": true };
/** 플레어가 일어난 뒤 일의 차례 */
const FLARE_SEQ = ["태양에서 플레어가 일어난다", "태양풍 입자가 지구에 도착한다", "지구에서 오로라가 보인다"];
/** 삭부터 달의 모양이 바뀌는 차례 */
const PHASES = ["삭", "초승달", "상현달", "보름달", "하현달", "그믐달"];
const MOON_TRUE: Record<string, boolean> = {
  "달은 스스로 빛을 낸다": false, "달은 지구 주위를 공전한다": true, "월식 때 지구의 그림자가 달을 가린다": true,
  "위상 변화는 지구 그림자 때문이다": false, "같은 시각의 달은 날마다 동쪽으로 옮겨 간다": true,
};
const PHASE_TIME: Record<string, string> = { 초승달: "해 진 직후 서쪽 하늘", 보름달: "해 진 직후 동쪽 하늘", 그믐달: "해 뜨기 전 동쪽 하늘" };
function bad(x: string): never {
  throw new Error(`사실 표에 없는 항목: ${x}`);
}
const fact = (table: Record<string, boolean>) => (x: string) => (x in table ? table[x] : bad(x));
const look = (table: Record<string, string>) => (x: string) => (x in table ? table[x] : bad(x));
const pairs = (keys: string[], f: (k: string) => string) => keys.map((k) => [k, f(k)]);
const itemsOf = (p: Problem) => (p.answer.kind === "order" ? p.answer.items : []);
const leftOf = (p: Problem) => (p.answer.kind === "match" ? p.answer.left : []);
const sortBy = (items: string[], key: (x: string) => number) => [...items].sort((a, b) => key(a) - key(b));
const idx = (list: string[]) => (x: string) => (list.includes(x) ? list.indexOf(x) : bad(x));

const NODES = ["s.m1.solar.planets", "s.m1.solar.sun", "s.m1.solar.earth", "s.m1.solar.moon"];
const problems = unitProblems(NODES, "s.m1.ut.solar");
const Pl = "s.m1.solar.planets/", Sn = "s.m1.solar.sun/", Ea = "s.m1.solar.earth/", Mo = "s.m1.solar.moon/";

describe("태양계 정답 (개념 노드와 단원 평가)", () => {
  it("기록표 다시 읽기, 각도·빛·시간 다시 계산, 사실 표, 정답 글", () => {
    checkUnit(problems, {
      numbers: {
        // 빛이 가는 시간 = 지구까지 시간 × 거리
        "r1-20": (s) => r2(n(s)[1] * n(s)[2]),
        "r2-20": (s) => r2(n(s)[1] * n(s)[2]),
        "r3-20": (s) => r2(n(s)[1] * n(s)[2]),
        // 일주 운동 (1시간에 15°)
        "r1-09": (s) => n(s)[1] * n(s)[2],
        "r2-09": (s) => n(s)[1] * n(s)[2],
        "r3-09": (s) => n(s)[1] * n(s)[2],
        "r1-25": (s) => n(s)[2] / n(s)[1],
        // 흑점 (하루 13°)
        "r1-14": (s) => n(s)[0] * n(s)[1],
        "r2-14": (s) => n(s)[1] / n(s)[0],
        "r3-14": (s) => n(s)[1] / n(s)[0],
        // 연주 운동 (하루 약 1°), 별이 매일 4분씩 일찍 뜸
        "r1-17": (s) => n(s)[0] * n(s)[1],
        "r2-23": (s) => n(s)[2] / n(s)[0],
        "r3-23": (s) => n(s)[1] / n(s)[0],
        [Ea + "g3-2"]: (s) => n(s)[1] / n(s)[0],
        "r2-25": (s) => n(s)[0] * n(s)[1],
        // 달이 매일 50분씩 늦게 뜸
        "r1-23": (s) => n(s)[0] * n(s)[1],
        "r2-17": (s) => n(s)[0] * n(s)[1],
        "r3-17": (s) => (n(s)[0] * n(s)[1]) / 60,
        [Mo + "g3-1"]: (s) => (n(s)[0] * n(s)[1]) / 60,
        [Mo + "g4-3"]: (s) => n(s)[1] * n(s)[2],
        // 하현에서 삭까지 90°, 하루 13°
        "r3-25": (s) => Math.round(n(s)[0] / n(s)[1]),
      },
      facts: {
        // 행성 기록표
        [Pl + "r1"]: (_s, p) => [[...names(p)].sort((a, b) => rad(p)(b) - rad(p)(a))[0]],
        [Pl + "r2"]: (_s, p) => rad(p)("목성"),
        [Pl + "r3"]: (_s, p) => [[...TERRESTRIAL].every((x) => rad(p)(x) <= 1) ? "모두 지구와 같거나 작다" : "모두 지구보다 크다"],
        [Pl + "a4"]: (_s, p) => r2(dist(p)("해왕성") - dist(p)("목성")),
        [Pl + "g1-2"]: (_s, p) => dist(p)("토성") / dist(p)("지구"),
        [Pl + "g1-3"]: (_s, p) => [`${names(p).filter((x) => rad(p)(x) < 1).length}개`],
        [Pl + "g2-3"]: (_s, p) => {
          const ns = sortBy(names(p), dist(p));
          const gaps = ns.slice(1).map((x, i) => dist(p)(x) - dist(p)(ns[i]));
          const i = gaps.indexOf(Math.max(...gaps));
          return [`${ns[i]}과 ${ns[i + 1]}`];
        },
        [Pl + "g3-1"]: (s, p) => Math.round(n(s)[1] * dist(p)("해왕성")),
        [Pl + "g3-2"]: (_s, p) => Math.round(rad(p)("목성") / rad(p)("화성")),
        [Pl + "g3-3"]: (_s, p) => {
          const ns = sortBy(names(p), dist(p));
          return [ns.every((x, i) => i === 0 || rad(p)(x) > rad(p)(ns[i - 1])) ? "멀수록 반드시 크다" : "멀수록 반드시 큰 것은 아니다"];
        },
        // 흑점 기록표
        [Sn + "r1"]: (s, p) => at(p, n(s)[0]),
        [Sn + "r2"]: (_s, p) => rate(p),
        [Sn + "a4"]: (s, p) => at(p, n(s)[1]) - at(p, n(s)[0]),
        [Sn + "g1-2"]: (s, p) => at(p, first(p)) + rate(p) * (n(s)[0] - first(p)),
        [Sn + "g3-1"]: (s, p) => Math.round(n(s)[1] / rate(p)),
        [Sn + "g3-2"]: (s, p) => first(p) + (n(s)[0] - at(p, first(p))) / rate(p),
        // 별 기록표
        [Ea + "r1"]: (s, p) => at(p, n(s)[0]),
        [Ea + "r2"]: (_s, p) => rate(p),
        [Ea + "a4"]: (s, p) => rate(p) * n(s)[0],
        [Ea + "g1-2"]: (s, p) => n(s)[0] / rate(p),
        [Ea + "g3-1"]: (s, p) => n(s)[0] / rate(p),
        // 달 기록표
        [Mo + "r1"]: (s, p) => at(p, n(s)[0]),
        [Mo + "r2"]: (_s, p) => rate(p),
        [Mo + "a4"]: (s, p) => at(p, n(s)[1]) - at(p, n(s)[0]),
        [Mo + "g1-2"]: (s, p) => at(p, first(p)) + rate(p) * (n(s)[0] - first(p)),
        [Mo + "g3-2"]: (s, p) => first(p) + (n(s)[2] - at(p, first(p))) / rate(p),
        [Mo + "g4-1"]: (s, p) => Math.round(n(s)[1] / rate(p)),
        // 사실 표
        [Pl + "g1-1"]: (s) => pick(circled(s), (x) => TERRESTRIAL.has(x)),
        "r1-21": (s) => pick(circled(s), fact(TERRESTRIAL_TRAIT)),
        [Ea + "g2-2"]: (s) => pick(circled(s), (x) => look(CAUSE)(x) === "지구의 자전"),
        "r3-21": (s) => pick(circled(s), (x) => look(CAUSE)(x) === "지구의 자전"),
        "r2-21": (s) => pick(circled(s), (x) => look(CAUSE)(x) === "지구의 공전"),
        [Sn + "g2-1"]: (s) => pick(circled(s), fact(SOLAR_ACTIVE)),
        [Mo + "g2-2"]: (s) => pick(circled(s), fact(MOON_TRUE)),
        [Ea + "g1-1"]: (_s, p) => pairs(leftOf(p), look(CAUSE)),
        [Sn + "g1-1"]: (_s, p) => pairs(leftOf(p), look(SUN_FEATURE)),
        "r1-08": (_s, p) => pairs(leftOf(p), KIND),
        "r2-08": (_s, p) => pairs(leftOf(p), look(SUN_FEATURE)),
        "r3-08": (_s, p) => pairs(leftOf(p), look(PHASE_TIME)),
        // 순서
        [Pl + "g2-1"]: (_s, p) => sortBy(itemsOf(p), idx(PLANETS)),
        "r1-11": (_s, p) => sortBy(itemsOf(p), idx(PLANETS)),
        "r3-11": (_s, p) => sortBy(itemsOf(p), (x) => (x in RADIUS ? RADIUS[x] : bad(x))),
        [Sn + "g2-2"]: (_s, p) => sortBy(itemsOf(p), idx(FLARE_SEQ)),
        [Mo + "g1-1"]: (_s, p) => sortBy(itemsOf(p), idx(PHASES)),
        "r2-11": (_s, p) => sortBy(itemsOf(p), idx(PHASES)),
      },
      key: {
        [Ea + "c1"]: ["지구가 서쪽에서 동쪽으로 자전하기 때문"],
        [Ea + "c2"]: ["15°"],
        [Ea + "c3"]: ["서쪽에서 동쪽"],
        [Ea + "p1"]: ["지구가 공전하기 때문"],
        [Ea + "p2"]: ["약 1°"],
        [Ea + "r3"]: ["시계 반대 방향"],
        [Ea + "a1"]: ["서쪽"],
        [Ea + "a2"]: ["지구 자전축의 연장선 가까이에 있어서"],
        [Ea + "a3"]: ["지구가 공전해 겨울에는 그 별자리가 태양 쪽에 있어서"],
        [Ea + "a5"]: ["둘 다 서쪽에서 동쪽으로 돈다"],
        [Ea + "d1"]: ["약 2시간"],
        [Ea + "d2"]: ["4분"],
        [Ea + "g1-3"]: ["동쪽에서 서쪽"],
        [Ea + "g2-1"]: ["6시간"],
        [Ea + "g2-3"]: ["한 지역의 낮과 밤이 각각 약 반년씩 이어진다"],
        [Ea + "g3-3"]: ["밤 8시"],
        [Mo + "c1"]: ["햇빛을 반사해서"],
        [Mo + "c2"]: ["하현달"],
        [Mo + "c3"]: ["달이 공전해 태양, 지구, 달의 위치가 바뀌어서"],
        [Mo + "p1"]: ["삭"],
        [Mo + "p2"]: ["지구의 그림자"],
        [Mo + "r3"]: ["서쪽에서 동쪽"],
        [Mo + "a1"]: ["초승달"],
        [Mo + "a2"]: ["보름달"],
        [Mo + "a3"]: ["틀리다, 위상은 위치에 따라 햇빛 받는 면이 보이는 정도가 달라져서 생긴다"],
        [Mo + "a5"]: ["달이 지구 주위를 공전하기 때문"],
        [Mo + "d1"]: ["달의 자전 주기와 공전 주기가 같아서"],
        [Mo + "d2"]: ["동쪽"],
        [Mo + "g1-3"]: ["일식은 삭, 월식은 망일 때 일어난다"],
        [Mo + "g2-1"]: ["보름달"],
        [Mo + "g2-3"]: ["달이 밝은 광구를 완전히 가려서"],
        [Mo + "g3-3"]: ["달의 공전"],
        [Mo + "g4-2"]: ["해 질 무렵"],
        [Pl + "c1"]: ["태양"],
        [Pl + "c2"]: ["수성"],
        [Pl + "c3"]: ["위성"],
        [Pl + "p1"]: ["크기가 크고 고리가 있다"],
        [Pl + "p2"]: ["화성"],
        [Pl + "a1"]: ["수성, 금성, 지구, 화성"],
        [Pl + "a2"]: ["목성형 행성의 특징을 보인다"],
        [Pl + "a3"]: ["화성"],
        [Pl + "a5"]: ["혜성"],
        [Pl + "d1"]: ["약 5.2배"],
        [Pl + "d2"]: ["자기 궤도 주변의 다른 천체를 정리할 만큼 크지 않아서"],
        [Pl + "g2-2"]: ["목성형 행성이다"],
        [Sn + "c1"]: ["주위보다 온도가 낮아서"],
        [Sn + "c2"]: ["광구"],
        [Sn + "c3"]: ["광구 아래에서 일어나는 대류 때문"],
        [Sn + "p1"]: ["흑점 수가 늘어난다"],
        [Sn + "p2"]: ["개기 일식 때"],
        [Sn + "r3"]: ["태양이 자전하기 때문"],
        [Sn + "a1"]: ["오로라가 더 자주, 더 넓은 곳에서 보인다"],
        [Sn + "a2"]: ["인공위성 고장과 무선 통신 장애"],
        [Sn + "a3"]: ["기체로 되어 있어 단단한 땅이 없다"],
        [Sn + "a5"]: ["태양 관측 전용 필터를 쓴 망원경이나 투영 방법을 쓴다"],
        [Sn + "d1"]: ["2025년쯤"],
        [Sn + "d2"]: ["태양 활동이 활발한 시기이다"],
        [Sn + "g1-3"]: ["흑점은 주위보다 뜨거워서 검게 보인다"],
        [Sn + "g2-3"]: ["태양이 둥근 구 모양이라 비스듬히 보여서"],
        [Sn + "g3-3"]: ["태양은 위도에 따라 자전 속도가 다르다"],
        "r1-01": ["태양"],
        "r1-02": ["해왕성"],
        "r1-03": ["광구에서 주위보다 온도가 낮은 부분"],
        "r1-04": ["하루"],
        "r1-05": ["1년"],
        "r1-06": ["햇빛을 반사해서"],
        "r1-07": ["보름달(망)"],
        "r1-10": ["태양 활동이 활발할 때"],
        "r1-12": ["북극성"],
        "r1-13": ["태양과 지구 사이"],
        "r1-15": ["고리가 있다"],
        "r1-16": ["서쪽"],
        "r1-18": ["약 11년"],
        "r1-19": ["해 질 무렵 동쪽"],
        "r1-22": ["오른쪽 반이 밝은 반달"],
        "r1-24": ["금성이 지구보다 태양에 가까워 늘 태양 근처에 보이기 때문"],
        "r2-01": ["목성"],
        "r2-02": ["위성"],
        "r2-03": ["광구 아래의 대류 때문"],
        "r2-04": ["일주 운동"],
        "r2-05": ["연주 운동"],
        "r2-06": ["초승달"],
        "r2-07": ["삭"],
        "r2-10": ["강한 태양풍으로 위성 장비가 고장 날 수 있어서"],
        "r2-12": ["지구가 공전해 여름에는 오리온자리가 태양 쪽에 있어서"],
        "r2-13": ["목성형 행성이라 단단한 표면이 없어서"],
        "r2-15": ["강한 빛에 눈이 크게 다칠 수 있어서"],
        "r2-16": ["하현달"],
        "r2-18": ["태양이 약 27일에 한 바퀴 자전하는 것처럼 보인다"],
        "r2-19": ["12시간"],
        "r2-22": ["일식은 태양이 떠 있을 때 달이 가리고, 월식은 보름달이 떠 있는 밤에 일어나서"],
        "r2-24": ["약 76분"],
        "r3-01": ["토성"],
        "r3-02": ["광구"],
        "r3-03": ["늘어난다"],
        "r3-04": ["시계 반대 방향"],
        "r3-05": ["지구의 공전"],
        "r3-06": ["보름달"],
        "r3-07": ["약 한 달"],
        "r3-10": ["태양의 코로나"],
        "r3-12": ["태양이 별자리 사이를 하루에 약 1°씩 옮겨 간다"],
        "r3-13": ["월식"],
        "r3-15": ["지구형 행성"],
        "r3-16": ["자정 무렵"],
        "r3-18": ["태양풍 입자가 지구 자기장을 따라 극지방으로 들어와서"],
        "r3-19": ["3시간"],
        "r3-22": ["달이 서쪽에서 동쪽으로 공전한다"],
        "r3-24": ["달의 자전 주기와 공전 주기가 같아서"],
      },
    });
  });
});
