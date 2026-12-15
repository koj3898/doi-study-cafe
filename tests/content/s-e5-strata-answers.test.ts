import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 초5 지층과 화석 (T114) 정답 검증.
 * - 수를 묻는 문제는 지문의 수를 읽어 다시 계산한다.
 * - 짝 맞추기·환경·암석 문제는 아래 사실 표(교과서 내용)로 정답을 다시 만든다.
 * - 고르기·순서 문제는 정답 글을 따로 적어 두고 비교한다(정답 번호를 바꾸면 실패한다).
 * 사실 표 자체는 테스트가 확인할 수 없으니, 2022 개정 성취기준 6과01-01~03과 교과서 내용으로 검토했다.
 */
const GRAIN_ROCK: Record<string, string> = { 진흙: "이암", 모래: "사암", 자갈: "역암" };
const ROCK_FEEL: Record<string, string> = { 이암: "매끈하다", 사암: "까끌까끌하다", 역암: "울퉁불퉁하다" };
const HOME: Record<string, string> = { 조개: "물속", 물고기: "물속", 산호: "따뜻하고 얕은 바다", 고사리: "따뜻하고 축축한 땅", 털매머드: "추운 땅" };
const WATER = new Set(["조개", "물고기", "산호", "삼엽충"]);
/** 알갱이 크기 기준 (mm): 자갈 2 초과, 모래 1/16 이상 2 이하, 진흙 1/16 미만 */
const SAND_MIN = 1 / 16;
const grainOf = (d: number) => (d > 2 ? "자갈" : d >= SAND_MIN ? "모래" : "진흙");

const nums = (s: string) => [...s.replaceAll(",", "").matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const perms = <T,>(xs: T[]): T[][] => (xs.length <= 1 ? [xs] : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r])));

type Value = number | number[] | string[] | string[][];
function value(p: Problem): Value {
  const a = p.answer;
  switch (a.kind) {
    case "number":
      return a.value;
    case "number-set":
      return [...a.values].sort((x, y) => x - y);
    case "choice":
      return a.correct.map((i) => a.options[i]);
    case "order":
      return a.correct.map((i) => a.items[i]);
    case "match":
      return a.left.map((l, i): [string, string] => [l, a.right[a.correct[i]]]);
    default:
      throw new Error(`정답 없는 형식 ${a.kind}`);
  }
}

/** 지문의 '아래부터 … 차례로 …' 화석 목록 */
const fossilsInOrder = (s: string) => (s.match(/차례로 ([^.]+?)야\./)?.[1] ?? "").split(", ").map((x) => x.trim());

function check(prompt: string, p: Problem, expected: Value) {
  expect(value(p), `${p.id}: ${prompt.slice(0, 40)}`).toEqual(expected);
}

const nodeIds = ["s.e5.strata.layer", "s.e5.strata.rock", "s.e5.strata.fossil"];
const nodeProblems = new Map<string, Problem>();
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) nodeProblems.set(`${id}/${p.id}`, p);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) nodeProblems.set(`${id}/${p.id}`, p);
}
const np = (key: string) => {
  const p = nodeProblems.get(key);
  if (!p) throw new Error(`${key} 없음`);
  return p;
};

/** 노드: 수 문제 다시 계산 */
const nodeNumbers: Record<string, (s: string) => number> = {
  "s.e5.strata.layer/a3": (s) => (nums(s)[2] * 10) / nums(s)[1], // 2 cm ÷ 0.5 mm
  "s.e5.strata.layer/d1": (s) => nums(s)[0] - nums(s)[1] + 1,
  "s.e5.strata.layer/g1-1": (s) => nums(s)[1] + nums(s)[3],
  "s.e5.strata.layer/g1-3": (s) => (nums(s)[2] * 1000) / nums(s)[1],
  "s.e5.strata.layer/g2-2": (s) => (nums(s)[1] / nums(s)[0]) * nums(s)[2],
  "s.e5.strata.layer/g3-2": (s) => (nums(s)[1] * 10) / nums(s)[4],
  "s.e5.strata.rock/a3": (s) => (nums(s)[0] + nums(s)[1]) * nums(s)[2],
  "s.e5.strata.rock/d2": (s) => nums(s)[1] / nums(s)[2],
  "s.e5.strata.rock/g1-2": (s) => nums(s).slice(0, 5).filter((d) => grainOf(d) === "모래").length,
  "s.e5.strata.rock/g2-2": (s) => (nums(s)[2] * nums(s)[1]) / nums(s)[0], // 300 cm × 7/10
  "s.e5.strata.rock/g3-2": (s) => nums(s).slice(2).filter((d) => grainOf(d) === "자갈").length,
  "s.e5.strata.fossil/r3": () => 5 + 8, // 기록표: 삼엽충 5, 조개 8 (바다 생물)
  "s.e5.strata.fossil/a4": (s) => nums(s)[1] * nums(s)[2],
  "s.e5.strata.fossil/g1-2": (s) => nums(s)[2] * nums(s)[3] * nums(s)[1],
  "s.e5.strata.fossil/g2-3": (s) => (nums(s)[2] * 1000) / nums(s)[1],
  "s.e5.strata.fossil/g3-2": (s) => sum(nums(s).slice(0, 3)) * nums(s)[3],
  "s.e5.strata.fossil/g4-1": (s) => nums(s)[3] + nums(s)[4],
};

