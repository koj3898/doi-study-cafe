import { describe, expect, it } from "vitest";
import type { Problem } from "@/lib/content/types";
import { checkUnit, circled, nums, pick, unitProblems } from "./science-key";

/**
 * 중3 수권과 해수의 순환 (T149) 정답 검증.
 * 염분은 해수 1 kg에 녹아 있는 염류의 g 수(염류 ÷ 해수 kg)로, 섞은 해수는 염류의 합 ÷ 해수의 합으로,
 * 염분비 일정 법칙 문제는 염분 35 psu 기록표의 염류 질량 × (염분 ÷ 35)로 다시 계산한다.
 * 물의 분포·수온·해수면 기록표는 표를 다시 읽고, 만조·간조 시각은 분으로 바꾸어 12시간 25분씩 더한다.
 * 층·해류·물의 종류 짝과 모두 고르기는 사실 표로 확인한다.
 * 사실 표는 2022 개정 중학교 과학 3 「수권과 해수의 순환」 내용으로 검토했다.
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

/* ---------- 염분 ---------- */
/** 염류 g, 해수 kg → psu */
const psu = (salt: number, kg: number) => r6(salt / kg);
/** [염분, kg] 들을 섞은 염분 */
const mix = (...xs: [number, number][]) =>
  psu(
    xs.reduce((a, [s, k]) => a + s * k, 0),
    xs.reduce((a, [, k]) => a + k, 0),
  );
/** 염분비 일정: 35 psu 에서 x g 인 염류가 염분 S 에서는 */
const scaled = (x35: number, S: number) => r6((x35 * S) / 35);

/* ---------- 시각 ---------- */
const HALF = 12 * 60 + 25;
const clock = (h: number, m: number, add: number) => {
  const t = (h * 60 + m + add) % (24 * 60);
  return [Math.floor(t / 60), t % 60] as const;
};
const minuteAt = (h: number, m: number, add: number, wantH: number) => {
  const [hh, mm] = clock(h, m, add);
  return hh === wantH ? mm : bad(`${hh}시`);
};
const toMin = (s: string) => {
  const m = s.match(/(\d+)시 (\d+)분/) ?? bad(s);
  return Number(m[1]) * 60 + Number(m[2]);
};

/* ---------- 사실 표 ---------- */
const LAYER: Record<string, string> = {
  혼합층: "바람에 섞여 수온이 거의 일정하다",
  "수온 약층": "깊어질수록 수온이 빠르게 낮아진다",
  심해층: "수온이 낮고 거의 일정하다",
};
const CURRENT: Record<string, string> = {
  "동한 난류": "따뜻한 해류로 동해안을 따라 북쪽으로 흐른다",
  "북한 한류": "차가운 해류로 동해에서 남쪽으로 흐른다",
  "황해 난류": "따뜻한 해류로 황해로 흐른다",
};
const WATER: Record<string, string> = {
  빙하: "담수 가운데 가장 많은 얼어 있는 물",
  지하수: "땅속에 스며 있는 담수",
  해수: "염류가 녹아 있는 짠물",
};
/** 염분을 높이는가 */
const RAISE: Record<string, boolean> = {
  "증발량이 늘어난다": true,
  "강수량이 늘어난다": false,
  "강물이 많이 흘러든다": false,
  "바닷물이 언다": true,
  "빙하가 녹아 흘러든다": false,
};
const FRESH: Record<string, boolean> = {
  해수: false,
  빙하: true,
  지하수: true,
  "호수와 하천의 물": true,
};
const WARMC: Record<string, boolean> = {
  "동한 난류": true,
  "북한 한류": false,
  "황해 난류": true,
  "쿠로시오 해류": true,
};

const NODES = [
  "s.m3.ocean.hydro",
  "s.m3.ocean.temp",
  "s.m3.ocean.salt",
  "s.m3.ocean.current",
];
const problems = unitProblems(NODES, "s.m3.ut.ocean");
const Hy = "s.m3.ocean.hydro/",
  Tp = "s.m3.ocean.temp/",
  Sa = "s.m3.ocean.salt/",
  Cu = "s.m3.ocean.current/";
