import { describe, expect, it } from "vitest";
import type { Problem } from "@/lib/content/types";
import { checkUnit, circled, nums, pick, unitProblems } from "./science-key";

/**
 * 중3 운동과 에너지 (T150) 정답 검증.
 * 속력 = 거리 ÷ 시간, 자유 낙하 속력 = 9.8 × 시간, 떨어진 거리 = 4.9 × 시간², 중력 = 9.8 × 질량,
 * 일 = 힘 × 거리, 위치 에너지 = 9.8 × 질량 × 높이, 운동 에너지 = ½ × 질량 × 속력² 으로 지문의 수를 다시 계산한다.
 * 역학적 에너지 보존 문제는 처음 에너지에서 위치 에너지를 빼 운동 에너지를 구하고, 속력은 √(2 × 운동 에너지 ÷ 질량)으로 구한다.
 * 다중 섬광·낙하 속력·들어 올리기·에너지 기록표는 같은 식으로 다시 만들어 맞는지 본다.
 * 사실 표는 2022 개정 중학교 과학 3 「운동과 에너지」 내용으로 검토했다.
 */
const n = nums;
const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
const G = 9.8;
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
const orderBy =
  (score: (item: string) => number, desc = false) =>
  (_: string, p: Problem) =>
    p.answer.kind === "order"
      ? [...p.answer.items].sort((a, b) =>
          desc ? score(b) - score(a) : score(a) - score(b),
        )
      : bad("순서");

/* ---------- 물리 식 ---------- */
const ep = (m: number, h: number) => r6(G * m * h);
const ek = (m: number, v: number) => r6(0.5 * m * v * v);
const speedAt = (t: number) => r6(G * t);
const dist = (t: number) => r6(0.5 * G * t * t);
const vFromH = (h: number) => r6(Math.sqrt(2 * G * h));
const vFromEk = (m: number, e: number) => r6(Math.sqrt((2 * e) / m));
/** "36 km/h" 같은 빠르기를 m/s 로 */
const mps = (s: string) => {
  const [v, u] = s.split(" ");
  const k: Record<string, number> = { "m/s": 1, "km/h": 1 / 3.6, "cm/s": 0.01 };
  return Number(v) * (k[u] ?? bad(u));
};

/* ---------- 사실 표 ---------- */
const EXAMPLE: Record<string, string> = {
  "등속 운동": "일정한 빠르기로 움직이는 에스컬레이터",
  "자유 낙하 운동": "진공 속에서 떨어지는 쇠구슬",
  "일의 양이 0": "가방을 든 채 수평으로 걷기",
};
const UNIT: Record<string, string> = { 속력: "m/s", 일: "J", 힘: "N" };
const FORMULA: Record<string, string> = {
  "위치 에너지": "9.8 × 질량 × 기준면으로부터의 높이",
  "운동 에너지": "½ × 질량 × 속력²",
  "중력에 대해 한 일": "9.8 × 질량 × 들어 올린 높이",
};
const DID_WORK: Record<string, boolean> = {
  "벽을 밀었지만 움직이지 않았다": false,
  "상자를 선반 위로 들어 올렸다": true,
  "가방을 든 채 수평으로 걸었다": false,
  "수레를 밀어 앞으로 옮겼다": true,
  "역기를 든 채 가만히 서 있었다": false,
};
const FALL_TRUE: Record<string, boolean> = {
  "위치 에너지가 감소한다": true,
  "운동 에너지가 감소한다": false,
  "속력이 증가한다": true,
  "역학적 에너지가 증가한다": false,
  "높이가 낮아진다": true,
};
const MOVING: Record<string, boolean> = {
  "정지한 자동차": false,
  "굴러가는 공": true,
  "높은 선반 위의 책": false,
  "날아가는 비행기": true,
  "바닥에 놓인 상자": false,
};

const NODES = [
  "s.m3.motion.uniform",
  "s.m3.motion.fall",
  "s.m3.motion.work",
  "s.m3.motion.energy",
];
const problems = unitProblems(NODES, "s.m3.ut.motion");
const Un = "s.m3.motion.uniform/",
  Fa = "s.m3.motion.fall/",
  Wk = "s.m3.motion.work/",
  En = "s.m3.motion.energy/";