describe("지층과 화석 개념 노드 정답", () => {
  it.each(Object.entries(nodeNumbers))("%s 수 다시 계산", (key, f) => {
    const p = np(key);
    check(p.prompt, p, f(p.prompt));
  });

  it("짝 맞추기는 사실 표와 같다", () => {
    for (const key of ["s.e5.strata.rock/c2"]) {
      const p = np(key);
      check(p.prompt, p, (value(p) as [string, string][]).map(([l]) => [l, GRAIN_ROCK[l]]));
    }
    const feel = np("s.e5.strata.rock/a4");
    const byFeel: Record<string, string> = { "알갱이가 매우 작아 매끈하다": "이암", "모래 알갱이가 보이고 까끌까끌하다": "사암", "큰 자갈이 박혀 있다": "역암" };
    check(feel.prompt, feel, (value(feel) as [string, string][]).map(([l]) => [l, byFeel[l]]));
    const env = np("s.e5.strata.fossil/a2");
    check(env.prompt, env, (value(env) as [string, string][]).map(([l]) => [l, HOME[l.replace(" 화석", "")]]));
  });

  it("영재 4층: 물속이었던 층과 화석층 순서", () => {
    const p = np("s.e5.strata.fossil/g4-2");
    const list = fossilsInOrder(p.prompt);
    check(p.prompt, p, list.flatMap((f, i) => (WATER.has(f) ? [i + 1] : [])));
  });

  it("고르기·순서 정답", () => {
    const key: Record<string, string[]> = {
      "s.e5.strata.layer/c1": ["지층"],
      "s.e5.strata.layer/c2": ["줄무늬처럼 층이 보인다", "층마다 색깔이 다를 수 있다", "층마다 알갱이 크기가 다를 수 있다"],
      "s.e5.strata.layer/c3": ["평평한 지층"],
      "s.e5.strata.layer/p1": ["㉠ (맨 아래)"],
      "s.e5.strata.layer/p2": ["물에 실려 온 자갈, 모래, 진흙이 쌓인다", "그 위에 또 쌓이면서 아래층이 눌려 단단해진다", "땅이 솟아오르고 깎이면서 지층이 드러난다"],
      "s.e5.strata.layer/r1": ["맨 아래 층"],
      "s.e5.strata.layer/r2": ["자갈"],
      "s.e5.strata.layer/r3": ["실제 지층은 만들어지는 데 아주 오랜 시간이 걸린다"],
      "s.e5.strata.layer/a1": ["자갈층"],
      "s.e5.strata.layer/a2": ["A층", "B층", "C층", "D층"],
      "s.e5.strata.layer/a4": ["층이 쌓일 때마다 물에 실려 온 알갱이가 달랐기 때문이다"],
      "s.e5.strata.layer/a5": ["평평하게 쌓인 뒤에 큰 힘을 받아 휘어졌다"],
      "s.e5.strata.layer/d2": ["세 층이 모두 쌓인 뒤"],
      "s.e5.strata.layer/g1-2": ["나"],
      "s.e5.strata.layer/g2-1": ["흘려보내는 흙의 종류와 양"],
      "s.e5.strata.layer/g2-3": ["실제 지층이 쌓이는 데 걸리는 오랜 시간"],
      "s.e5.strata.layer/g3-1": ["모래층", "진흙층", "자갈층", "화산재층"],
      "s.e5.strata.layer/g3-3": ["아래 층들이 쌓임 → 끊어짐 → 위의 평평한 층이 쌓임"],
      "s.e5.strata.rock/c1": ["퇴적암"],
      "s.e5.strata.rock/c3": ["이암"],
      "s.e5.strata.rock/p1": ["물에 실려 온 알갱이가 쌓인다", "위에 계속 쌓인 것들의 무게로 눌린다", "알갱이 사이를 물에 녹아 있던 물질이 채워 붙인다"],
      "s.e5.strata.rock/p2": ["알갱이 사이를 채워 붙여 주는 물질"],
      "s.e5.strata.rock/r1": ["㉡"],
      "s.e5.strata.rock/r2": ["알갱이의 크기와 색깔"],
      "s.e5.strata.rock/r3": ["모래와 물풀의 양"],
      "s.e5.strata.rock/a1": [GRAIN_ROCK["자갈"]],
      "s.e5.strata.rock/a2": [GRAIN_ROCK["진흙"]],
      "s.e5.strata.rock/a5": ["흩어지는 모래로 남아 단단한 사암이 되기 어렵다"],
      "s.e5.strata.rock/d1": ["물살이 점점 약해졌다"],
      "s.e5.strata.rock/g1-1": [GRAIN_ROCK[grainOf(5)]],
      "s.e5.strata.rock/g1-3": ["모래"],
      "s.e5.strata.rock/g2-1": ["자갈", "모래", "진흙"],
      "s.e5.strata.rock/g2-3": ["물풀의 양"],
      "s.e5.strata.rock/g3-1": ["역암 → 사암 → 이암"],
      "s.e5.strata.rock/g3-3": ["물에 실려 먼 거리를 오래 굴러왔다"],
      "s.e5.strata.fossil/c1": ["화석"],
      "s.e5.strata.fossil/c2": ["삼엽충의 몸 자국이 남은 돌"],
      "s.e5.strata.fossil/c3": ["물고기 뼈", "공룡 발자국", "조개껍데기"],
      "s.e5.strata.fossil/p1": ["생물이 물 밑바닥에서 죽는다", "죽은 생물 위에 진흙이나 모래가 빠르게 쌓여 묻힌다", "그 위에 지층이 계속 쌓여 굳으면서 화석이 된다", "지층이 솟아오르고 깎여 화석이 드러난다"],
      "s.e5.strata.fossil/p2": ["죽은 뒤 빨리 진흙에 묻힌 조개"],
      "s.e5.strata.fossil/r1": ["생물을 덮은 진흙이나 모래 같은 퇴적물"],
      "s.e5.strata.fossil/r2": ["실제 화석은 만들어지는 데 아주 오랜 시간이 걸린다"],
      "s.e5.strata.fossil/a1": ["바다나 물속"],
      "s.e5.strata.fossil/a3": ["공룡이 그곳을 걸어갔다는 것"],
      "s.e5.strata.fossil/a5": ["물속이었다가 땅이 되었다"],
      "s.e5.strata.fossil/d1": ["화석 연료"],
      "s.e5.strata.fossil/d2": ["두 지층은 비슷한 시기에 쌓였을 수 있다"],
      "s.e5.strata.fossil/g1-1": [HOME["산호"]],
      "s.e5.strata.fossil/g1-3": ["옛날 생물의 생김새", "그 생물이 살던 환경", "지층이 쌓인 순서를 비교하는 단서"],
      "s.e5.strata.fossil/g2-1": ["찰흙 판에 조개껍데기를 눌렀다 뗀다", "자국에 석고 반죽을 붓는다", "석고가 굳을 때까지 기다린다", "굳은 석고를 떼어 낸다"],
      "s.e5.strata.fossil/g2-2": ["모래로 덮는지 덮지 않는지"],
      "s.e5.strata.fossil/g3-1": [["고사리", "조개", "산호", "고사리"].map((f) => (f === "조개" ? "물속" : f === "산호" ? "따뜻하고 얕은 바다" : "땅")).join(" → ")],
      "s.e5.strata.fossil/g3-3": ["㉠"],
      "s.e5.strata.fossil/g4-3": ["S"],
    };
    for (const [k, want] of Object.entries(key)) {
      const p = np(k);
      check(p.prompt, p, want);
    }
    // 정답 문제는 모두 위 검사 중 하나에 들어 있다
    const covered = new Set([...Object.keys(key), ...Object.keys(nodeNumbers), "s.e5.strata.rock/c2", "s.e5.strata.rock/a4", "s.e5.strata.fossil/a2", "s.e5.strata.fossil/g4-2"]);
    const graded = [...nodeProblems.entries()].filter(([, p]) => p.answer.kind !== "self-check").map(([k]) => k);
    expect(graded.filter((k) => !covered.has(k))).toEqual([]);
  });
});

