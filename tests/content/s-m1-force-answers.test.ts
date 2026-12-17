import { describe, it } from "vitest";
import type { Problem } from "@/lib/content/types";
import { checkUnit, circled, nums, pick, unitProblems } from "./science-key";

/**
 * 중1 힘의 작용 (T136) 정답 검증.
 * 기록표 문제는 그림 속 표(일직선 두 힘, 용수철의 늘어난 길이, 면과 도막 수에 따른 마찰력, 물에 잠긴 정도에 따른 용수철저울 눈금)에서 다시 읽고,
 * 알짜힘(같은 방향 더하기, 반대 방향 빼기), 용수철의 비례(1 N당 늘어난 길이), 무게 = 질량 × 9.8, 부력 = 공기 중 무게 − 물속 눈금,
 * 밀어낸 물의 무게(물 100 cm³ = 1 N)를 지문의 수로 다시 계산한다. 힘의 종류·방향과 마찰력·부력·알짜힘 0의 예는 사실 표로 다시 만든다.
 * 사실 표는 2022 개정 중학교 과학 「힘의 작용」(힘의 표시와 평형, 중력·탄성력·마찰력·부력) 내용으로 검토했다.
 */
const n = nums;
const r2 = (x: number) => Math.round(x * 100) / 100;
type Table = { caption: string; headers: string[]; rows: string[][] };
const cfg = (p: Problem) => p.visual?.config as Table;
const rowOf = (p: Problem, name = cfg(p).rows[0][0]) => cfg(p).rows.find((r) => r[0] === name)!.slice(1);
const numRow = (p: Problem, name?: string) => rowOf(p, name).map(Number);
const col = (p: Problem, name: string, rowName?: string) => numRow(p, rowName)[cfg(p).headers.indexOf(name) - 1];
const heads = (p: Problem) => cfg(p).headers.slice(1);

/** 두 힘 기록표: 오른쪽을 +로 한 알짜힘 */
const RIGHT = "오른쪽으로 미는 힘(N)", LEFT = "왼쪽으로 미는 힘(N)";
const net = (p: Problem, c: string) => col(p, c, RIGHT) - col(p, c, LEFT);
const dirOf = (x: number) => (x > 0 ? "오른쪽" : x < 0 ? "왼쪽" : "평형");
/** 용수철 기록표: 1 N당 늘어난 길이 */
const rate = (p: Problem) => col(p, "1") / 1;
const proportional = (p: Problem) => heads(p).every((h, i) => numRow(p)[i] === Number(h) * rate(p));
/** 마찰력 기록표 */
const ONE = "나무 도막 1개(N)", TWO = "나무 도막 2개(N)";
/** 부력 기록표 */
const AIR = "공기 중";
const buoy = (p: Problem, state: string) => r2(col(p, AIR) - col(p, state));

/** 생활 속 예 (사실 표) */
const FORCE_OF: Record<string, string> = {
  "고무줄 새총으로 돌을 날린다": "탄성력", "나무에서 사과가 떨어진다": "중력", "튜브를 끼면 물에 잘 뜬다": "부력",
  체중계: "탄성력", 구명조끼: "부력", "운동화 바닥 무늬": "마찰력",
};
const DIRECTION: Record<string, string> = { 중력: "지구 중심 쪽", 부력: "위쪽", 마찰력: "운동을 방해하는 쪽" };
const ELASTIC: Record<string, boolean> = { 활: true, 트램펄린: true, 미끄럼틀: false, 용수철저울: true, 낙하산: false };
/** 마찰력을 크게(true) 하는지 작게(false) 하는지 */
const FRICTION_UP: Record<string, boolean> = {
  "운동화 바닥 무늬": true, "문 경첩에 기름 칠하기": false, "눈길에 모래 뿌리기": true, "스케이트 날": false, "미끄럼 방지 장갑": true,
  베어링: false, "등산화 바닥 무늬": true, 윤활유: false, "고무장갑의 돌기": true, "매끄러운 썰매 날": false,
};
const BUOY_USE: Record<string, boolean> = { 구명조끼: true, 열기구: true, "자전거 브레이크": false, 잠수함: true, 용수철저울: false };
/** 정지했거나 일정한 빠르기로 곧게 움직이면 알짜힘 0 */
const NET_ZERO: Record<string, boolean> = {
  "책상 위에 가만히 놓인 책": true, "출발하며 빨라지는 버스": false, "일정한 빠르기로 올라가는 엘리베이터": true, "떨어지는 사과": false, "움직이지 않는 줄다리기 줄": true,
};
/** 면의 거친 정도와 잠긴 정도 */
const ROUGH: Record<string, number> = { 유리판: 1, 나무판: 2, 사포: 3 };
const SUBMERGED: Record<string, number> = { "4분의 1 잠김": 0.25, "반쯤 잠김": 0.5, "모두 잠김": 1 };
const fact = (table: Record<string, boolean>) => (x: string) => { if (x in table) return table[x]; throw new Error(`사실 표에 없는 항목: ${x}`); };
const look = (table: Record<string, string>) => (x: string) => { if (x in table) return table[x]; throw new Error(`사실 표에 없는 항목: ${x}`); };
const pairs = (keys: string[], f: (k: string) => string) => keys.map((k) => [k, f(k)]);
const sortBy = (items: string[], key: (x: string) => number) => [...items].sort((a, b) => key(a) - key(b));
const itemsOf = (p: Problem) => (p.answer.kind === "order" ? p.answer.items : []);
/** "오른쪽 12 N, 왼쪽 2 N" 의 알짜힘 크기 */
const netOfText = (x: string) => Math.abs(n(x)[0] - n(x)[1]);