const get = (id: string) => problems.get(id) ?? bad(id);

/* ---------- 기록표 ---------- */
const colTable = (p: Problem, row = 0) => {
  const t = cfg(p);
  return new Map(
    t.headers.slice(1).map((h, i) => [Number(h), Number(t.rows[row][1 + i])]),
  );
};
const FLASH = colTable(get(Un + "r1"));
const DROP = colTable(get(Fa + "r1"));
const EP = colTable(get(En + "r1"), 0);
const EK = colTable(get(En + "r1"), 1);
const at = (m: Map<number, number>, k: number) => m.get(k) ?? bad(String(k));
const LIFT = new Map(
  cfg(get(Wk + "r1")).rows.map((r) => [
    r[0],
    [Number(r[1]), Number(r[2])] as const,
  ]),
);
const lifted = (k: string) => {
  const [m, h] = LIFT.get(k) ?? bad(k);
  return ep(m, h);
};
const FLASH_T = [...FLASH.keys()];
const step = () => r6(at(FLASH, FLASH_T[1]) - at(FLASH, FLASH_T[0]));
const cmps = () => r6(step() / FLASH_T[1]);
const BALL = 2;
const TOTAL = () => at(EP, Math.max(...EP.keys()));

describe("운동과 에너지 정답 (개념 노드와 단원 평가)", () => {
  it("기록표: 섬광 간격 일정, 낙하 속력 9.8 × t, 들어 올린 일, 에너지 합 일정", () => {
    const pos = [...FLASH.values()];
    expect(pos.every((x, i) => i === 0 || r6(x - pos[i - 1]) === step())).toBe(
      true,
    );
    for (const [t, v] of DROP) expect(v, `${t} s`).toBe(speedAt(t));
    for (const [h, e] of EP) {
      expect(e, `${h} m 위치`).toBe(ep(BALL, h));
      expect(r6(e + at(EK, h)), `${h} m 합`).toBe(TOTAL());
    }
    expect(lifted("A")).toBe(lifted("C"));
  });

  it("기록표 다시 읽기, 지문의 수로 다시 계산, 사실 표, 정답 글", () => {
    checkUnit(problems, {
      numbers: {
        [Un + "c2"]: (s) => n(s)[0] / n(s)[1],
        [Un + "r1"]: () => step(),
        [Un + "r2"]: () => cmps(),
        [Un + "a1"]: (s) => r6(n(s)[0] * n(s)[1]),
        [Un + "a2"]: (s) => n(s)[1] / n(s)[0],
        [Un + "a3"]: (s) => r6(cmps() * n(s)[0]),
        [Un + "a5"]: (s) => n(s)[0] * n(s)[2],
        [Un + "d1"]: (s) => n(s)[0] / n(s)[1],
        [Un + "d2"]: (s) => r6(n(s)[0] / 3.6),
        [Un + "g1-1"]: (s) => r6(at(FLASH, n(s)[1]) - at(FLASH, n(s)[0])),
        [Un + "g1-2"]: () => r6(cmps() / 100),
        [Un + "g1-3"]: (s) => r6(cmps() * n(s)[0]),
        [Un + "g2-2"]: (s) => (n(s)[1] - n(s)[0]) * n(s)[2],
        [Un + "g3-1"]: (s) => (n(s)[0] + n(s)[2]) / n(s)[1],
        [Un + "g3-2"]: (s) => {
          const half = (n(s)[0] * 1000) / 2;
          return r6((2 * half) / (half / n(s)[1] + half / n(s)[2]));
        },
        [Un + "g3-3"]: (s) => n(s)[0] / (n(s)[1] + n(s)[2]),
        [Fa + "c3"]: (s) => r6(G * n(s)[0]),
        [Fa + "r1"]: (s) => at(DROP, n(s)[0]),
        [Fa + "r2"]: () => r6(at(DROP, 1) - at(DROP, 0)),
        [Fa + "r3"]: (s) =>
          r6(at(DROP, 3) + (n(s)[0] - 3) * (at(DROP, 1) - at(DROP, 0))),
        [Fa + "a1"]: (s) => r6(G * n(s)[0]),
        [Fa + "a2"]: (s) => speedAt(n(s)[0]),
        [Fa + "a4"]: (s) => dist(n(s)[0]),
        [Fa + "d2"]: (s) => dist(n(s)[0]),
        [Fa + "g1-1"]: (s) => r6(at(DROP, n(s)[1]) - at(DROP, n(s)[0])),
        [Fa + "g1-2"]: (s) => r6(at(DROP, n(s)[1]) - at(DROP, n(s)[0])),
        [Fa + "g2-1"]: (s) => r6(n(s)[0] / G),
        [Fa + "g2-2"]: (s) => dist(n(s)[0]),
        [Fa + "g3-1"]: (s) => r6(n(s)[0] / G),
        [Fa + "g3-2"]: (s) => r6(dist(n(s)[1]) - dist(n(s)[0])),
        [Wk + "c1"]: (s) => n(s)[0] * n(s)[1],
        [Wk + "p1"]: (s) => ep(n(s)[0], n(s)[1]),
        [Wk + "r1"]: () => lifted("A"),
        [Wk + "r2"]: () => lifted("B"),
        [Wk + "a1"]: (s) => n(s)[0] * n(s)[1],
        [Wk + "a2"]: (s) => r6(n(s)[1] / (G * n(s)[0])),
        [Wk + "a4"]: (s) => n(s)[1] / n(s)[0],
        [Wk + "a5"]: (s) => ep(n(s)[0], n(s)[1]),
        [Wk + "d2"]: (s) => r6(ep(n(s)[0], n(s)[2]) / n(s)[1]),
        [Wk + "g1-1"]: () => lifted("C"),
        [Wk + "g1-2"]: () =>
          r6([...LIFT.keys()].reduce((a, k) => a + lifted(k), 0)),
        [Wk + "g2-2"]: (s) => ep(n(s)[0], n(s)[1]),
        [Wk + "g2-3"]: (s) => (n(s)[0] * n(s)[1]) / n(s)[2],
        [Wk + "g3-1"]: (s) => ep(n(s)[0], n(s)[1]),
        [Wk + "g3-2"]: (s) => n(s)[0] * n(s)[1],
        [En + "c1"]: (s) => ep(n(s)[0], n(s)[1]),
        [En + "c2"]: (s) => ek(n(s)[0], n(s)[1]),
        [En + "r1"]: (s) => at(EP, n(s)[0]),
        [En + "r2"]: (s) => at(EK, n(s)[0]),
        [En + "r3"]: (s) => r6(at(EP, n(s)[0]) + at(EK, n(s)[0])),
        [En + "a1"]: (s) => ep(n(s)[0], n(s)[1]),
        [En + "a2"]: (s) => ek(n(s)[0], n(s)[1]),
        [En + "a3"]: () => vFromEk(BALL, at(EK, 0)),
        [En + "a5"]: (s) => n(s)[0],
        [En + "d2"]: (s) => n(s)[0] - n(s)[1],
        [En + "g1-1"]: (s) => at(EK, n(s)[0]),
        [En + "g1-2"]: () => {
          const hit = [...EP.keys()].filter((h) => at(EP, h) === at(EK, h));
          return hit.length === 1 ? hit[0] : bad("같은 높이");
        },
        [En + "g1-3"]: (s) => r6(at(EP, n(s)[0]) - at(EP, n(s)[1])),
        [En + "g2-1"]: (s) => ep(n(s)[0], n(s)[1]),
        [En + "g2-2"]: (s) => ek(n(s)[0], n(s)[1]),
        [En + "g3-1"]: (s) => vFromH(n(s)[0]),
        [En + "g3-2"]: (s) => r6((n(s)[0] * n(s)[0]) / (2 * G)),
        [En + "g4-1"]: (s) => ep(n(s)[0], n(s)[1] - n(s)[2]),
        [En + "g4-2"]: (s) => vFromH(n(s)[1]),
        [En + "g4-3"]: (s) => r6(ep(n(s)[0], n(s)[1]) + ek(n(s)[0], n(s)[2])),
        "r1-09": (s) => n(s)[0] / (n(s)[1] * 60),
        "r1-10": (s) => r6(G * n(s)[0]),
        "r1-11": (s) => speedAt(n(s)[0]),
        "r1-13": (s) => n(s)[0] * n(s)[1],
        "r1-14": (s) => ep(n(s)[0], n(s)[1]),
        "r1-15": (s) => ek(n(s)[0], n(s)[1]),
        "r1-17": (s) => dist(n(s)[0]),
        "r1-19": (s) => ep(n(s)[0], n(s)[1]),
        "r1-22": (s) => vFromH(n(s)[0]),
        "r1-23": (s) => (n(s)[0] + n(s)[2]) / n(s)[1],
        "r1-24": (s) => n(s)[0] / 2,
        "r1-25": (s) => vFromH(n(s)[0]),
        "r2-09": (s) => r6(n(s)[0] / 3.6),
        "r2-10": (s) => r6(n(s)[0] / G),
        "r2-11": (s) => r6(n(s)[0] / G),
        "r2-13": (s) => n(s)[1] / n(s)[0],
        "r2-14": (s) => r6(n(s)[1] / (G * n(s)[0])),
        "r2-15": (s) => vFromEk(n(s)[0], n(s)[1]),
        "r2-17": (s) => r6(dist(n(s)[1]) - dist(n(s)[0])),
        "r2-19": (s) => n(s)[0] * n(s)[1],
        "r2-22": (s) => ek(n(s)[0], n(s)[1]),
        "r2-23": (s) => n(s)[0] / (n(s)[1] + n(s)[2]),
        "r2-24": (s) => r6(n(s)[0] / (n(s)[1] + 1)),
        "r2-25": (s) => r6(ek(n(s)[0], n(s)[1]) / 2 / (G * n(s)[0])),
        "r3-09": (s) => n(s)[0] / n(s)[1],
        "r3-10": (s) => r6(G * n(s)[0]),
        "r3-11": (s) => speedAt(n(s)[0]),
        "r3-13": (s) => ep(n(s)[0], n(s)[1]),
        "r3-14": (s) => ep(n(s)[0], n(s)[1]),
        "r3-15": (s) => ek(n(s)[0], n(s)[1]),
        "r3-17": (s) => dist(n(s)[0]),
        "r3-19": (s) => ep(n(s)[1], n(s)[0]),
        "r3-22": (s) => r6(ek(n(s)[0], n(s)[2]) - ek(n(s)[0], n(s)[1])),
        "r3-23": (s) => {
          const [d1, v1, d2, v2] = n(s);
          return r6(((d1 + d2) * 1000) / ((d1 * 1000) / v1 + (d2 * 1000) / v2));
        },
        "r3-24": (s) => vFromH(n(s)[0]),
        "r3-25": (s) => {
          const [m, v, q, p] = n(s);
          return r6((ek(m, v) * (1 - p / q)) / (G * m));
        },
      },
      facts: {
        "r1-08": matchOf(look(EXAMPLE)),
        "r2-08": matchOf(look(UNIT)),
        "r3-08": matchOf(look(FORMULA)),
        "r1-21": setOf(fact(DID_WORK)),
        "r2-21": (s) => pick(circled(s.split(" 대해 ")[1]), fact(FALL_TRUE)),
        "r3-21": setOf(fact(MOVING)),
        "r2-12": orderBy(mps, true),
        "r3-12": orderBy((x) => ep(1, n(x)[0])),
      },
      key: {
        [En + "c3"]: ["4배가 된다"],
        [En + "p1"]: ["위치 에너지는 줄고 운동 에너지는 는다"],
        [En + "p2"]: ["일정하다"],
        [En + "a4"]: ["가장 낮은 곳"],
        [En + "d1"]: ["역학적 에너지 일부가 열이나 소리 에너지로 바뀌어서"],
        [En + "g2-3"]: ["8배가 된다"],
        [En + "g3-3"]: ["같다"],
        [Fa + "c1"]: ["공기 저항 없이 중력만 받아 떨어지는 운동"],
        [Fa + "c2"]: ["9.8 m/s"],
        [Fa + "p1"]: ["동시에 떨어진다"],
        [Fa + "p2"]: ["공기 저항을 크게 받아서"],
        [Fa + "a3"]: ["동시에 바닥에 닿는다"],
        [Fa + "a5"]: ["원점을 지나는 기울어진 직선"],
        [Fa + "d1"]: ["일정한 속력으로 내려온다"],
        [Fa + "g1-3"]: ["원점을 지나는 기울어진 직선"],
        [Fa + "g2-3"]: ["지구보다 작다"],
        [Fa + "g3-3"]: ["중력은 2배이지만 1초마다 속력 증가량은 같다"],
        [Un + "c1"]: ["속력과 운동 방향이 일정한 운동"],
        [Un + "c3"]: ["일정한 빠르기로 움직이는 에스컬레이터"],
        [Un + "p1"]: ["원점을 지나는 기울어진 직선"],
        [Un + "p2"]: ["이동 거리"],
        [Un + "r3"]: ["같은 시간 동안 같은 거리를 가는 등속 운동"],
        [Un + "a4"]: ["A가 B보다 빠르다"],
        [Un + "g2-1"]: ["시간축에 나란한 직선"],
        [Un + "g2-3"]: ["운동 방향으로 작용하는 알짜힘이 0이다"],
        [Wk + "c2"]: ["상자를 밀어 앞으로 옮겼다"],
        [Wk + "c3"]: ["J"],
        [Wk + "p2"]: ["0이다"],
        [Wk + "r3"]: ["A와 C"],
        [Wk + "a3"]: ["0이다"],
        [Wk + "d1"]: ["힘은 작아지지만 한 일의 양은 같다"],
        [Wk + "g1-3"]: ["B"],
        [Wk + "g2-1"]: ["줄에 매단 공을 손으로 잡고 가만히 있다"],
        [Wk + "g3-3"]: ["필요한 힘이 작아져서"],
        "r1-01": ["이동 거리 ÷ 걸린 시간"],
        "r1-02": ["자유 낙하 운동"],
        "r1-03": ["힘 × 힘의 방향으로 이동한 거리"],
        "r1-04": ["위치 에너지"],
        "r1-05": ["½ × 질량 × 속력²"],
        "r1-06": ["속력"],
        "r1-07": ["1 N의 힘으로 물체를 힘의 방향으로 1 m 이동시킨 일"],
        "r1-12": [
          "공을 높은 곳에 들고 있다",
          "떨어지며 위치 에너지가 운동 에너지로 바뀐다",
          "바닥에 닿기 직전 운동 에너지가 가장 크다",
        ],
        "r1-16": ["B의 직선이 더 가파르다"],
        "r1-18": ["동시에 닿고, 질량이 큰 쪽의 운동 에너지가 더 크다"],
        "r1-20": ["첫 번째 언덕보다 낮게 한다"],
        "r2-01": ["일정한 속력으로 움직이는 무빙워크"],
        "r2-02": ["9.8 m/s"],
        "r2-03": ["책상을 밀었지만 움직이지 않았다"],
        "r2-04": ["운동 에너지"],
        "r2-05": ["9.8 × 질량 × 높이"],
        "r2-06": ["이동 거리"],
        "r2-07": ["역학적 에너지"],
        "r2-16": ["쇠공이 먼저 닿는다"],
        "r2-18": ["같다"],
        "r2-20": ["위치 에너지와 운동 에너지가 같다"],
        "r3-01": ["J"],
        "r3-02": ["원점을 지나는 기울어진 직선"],
        "r3-03": ["9.8 × m N"],
        "r3-04": ["보존된다"],
        "r3-05": ["위치 에너지"],
        "r3-06": ["정지해 있는 물체"],
        "r3-07": ["시간축에 나란한 직선"],
        "r3-16": ["B가 A의 9배이다"],
        "r3-18": ["0이다"],
        "r3-20": ["가장 낮은 곳"],
      },
    });
  });
});