const test = loadUnitTest("s.e5.ut.strata");
if (!test) throw new Error("지층과 화석 단원 평가 없음");
const tp = new Map(test.rounds.flatMap((r) => r.problems).map((p) => [p.id, p]));
const up = (id: string) => {
  const p = tp.get(id);
  if (!p) throw new Error(`${id} 없음`);
  return p;
};
/** 쌓는 순서 경우의 수: 조건 [아래, 위] 를 모두 지키는 순열 */
const stackings = (layers: string[], below: [string, string][], bottom?: string) =>
  perms(layers).filter((o) => (!bottom || o[0] === bottom) && below.every(([a, b]) => o.indexOf(a) < o.indexOf(b))).length;
/** 화석 목록 → 환경 (물속/땅) */
const envOf = (f: string) => (WATER.has(f) ? "물속" : "땅");

const unitNumbers: Record<string, (s: string) => number> = {
  "r1-10": (s) => (nums(s)[2] * 10) / nums(s)[1],
  "r1-14": (s) => (nums(s)[1] / nums(s)[0]) * nums(s)[2],
  "r1-16": (s) => (sum(nums(s).slice(0, 3)) * 10) / nums(s)[4],
  "r1-19": (s) => nums(s).slice(1).filter((d) => grainOf(d) === "자갈").length,
  "r1-21": () => ["C", "D", "E", "F"].length * 100,
  "r1-23": (s) => (nums(s)[2] / 2) * nums(s)[0] + (nums(s)[2] / 2) * nums(s)[1],
  "r1-24": () => stackings(["가", "나", "다"], [["가", "나"]]),
  "r2-10": (s) => (nums(s)[2] * 10) / nums(s)[1],
  "r2-14": (s) => nums(s)[1] * nums(s)[2],
  "r2-16": (s) => ((nums(s)[2] * 100) / nums(s)[1]) * nums(s)[0],
  "r2-19": (s) => nums(s).slice(4).filter((d) => grainOf(d) === "모래").length,
  "r2-21": (s) => (nums(s)[0] - nums(s)[2]) * nums(s)[1],
  "r2-23": (s) => (nums(s)[2] / nums(s)[1]) * nums(s)[0],
  "r2-24": () => stackings(["A", "B", "C", "D"], [["A", "B"], ["C", "D"]]),
  "r3-10": (s) => (nums(s)[2] * 10) / nums(s)[1],
  "r3-14": (s) => nums(s)[0] / nums(s)[1],
  "r3-16": (s) => (nums(s)[2] * 10) / nums(s)[4],
  "r3-19": (s) => nums(s).slice(3).filter((d) => grainOf(d) === "진흙").length,
  "r3-21": (s) => (nums(s)[2] + nums(s)[3]) / nums(s)[6],
  "r3-23": (s) => nums(s)[0] * nums(s)[4] + nums(s)[2] * nums(s)[8], // 맨 아래 자갈 1컵 × 2 cm + 맨 위 진흙 3컵 × 1 cm
  "r3-24": () => stackings(["A", "B", "C", "D", "E"], [["B", "C"]], "A"),
};