const get = (id: string) => problems.get(id) ?? bad(id);

/* ---------- 기록표 ---------- */
const rowTable = (p: Problem) =>
  Object.fromEntries(cfg(p).rows.map((r) => [r[0], Number(r[1])]));
const colTable = (p: Problem) => {
  const t = cfg(p);
  return Object.fromEntries(
    t.headers.slice(1).map((h, i) => [h, Number(t.rows[0][1 + i])]),
  );
};
const HYD = rowTable(get(Hy + "r1"));
const ION = rowTable(get(Sa + "r1"));
const DEP = colTable(get(Tp + "r1"));
const TIDE = colTable(get(Cu + "r1"));
const hyd = (k: string) => (k in HYD ? HYD[k] : bad(k));
const ion = (k: string) => (k in ION ? ION[k] : bad(k));
const dep = (m: number) => (String(m) in DEP ? DEP[String(m)] : bad(`${m} m`));
const tide = (t: string) => (t in TIDE ? TIDE[t] : bad(t));
const FRESH_KEYS = ["빙하", "지하수", "호수와 하천"];
const freshSum = () => r6(FRESH_KEYS.reduce((a, k) => a + hyd(k), 0));

describe("수권과 해수의 순환 정답 (개념 노드와 단원 평가)", () => {
  it("기록표: 물 분포 합 100 %, 염류 합 35 g, 수온은 깊을수록 낮아짐, 만조 간격 12시간 25분", () => {
    expect(r6(Object.values(HYD).reduce((a, b) => a + b, 0))).toBe(100);
    expect(r6(Object.values(ION).reduce((a, b) => a + b, 0))).toBe(35);
    expect(Object.entries(ION).sort((a, b) => b[1] - a[1])[0][0]).toBe(
      "염화 나트륨",
    );
    const temps = Object.values(DEP);
    expect(temps.every((t, i) => i === 0 || t <= temps[i - 1])).toBe(true);
    const times = Object.keys(TIDE);
    expect(toMin(times[2]) - toMin(times[0])).toBe(HALF);
    expect(toMin(times[3]) - toMin(times[1])).toBe(HALF);
    expect(tide(times[0])).toBeGreaterThan(tide(times[1]));
  });

  it("기록표 다시 읽기, 지문의 수로 다시 계산, 사실 표, 정답 글", () => {
    const times = Object.keys(TIDE);
    checkUnit(problems, {
      numbers: {
        [Hy + "r1"]: () => freshSum(),
        [Hy + "r2"]: () => r6(hyd("지하수") + hyd("호수와 하천")),
        [Hy + "a3"]: (s) => r6((n(s)[0] * hyd("지하수")) / 100),
        [Hy + "d2"]: (s) => r6((n(s)[0] * hyd("호수와 하천")) / 100),
        [Hy + "g1-1"]: () => r6(hyd("해수") - freshSum()),
        [Hy + "g1-2"]: () => r6(hyd("빙하") + hyd("지하수")),
        [Hy + "g3-3"]: (s) =>
          r6((n(s)[0] * (hyd("지하수") + hyd("호수와 하천"))) / 100),
        [Tp + "r1"]: (s) => dep(n(s)[0]),
        [Tp + "r2"]: (s) => dep(n(s)[0]) - dep(n(s)[1]),
        [Tp + "a3"]: (s) => dep(n(s)[0]) - dep(n(s)[1]),
        [Tp + "g1-1"]: (s) => n(s)[1] - n(s)[0],
        [Tp + "g1-2"]: (s) => n(s)[1] - n(s)[0],
        [Tp + "g3-2"]: (s) =>
          r6(((dep(n(s)[0]) - dep(n(s)[1])) / (n(s)[1] - n(s)[0])) * n(s)[2]),
        [Sa + "c2"]: (s) => psu(n(s)[1], n(s)[0]),
        [Sa + "r1"]: () => r6(Object.values(ION).reduce((a, b) => a + b, 0)),
        [Sa + "r2"]: () => r6(ion("염화 나트륨") + ion("염화 마그네슘")),
        [Sa + "a1"]: (s) => n(s)[0] * n(s)[1],
        [Sa + "a2"]: (s) => psu(n(s)[1], n(s)[0] / 1000),
        [Sa + "a4"]: (s) => scaled(ion("염화 마그네슘"), n(s)[0]),
        [Sa + "g1-1"]: () => r6(35 - ion("기타")),
        [Sa + "g1-2"]: () =>
          r6(
            Object.entries(ION)
              .filter(([k]) => k.startsWith("황산"))
              .reduce((a, [, v]) => a + v, 0),
          ),
        [Sa + "g2-1"]: (s) => n(s)[0] * n(s)[1],
        [Sa + "g2-2"]: (s) => mix([n(s)[0], n(s)[1]], [0, n(s)[2]]),
        [Sa + "g3-1"]: (s) => scaled(ion("염화 나트륨"), n(s)[0]),
        [Sa + "g3-2"]: (s) => psu(n(s)[0] * n(s)[1], n(s)[2] / 1000),
        [Sa + "g4-1"]: (s) => mix([n(s)[0], n(s)[1]], [n(s)[2], n(s)[3]]),
        [Sa + "g4-2"]: (s) =>
          r6(((n(s)[0] * n(s)[1]) / n(s)[2] - n(s)[1]) * 1000),
        [Sa + "g4-3"]: (s) => r6((n(s)[1] / ion("염화 마그네슘")) * 35),
        [Cu + "r1"]: () => r6(tide(times[0]) - tide(times[1])),
        [Cu + "r3"]: () => toMin(times[2]) - toMin(times[0]) - 12 * 60,
        [Cu + "a4"]: () => r6(tide(times[2]) - tide(times[1])),
        [Cu + "g1-1"]: () => tide(times[1]),
        [Cu + "g1-3"]: () => toMin(times[2]) - toMin(times[1]),
        [Cu + "g3-2"]: (s) => minuteAt(n(s)[2], n(s)[3], 2 * HALF, n(s)[4]),
        "r1-09": (s) => n(s)[0] * n(s)[1],
        "r1-11": (s) => psu(n(s)[1], n(s)[0] / 1000),
        "r1-15": (s) => r6(n(s)[0] - n(s)[1]),
        "r1-17": (s) => scaled(n(s)[2], n(s)[3]),
        "r1-22": (s) => mix([n(s)[0], n(s)[1]], [n(s)[2], n(s)[3]]),
        "r1-23": (s) => minuteAt(n(s)[2], n(s)[3], HALF, n(s)[4]),
        "r1-24": (s) => r6(((n(s)[0] * n(s)[1]) / n(s)[2] - n(s)[1]) * 1000),
        "r1-25": (s) => r6((n(s)[1] / n(s)[4]) * n(s)[2]),
        "r2-09": (s) => psu(n(s)[1], n(s)[0] / 1000),
        "r2-11": (s) => n(s)[0] - n(s)[1],
        "r2-15": (s) => r6(n(s)[2] * n(s)[3]),
        "r2-17": (s) => scaled(n(s)[2], n(s)[3]),
        "r2-22": (s) => psu(n(s)[0] * n(s)[1], n(s)[2]),
        "r2-23": (s) => r6(n(s)[0] - n(s)[1]),
        "r2-24": (s) => {
          const [s1, k1, k2, S] = n(s);
          return r6((S * (k1 + k2) - s1 * k1) / k2);
        },
        "r2-25": (s) => minuteAt(n(s)[2], n(s)[3], 3 * HALF, n(s)[4]),
        "r3-09": (s) => psu(n(s)[1], n(s)[0]),
        "r3-11": (s) => r6(n(s)[0] - n(s)[1]),
        "r3-15": (s) => r6(n(s)[2] * n(s)[3]),
        "r3-17": (s) => scaled(n(s)[4], n(s)[0]),
        "r3-22": (s) => mix([n(s)[0], n(s)[1]], [n(s)[2], n(s)[3]]),
        "r3-23": (s) => minuteAt(n(s)[2], n(s)[3], HALF, n(s)[4]),
        "r3-24": (s) => r6(((n(s)[0] * n(s)[1]) / n(s)[2] - n(s)[1]) * 1000),
        "r3-25": (s) => r6((n(s)[1] / n(s)[0] / n(s)[4]) * n(s)[2]),
      },
      facts: {
        "r1-08": matchOf(look(LAYER)),
        "r2-08": matchOf(look(CURRENT)),
        "r3-08": matchOf(look(WATER)),
        "r1-21": setOf(fact(RAISE)),
        "r2-21": setOf(fact(FRESH)),
        "r3-21": setOf(fact(WARMC)),
      },
      key: {
        [Cu + "c1"]: ["바람"],
        [Cu + "c2"]: ["난류"],
        [Cu + "c3"]: ["쿠로시오 해류"],
        [Cu + "p1"]: ["만조"],
        [Cu + "p2"]: ["조차"],
        [Cu + "r2"]: ["04시 00분과 16시 25분"],
        [Cu + "a1"]: ["조경 수역"],
        [Cu + "a2"]: ["간조"],
        [Cu + "a3"]: ["따뜻한 해류로 동해안을 따라 북쪽으로 흐른다"],
        [Cu + "a5"]: ["조차가 큰 바닷가"],
        [Cu + "d1"]: ["저위도의 열을 고위도로 운반한다"],
        [Cu + "d2"]: ["남쪽"],
        [Cu + "g1-2"]: ["16시 25분"],
        [Cu + "g2-1"]: ["북한 한류"],
        [Cu + "g2-2"]: ["썰물"],
        [Cu + "g2-3"]: ["수온이 높다"],
        [Cu + "g3-1"]: ["동한 난류가 강해져서"],
        [Cu + "g3-3"]: ["조차가 크고 바다가 얕아서"],
        [Hy + "c1"]: ["해수"],
        [Hy + "c2"]: ["빙하"],
        [Hy + "c3"]: ["지구에 있는 물 전체"],
        [Hy + "p1"]: ["호수와 하천의 물, 지하수"],
        [Hy + "p2"]: ["비가 적게 와도 이용할 수 있어서"],
        [Hy + "r3"]: ["호수와 하천"],
        [Hy + "a1"]: ["염류를 없애는 해수 담수화"],
        [Hy + "a2"]: ["양치할 때 컵을 쓴다"],
        [Hy + "a4"]: ["바닷물이 땅속으로 스며들어 지하수가 짜진다"],
        [Hy + "a5"]: ["하천에 쓰레기를 버린다"],
        [Hy + "d1"]: ["태양 에너지"],
        [Hy + "g1-3"]: ["약 2배"],
        [Hy + "g2-1"]: ["해수"],
        [Hy + "g2-2"]: ["빙하"],
        [Hy + "g2-3"]: ["공업용수"],
        [Hy + "g3-1"]: ["해수의 양이 늘고 해수면이 높아진다"],
        [Hy + "g3-2"]: ["빗물이 땅속으로 스며들지 못해서"],
        [Sa + "c1"]: ["염화 나트륨"],
        [Sa + "c3"]: ["염화 마그네슘"],
        [Sa + "p1"]: ["높다"],
        [Sa + "p2"]: ["염분이 달라도 염류 사이의 비율은 일정하다"],
        [Sa + "r3"]: ["염화 마그네슘"],
        [Sa + "a3"]: ["낮다"],
        [Sa + "a5"]: ["큰 강물이 많이 흘러들어서"],
        [Sa + "d1"]: ["염분이 매우 높아 물의 밀도가 커서"],
        [Sa + "d2"]: ["높아진다"],
        [Sa + "g1-3"]: ["약 78 %"],
        [Sa + "g2-3"]: ["증발이 많고 비가 적은 중위도 바다"],
        [Sa + "g3-3"]: ["해수가 오랜 세월 순환하며 골고루 섞여서"],
        [Tp + "c1"]: ["혼합층"],
        [Tp + "c2"]: ["수온 약층"],
        [Tp + "c3"]: ["심해층"],
        [Tp + "p1"]: ["태양 에너지를 많이 받아서"],
        [Tp + "p2"]: ["위가 따뜻하고 가벼우며 아래가 차갑고 무거워서"],
        [Tp + "r3"]: ["수온 약층"],
        [Tp + "a1"]: ["더 두껍다"],
        [Tp + "a2"]: ["표층 수온이 낮아 깊이에 따른 수온 차이가 작아서"],
        [Tp + "a4"]: ["태양 에너지가 닿지 않아서"],
        [Tp + "a5"]: ["가장 얇다"],
        [Tp + "d1"]: ["심해의 영양염류가 표층으로 올라오기 어렵게 한다"],
        [Tp + "d2"]: ["영양염류가 많아져 플랑크톤이 잘 자라서"],
        [Tp + "g1-3"]: ["100 m에서 200 m"],
        [Tp + "g2-1"]: ["바람의 세기"],
        [Tp + "g2-2"]: ["적도 근처 바다"],
        [Tp + "g2-3"]: ["수온 약층"],
        [Tp + "g3-1"]: ["바람으로 혼합층이 두꺼워지며 아래 찬물과 섞여서"],
        [Tp + "g3-3"]: ["위아래 수온 차가 커져 더 안정해진다"],
        "r1-01": ["해수"],
        "r1-02": ["지하수"],
        "r1-03": ["혼합층"],
        "r1-04": ["염분"],
        "r1-05": ["psu"],
        "r1-06": ["한류"],
        "r1-07": ["간조"],
        "r1-10": ["얇아진다"],
        "r1-12": ["빙하", "지하수", "호수와 하천의 물"],
        "r1-13": ["낮아진다"],
        "r1-14": ["동한 난류와 북한 한류"],
        "r1-16": ["거의 짜지 않다"],
        "r1-18": ["표층 수온이 높아져 위아래 수온 차가 커져서"],
        "r1-19": ["양이 한정되어 있고 오염되면 회복이 어려워서"],
        "r1-20": ["밀물과 썰물 때 해수면 높이의 차이"],
        "r2-01": ["담수"],
        "r2-02": ["호수와 하천의 물"],
        "r2-03": ["심해층"],
        "r2-04": ["염류"],
        "r2-05": ["쿠로시오 해류"],
        "r2-06": ["밀물"],
        "r2-07": ["35 psu"],
        "r2-10": ["적도 근처 바다"],
        "r2-12": ["썰물", "간조", "밀물", "다시 만조"],
        "r2-13": ["강수량이 많아서"],
        "r2-14": ["매우 안정해 위아래 물이 잘 섞이지 않아서"],
        "r2-16": ["더 두껍다"],
        "r2-18": ["해수면이 높아져 갯벌이 물에 잠기기 때문에"],
        "r2-19": ["해수에 염류가 많이 녹아 있어서"],
        "r2-20": ["영양염류와 플랑크톤이 풍부해서"],
        "r3-01": ["약 3 %"],
        "r3-02": ["비가 적게 와도 이용할 수 있다"],
        "r3-03": ["바람"],
        "r3-04": ["염화 마그네슘"],
        "r3-05": ["만조와 간조의 해수면 높이 차이"],
        "r3-06": ["동한 난류"],
        "r3-07": ["염분비 일정 법칙"],
        "r3-10": ["태양 에너지가 닿지 않아서"],
        "r3-12": ["혼합층", "수온 약층", "심해층"],
        "r3-13": ["낮아진다"],
        "r3-14": ["약 두 번"],
        "r3-16": ["낮아진다"],
        "r3-18": ["높다"],
        "r3-19": ["더 따뜻하다"],
        "r3-20": ["달의 인력"],
      },
    });
  });
});