const NODES = ["s.m1.force.show", "s.m1.force.gravity", "s.m1.force.friction", "s.m1.force.buoy"];
const problems = unitProblems(NODES, "s.m1.ut.force");
const Sh = "s.m1.force.show/", Gr = "s.m1.force.gravity/", Fr = "s.m1.force.friction/", Bu = "s.m1.force.buoy/";

describe("힘의 작용 정답 (개념 노드와 단원 평가)", () => {
  it("기록표 다시 읽기, 알짜힘·용수철·무게·부력 다시 계산, 사실 표, 정답 글", () => {
    checkUnit(problems, {
      numbers: {
        // 알짜힘
        "r1-09": (s) => Math.abs(n(s)[1] - n(s)[0]),
        "r3-09": (s) => Math.abs(n(s)[1] - n(s)[0]),
        "r2-09": (s) => n(s)[0] + n(s)[1],
        "r1-23": (s) => Math.abs(n(s)[0] + n(s)[1] - n(s)[2]),
        [Sh + "g3-1"]: (s) => n(s)[0] - n(s)[1],
        "r3-23": (s) => n(s)[0] - n(s)[1],
        // 용수철: 늘어난 길이는 무게에 비례
        "r1-14": (s) => r2((n(s)[1] * n(s)[2]) / n(s)[0]),
        "r2-14": (s) => r2((n(s)[1] * n(s)[2]) / n(s)[0]),
        "r3-14": (s) => r2((n(s)[1] * n(s)[2]) / n(s)[0]),
        "r2-23": (s) => ((n(s)[3] - n(s)[0]) / n(s)[2]) * n(s)[1],
        // 무게 = 질량 × 9.8, 달은 1/6
        "r1-20": (s) => r2(n(s)[0] / n(s)[2]),
        [Gr + "g3-2"]: (s) => r2(n(s)[0] / n(s)[2]),
        "r3-20": (s) => r2(n(s)[0] * n(s)[2]),
        "r2-17": (s) => (n(s)[2] * n(s)[0]) / n(s)[1],
        // 부력 = 공기 중 무게 − 물속 눈금
        "r1-17": (s) => r2(n(s)[0] - n(s)[1]),
        "r2-20": (s) => r2(n(s)[0] - n(s)[1]),
        [Bu + "g1-1"]: (s) => n(s)[0] - n(s)[1],
        [Bu + "g3-2"]: (s) => r2(n(s)[0] - n(s)[1]),
        "r3-17": (s) => r2(n(s)[0] - n(s)[1]),
        // 밀어낸 물의 무게 (물 100 cm³ = 1 N)
        "r1-25": (s) => (n(s)[1] / n(s)[2]) * n(s)[3] - n(s)[0],
        [Bu + "g4-2"]: (s) => (n(s)[1] / n(s)[2]) * n(s)[3] - n(s)[0],
        "r2-25": (s) => (n(s)[2] * n(s)[0]) / n(s)[1],
        "r3-25": (s) => ((n(s)[0] - n(s)[1]) * n(s)[2]) / n(s)[3],
      },
      facts: {
        // 두 힘 기록표
        [Sh + "r1"]: (_s, p) => Math.abs(net(p, "A")),
        [Sh + "a4"]: (_s, p) => Math.abs(net(p, "B")),
        [Sh + "r2"]: (_s, p) => heads(p).filter((c) => net(p, c) === 0),
        [Sh + "r3"]: (_s, p) => [dirOf(net(p, "B"))],
        [Sh + "g1-2"]: (_s, p) => Math.max(...heads(p).map((c) => Math.abs(net(p, c)))),
        [Sh + "g1-3"]: (s, p) => [`${dirOf(n(s)[1] - col(p, "C", LEFT))}으로 움직이기 시작한다`],
        [Sh + "g3-2"]: (_s, p) => col(p, "B", LEFT),
        [Sh + "g2-1"]: (_s, p) => sortBy(itemsOf(p), netOfText),
        // 용수철 기록표
        [Gr + "r1"]: (s, p) => col(p, String(n(s)[0])),
        [Gr + "r2"]: (_s, p) => rate(p),
        [Gr + "r3"]: (_s, p) => [proportional(p) ? "비례한다" : "관계없다"],
        [Gr + "a4"]: (s, p) => r2(n(s)[0] / rate(p)),
        [Gr + "g1-2"]: (s, p) => Number(heads(p)[numRow(p).indexOf(n(s)[0])]),
        [Gr + "g3-1"]: (s, p) => r2(n(s)[0] * rate(p)),
        [Gr + "g3-3"]: (s, p) => r2((n(s)[1] - n(s)[0]) / rate(p)),
        [Gr + "d1"]: (s, p) => [`${n(s)[0] + rate(p) * n(s)[1]} cm`],
        // 마찰력 기록표
        [Fr + "r1"]: (_s, p) => [heads(p)[numRow(p, ONE).indexOf(Math.max(...numRow(p, ONE)))]],
        [Fr + "r2"]: (_s, p) => r2(col(p, "나무판", TWO) - col(p, "나무판", ONE)),
        [Fr + "r3"]: (_s, p) => [numRow(p, TWO).every((x, i) => x === 2 * numRow(p, ONE)[i]) ? "모든 면에서 2배가 되었다" : "모든 면에서 그대로였다"],
        [Fr + "a4"]: (_s, p) => r2(col(p, "사포", ONE) / col(p, "유리판", ONE)),
        [Fr + "g1-2"]: (_s, p) => r2(col(p, "사포", TWO) - col(p, "유리판", ONE)),
        [Fr + "g1-3"]: (_s, p) => {
          const all = [ONE, TWO].flatMap((r, k) => heads(p).map((h) => ({ h, k: k + 1, v: col(p, h, r) })));
          const m = all.reduce((a, b) => (b.v < a.v ? b : a));
          return [`${m.h}, 도막 ${m.k}개`];
        },
        [Fr + "g3-1"]: (s, p) => r2(col(p, "나무판", ONE) * n(s)[0]),
        [Fr + "g3-2"]: (s, p) => r2(col(p, "유리판", ONE) * n(s)[0]),
        // 부력 기록표
        [Bu + "r1"]: (_s, p) => buoy(p, "모두 잠김"),
        [Bu + "r2"]: (_s, p) => buoy(p, "반쯤 잠김"),
        [Bu + "r3"]: (_s, p) => [buoy(p, "더 깊이 잠김") === buoy(p, "모두 잠김") ? "같다" : "다르다"],
        [Bu + "a4"]: (_s, p) => r2(buoy(p, "모두 잠김") - buoy(p, "반쯤 잠김")),
        [Bu + "g1-2"]: (_s, p) => {
          const states = heads(p).filter((h) => h !== AIR);
          return [states.reduce((a, b) => (buoy(p, b) < buoy(p, a) ? b : a))];
        },
        [Bu + "g2-2"]: (_s, p) => [...itemsOf(p)].sort((a, b) => col(p, b) - col(p, a)),
        [Bu + "g3-1"]: (_s, p) => buoy(p, "더 깊이 잠김"),
        [Bu + "g4-1"]: (s, p) => r2((buoy(p, "모두 잠김") * n(s)[0]) / n(s)[1]),
        // 사실 표
        [Gr + "g2-2"]: (s) => pick(circled(s), fact(ELASTIC)),
        [Fr + "g2-2"]: (s) => pick(circled(s), fact(FRICTION_UP)),
        "r1-21": (s) => pick(circled(s), (x) => !fact(FRICTION_UP)(x)),
        "r2-21": (s) => pick(circled(s), fact(BUOY_USE)),
        "r3-21": (s) => pick(circled(s), fact(NET_ZERO)),
        "r1-08": () => pairs(["고무줄 새총으로 돌을 날린다", "나무에서 사과가 떨어진다", "튜브를 끼면 물에 잘 뜬다"], look(FORCE_OF)),
        "r2-08": () => pairs(["체중계", "구명조끼", "운동화 바닥 무늬"], look(FORCE_OF)),
        "r3-08": () => pairs(["중력", "부력", "마찰력"], look(DIRECTION)),
        "r2-11": (_s, p) => sortBy(itemsOf(p), (x) => ROUGH[x]),
        "r3-11": (_s, p) => sortBy(itemsOf(p), (x) => SUBMERGED[x]),
      },
      key: {
      [Sh + "c1"]: ["힘의 크기"],
      [Sh + "c2"]: ["N(뉴턴)"],
      [Sh + "c3"]: ["굴러가는 공을 발로 막아 멈추게 했다"],
      [Sh + "p1"]: ["오른쪽으로 13 N"],
      [Sh + "p2"]: ["두 힘이 작용하지만 평형을 이룬다"],
      [Sh + "a1"]: ["중력과 줄이 당기는 힘이 평형을 이룬다"],
      [Sh + "a2"]: ["100 N"],
      [Sh + "a3"]: ["더 길게"],
      [Sh + "a5"]: ["정지해 있거나 운동 상태가 그대로 유지된다"],
      [Sh + "d1"]: ["오른쪽으로 5 N"],
      [Sh + "d2"]: ["두 힘이 같은 방향이다"],
      [Sh + "g1-1"]: ["20 N"],
      [Sh + "g2-2"]: ["0이다"],
      [Sh + "g2-3"]: ["오른쪽으로 움직이기 시작한다"],
      [Sh + "g3-3"]: ["알짜힘이 0이라 멈춰 있던 상자는 그대로 있다"],
      [Gr + "c1"]: ["지구 중심 쪽"],
      [Gr + "c2"]: ["질량"],
      [Gr + "c3"]: ["19.6 N"],
      [Gr + "p1"]: ["위쪽"],
      [Gr + "p2"]: ["2배가 된다"],
      [Gr + "a1"]: ["약 10 N"],
      [Gr + "a2"]: ["6 kg"],
      [Gr + "a3"]: ["휘어진 활대가 원래 모양으로 돌아가려는 탄성력이 시위를 통해 화살을 밀어서"],
      [Gr + "a5"]: ["탄성력"],
      [Gr + "d2"]: ["탄성 한계를 넘으면 원래 모양으로 돌아오지 않아서"],
      [Gr + "g1-1"]: ["질량은 지구에서와 같다"],
      [Gr + "g1-3"]: ["지구"],
      [Gr + "g2-1"]: ["용수철저울"],
      [Gr + "g2-3"]: ["중력이 계속 아래로 작용해서"],
      [Fr + "c1"]: ["왼쪽"],
      [Fr + "c2"]: ["거친 시멘트 바닥"],
      [Fr + "c3"]: ["책을 10권 넣은 상자"],
      [Fr + "p1"]: ["마찰력을 크게 해 미끄러지지 않게 하려고"],
      [Fr + "p2"]: ["마찰력을 줄여 부드럽게 움직이게 하려고"],
      [Fr + "a1"]: ["마찰력을 크게 해 미끄러지지 않게 하려고"],
      [Fr + "a2"]: ["마찰력을 줄이려고"],
      [Fr + "a3"]: ["거의 같다"],
      [Fr + "a5"]: ["비탈 위쪽"],
      [Fr + "d1"]: ["5 N"],
      [Fr + "d2"]: ["스톤과 얼음 사이 마찰력을 줄여 더 멀리 가게 하려고"],
      [Fr + "g1-1"]: ["오른쪽"],
      [Fr + "g2-1"]: ["나무 도막의 무게"],
      [Fr + "g2-3"]: ["자전거 브레이크로 바퀴를 멈출 때"],
      [Fr + "g3-3"]: ["마찰력은 접촉 면적과 거의 관계없다"],
      [Bu + "c1"]: ["위쪽"],
      [Bu + "c2"]: ["3 N"],
      [Bu + "c3"]: ["구명조끼"],
      [Bu + "p1"]: ["점점 커진다"],
      [Bu + "p2"]: ["속이 비어 물에 잠기는 부피가 커서 부력이 중력만큼 커지기 때문"],
      [Bu + "a1"]: ["몸이 다 잠긴 뒤에는 깊이와 관계없이 부력이 같다"],
      [Bu + "a2"]: ["공기의 부력이 풍선에 작용하는 중력보다 커서"],
      [Bu + "a3"]: ["쇠공에도 부력이 작용하지만 중력보다 작다"],
      [Bu + "a5"]: ["물탱크에 바닷물을 넣어 무게를 늘린다"],
      [Bu + "d1"]: ["약 2 N"],
      [Bu + "d2"]: ["같은 부피의 바닷물이 민물보다 무거워 부력이 커서"],
      [Bu + "g1-3"]: ["중력과 부력이 평형을 이룬다"],
      [Bu + "g2-1"]: ["떠오른다"],
      [Bu + "g2-3"]: ["그릇 모양이 물에 잠기는 부피를 크게 해 부력이 커져서"],
      [Bu + "g3-3"]: ["더 깊이 잠겨 부력이 커진다"],
      [Bu + "g4-3"]: ["같다"],
      "r1-01": ["N"],
      "r1-02": ["중력"],
      "r1-03": ["탄성력"],
      "r1-04": ["마찰력"],
      "r1-05": ["부력"],
      "r1-06": ["무게"],
      "r1-07": ["힘의 평형"],
      "r1-10": ["29.4 N"],
      "r1-11": ["아무것도 매달지 않고 영점을 맞춘다", "물체를 고리에 매단다", "눈금을 읽는다"],
      "r1-12": ["마찰력을 줄여 공이 잘 굴러가게 하려고"],
      "r1-13": ["물의 부력이 위로 작용해서"],
      "r1-15": ["미끄럼틀 위쪽"],
      "r1-16": ["지구에서보다 작아진다"],
      "r1-18": ["얼음과 날 사이의 마찰력이 작아서"],
      "r1-19": ["0이다"],
      "r1-22": ["20 cm"],
      "r1-24": ["같다"],
      "r2-01": ["고무찰흙을 눌러 납작하게 만들었다"],
      "r2-02": ["kg"],
      "r2-03": ["물체가 변형된 방향과 반대 방향"],
      "r2-04": ["접촉면이 거칠수록"],
      "r2-05": ["공기 중 무게 − 물속 용수철저울 눈금"],
      "r2-06": ["힘의 평형"],
      "r2-07": ["9.8 N"],
      "r2-10": ["60 kg"],
      "r2-12": ["마찰력"],
      "r2-13": ["물에 잠기는 부피가 줄어 부력이 작아져서"],
      "r2-15": ["그대로다"],
      "r2-16": ["50 kg"],
      "r2-18": ["A팀 쪽으로 움직인다"],
      "r2-19": ["사포 판"],
      "r2-22": ["미는 힘만큼 커졌다"],
      "r2-24": ["얕아진다"],
      "r3-01": ["물체의 색깔"],
      "r3-02": ["N"],
      "r3-03": ["탄성력"],
      "r3-04": ["물체가 움직이려는 방향과 반대"],
      "r3-05": ["물속과 공기 속 모두"],
      "r3-06": ["물체가 가진 물질의 양이다"],
      "r3-07": ["큰 힘에서 작은 힘을 뺀다"],
      "r3-10": ["98 N"],
      "r3-12": ["마찰력을 크게 하려고"],
      "r3-13": ["공기의 부력이 열기구에 작용하는 중력보다 커서"],
      "r3-15": ["같다"],
      "r3-16": ["그대로 균형을 이룬다"],
      "r3-18": ["나무공"],
      "r3-19": ["마찰 때문에 부품이 닳고 열이 난다"],
      "r3-22": ["5 N"],
      "r3-24": ["물"],
      },
    });
  });
});