describe("지층과 화석 단원 평가 정답", () => {
  it.each(Object.entries(unitNumbers))("%s 수 다시 계산", (id, f) => {
    const p = up(id);
    check(p.prompt, p, f(p.prompt));
  });

  it("환경이 바뀐 층 (올림피아드)", () => {
    const changed = (list: string[], from?: string, to?: string) =>
      list.flatMap((f, i) => (i > 0 && envOf(f) !== envOf(list[i - 1]) && (!from || (envOf(list[i - 1]) === from && envOf(f) === to)) ? [i + 1] : []));
    check("r1-25", up("r1-25"), changed(fossilsInOrder(up("r1-25").prompt)));
    check("r3-25", up("r3-25"), changed(fossilsInOrder(up("r3-25").prompt), "물속", "땅"));
    const coral = fossilsInOrder(up("r2-25").prompt);
    check("r2-25", up("r2-25"), coral.flatMap((f, i) => (f === "산호" ? [i + 1] : [])));
  });

  it("짝 맞추기는 사실 표와 같다", () => {
    const g = up("r1-07");
    check(g.prompt, g, (value(g) as [string, string][]).map(([l]) => [l, GRAIN_ROCK[l]]));
    const h = up("r2-07");
    check(h.prompt, h, (value(h) as [string, string][]).map(([l]) => [l, HOME[l]]));
    const f = up("r3-07");
    check(f.prompt, f, (value(f) as [string, string][]).map(([l]) => [l, ROCK_FEEL[l]]));
  });

  it("고르기·순서 정답", () => {
    const key: Record<string, string[]> = {
      "r1-01": ["층"],
      "r1-02": ["맨 아래층"],
      "r1-03": [GRAIN_ROCK["모래"]],
      "r1-04": [GRAIN_ROCK["자갈"]],
      "r1-05": ["바위에 찍힌 공룡 발자국"],
      "r1-06": ["퇴적암"],
      "r1-08": [HOME["조개"]],
      "r1-09": ["강물이 자갈, 모래, 진흙을 실어 나른다", "실려 온 알갱이가 물 밑에 쌓인다", "위에 쌓인 것들의 무게로 눌린다", "알갱이들이 서로 붙어 단단해진다"],
      "r1-11": ["이암층"],
      "r1-12": ["나"],
      "r1-13": ["생물의 모양이 남은 화석"],
      "r1-15": [HOME["고사리"]],
      "r1-17": ["따뜻하고 얕은 바다에서 땅으로 바뀌었다"],
      "r1-18": ["사암층이 쌓인다", "이암층이 쌓인다", "역암층이 쌓인다", "세 층이 끊어진다", "진흙층이 쌓인다"],
      "r1-20": ["물속이었다가 나중에 공룡이 걸어 다니는 땅이 되었다"],
      "r1-22": ["이 정보로는 알 수 없다"],
      "r2-01": ["쇠못"],
      "r2-02": [GRAIN_ROCK["진흙"]],
      "r2-03": [GRAIN_ROCK["자갈"]],
      "r2-04": ["옛날 나뭇잎이 바위에 남긴 자국"],
      "r2-05": ["색깔", "두께", "알갱이 크기"],
      "r2-06": ["생물이 남긴 흔적"],
      "r2-08": ["쌓인 뒤에 큰 힘을 받았기 때문이다"],
      "r2-09": ["물고기가 죽어 호수 바닥에 가라앉는다", "진흙이 쌓여 물고기를 덮는다", "오랜 시간 굳어 화석이 된다", "화석이 땅 위로 드러난다"],
      "r2-11": ["자갈"],
      "r2-12": ["3층"],
      "r2-13": ["위에 쌓인 것들의 무게"],
      "r2-15": [GRAIN_ROCK["자갈"]],
      "r2-17": ["물살이 점점 약해졌다"],
      "r2-18": ["A층", "B층", "C층", "D층"],
      "r2-20": ["옛날에 이곳이 물속이었다", "지층이 쌓인 뒤 높이 솟아올랐다"],
      "r2-22": ["P → R → Q"],
      "r3-01": ["옛날 생물의 몸이나 흔적이 암석에 남은 것"],
      "r3-02": [ROCK_FEEL["사암"]],
      "r3-03": ["맨 위층"],
      "r3-04": ["진흙"],
      "r3-05": ["곧바로 묻혀야 한다"],
      "r3-06": ["아래층부터 차례로 쌓인다"],
      "r3-08": ["그 생물이 내던 소리"],
      "r3-09": ["진흙층", "자갈층", "모래층"],
      "r3-11": ["㉮"],
      "r3-12": [HOME["물고기"]],
      "r3-13": ["누르는지 누르지 않는지"],
      "r3-15": ["바다"],
      "r3-17": [["고사리", "조개", "고사리"].map(envOf).join(" → ")],
      "r3-18": ["A층과 B층이 쌓인다", "휘어진다", "윗부분이 깎인다", "C층이 위를 덮어 쌓인다"],
      "r3-20": ["쌓일 때 그곳은 땅이었다", "쌓일 때 그곳은 따뜻하고 축축했다"],
      "r3-22": ["㉱"],
    };
    for (const [id, want] of Object.entries(key)) {
      const p = up(id);
      check(p.prompt, p, want);
    }
    const covered = new Set([...Object.keys(key), ...Object.keys(unitNumbers), "r1-07", "r2-07", "r3-07", "r1-25", "r2-25", "r3-25"]);
    expect([...tp.keys()].filter((id) => !covered.has(id))).toEqual([]);
  });
});
