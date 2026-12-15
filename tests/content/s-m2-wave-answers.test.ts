import { describe, expect, it } from "vitest";
import type { Problem } from "@/lib/content/types";
import { checkUnit, circled, nums, pick, unitProblems } from "./science-key";

/**
 * 중2 빛과 파동 (T141) 정답 검증.
 * 빛의 합성은 빨강·초록·파랑 집합의 합으로, 물체의 색은 (비춘 빛 ∩ 물체가 반사하는 빛)으로 다시 계산한다.
 * 기록표 문제는 그림 속 표(빛의 합성, 입사각과 반사각, 볼록 렌즈의 상, 세 소리의 진폭과 진동수)에서 다시 읽고,
 * 볼록 렌즈 기록표는 초점 거리 모형(초점 안쪽: 바로 선 큰 상, 초점~2배: 거꾸로 선 큰 상, 2배 밖: 거꾸로 선 작은 상)과 맞는지도 본다.
 * 반사각·두 거울·상까지 거리, 주기·진동수·파장·소리가 간 거리는 지문의 수로 다시 계산한다.
 * 사실 표는 2022 개정 중학교 과학 2 「빛과 파동」(빛의 합성, 반사와 거울, 굴절과 렌즈, 파동과 소리) 내용으로 검토했다.
 */
const n = nums;
const r2 = (x: number) => Math.round(x * 1e6) / 1e6;
type Table = { caption: string; headers: string[]; rows: string[][] };
const cfg = (p: Problem) => p.visual?.config as Table;
const names = (p: Problem) => cfg(p).headers.slice(1);
const cellS = (p: Problem, k: number) => (x: string) => {
  const i = names(p).indexOf(x);
  if (i < 0) throw new Error(`기록표에 없는 칸: ${x}`);
  return cfg(p).rows[k][1 + i];
};
const cell = (p: Problem, k: number) => (x: string) => Number(cellS(p, k)(x));
const optsOf = (p: Problem) =>
  p.answer.kind === "choice" ? p.answer.options : [];
const itemsOf = (p: Problem) =>
  p.answer.kind === "order" ? p.answer.items : [];
const leftOf = (p: Problem) => (p.answer.kind === "match" ? p.answer.left : []);
const sortBy = (items: string[], key: (x: string) => number) =>
  [...items].sort((a, b) => key(a) - key(b));
const argBy = (xs: string[], f: (x: string) => number, sign: 1 | -1) =>
  [...xs].sort((a, b) => sign * (f(b) - f(a)))[0];
function bad(x: string): never {
  throw new Error(`사실 표에 없는 항목: ${x}`);
}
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

/** 빛의 합성: 빨강(R)·초록(G)·파랑(B) 집합 → 보이는 색 */
type L = "R" | "G" | "B";
const NAME: Record<string, L[]> = {
  빨강: ["R"],
  초록: ["G"],
  파랑: ["B"],
  노랑: ["R", "G"],
  청록: ["G", "B"],
  자홍: ["R", "B"],
  흰색: ["R", "G", "B"],
};
const colorOf = (set: Set<L>) => {
  if (set.size === 0) return "검정";
  const hit = Object.entries(NAME).find(
    ([, v]) => v.length === set.size && v.every((c) => set.has(c)),
  );
  return hit ? hit[0] : bad([...set].join("+"));
};
const lightOf = (...cs: string[]) =>
  new Set(cs.flatMap((c) => (c in NAME ? NAME[c] : bad(c))));
const mix = (...cs: string[]) => colorOf(lightOf(...cs));
/** 물체가 보이는 색 = 비춘 빛 가운데 물체가 반사하는 빛 */
const seen = (light: string, reflects: string) => {
  const a = lightOf(light),
    b = lightOf(reflects);
  return colorOf(new Set([...a].filter((c) => b.has(c))));
};
const LOOKS: Record<string, string> = {
  검정: "검게 보인다",
  빨강: "빨갛게 보인다",
  초록: "초록으로 보인다",
  노랑: "노랗게 보인다",
  파랑: "파랗게 보인다",
};
/** 빛의 합성 기록표: 칸 이름 "빨강 + 초록" */
const mixCell = (p: Problem) => (pair: string) => cellS(p, 0)(pair);
const parts = (h: string) => h.split(" + ");

/** 반사: 기록표 입사각 → 반사각 */
const refl = (p: Problem) => (inc: number) => cell(p, 0)(String(inc));
const sameRule = (p: Problem) =>
  names(p).every((x) => refl(p)(Number(x)) === Number(x));

/** 볼록 렌즈: 초점 거리 f, 물체 거리 d → 상 */
const lensModel = (d: number, f: number) =>
  d < f
    ? ["바로 선 상", "물체보다 큼"]
    : d < 2 * f
      ? ["거꾸로 선 상", "물체보다 큼"]
      : ["거꾸로 선 상", "물체보다 작음"];
const phrase = ([dir, size]: string[]) =>
  `${dir.replace(" 상", "")} ${size === "물체보다 작음" ? "작은" : "큰"} 상`;
const lensRow = (p: Problem) => (d: number) => [
  cellS(p, 0)(String(d)),
  cellS(p, 1)(String(d)),
];
const focusOf = (p: Problem) => n(cfg(p).caption)[0];

/** 소리 기록표: 0 진폭, 1 진동수 */
const amp = (p: Problem) => cell(p, 0);
const hz = (p: Problem) => cell(p, 1);
const V = 340;

const SOURCE: Record<string, boolean> = {
  태양: true,
  해: true,
  "켜진 형광등": true,
  촛불: true,
  반딧불이: true,
  "켜진 텔레비전 화면": true,
  거울: false,
  손거울: false,
  달: false,
  "흰 종이": false,
};
const REFRACT: Record<string, boolean> = {
  "물에 꽂은 젓가락이 꺾여 보인다": true,
  "돋보기로 글씨가 크게 보인다": true,
  "컵 속 동전이 떠 보인다": true,
  "물속 동전이 떠 보인다": true,
  "볼록 렌즈로 햇빛을 모은다": true,
  "안경으로 글씨가 또렷이 보인다": true,
  "거울에 얼굴이 비친다": false,
  "잔잔한 호수에 산이 비친다": false,
  "메아리가 들린다": false,
};
const TRANSVERSE: Record<string, boolean> = {
  물결파: true,
  빛: true,
  "줄을 위아래로 흔들어 생긴 파동": true,
  소리: false,
  "용수철을 앞뒤로 밀고 당겨 생긴 파동": false,
};
const MIRROR_USE: Record<string, string> = {
  "오목 거울": "손전등 반사경",
  "볼록 거울": "도로 반사경",
  평면거울: "옷 입은 모습 비춰 보기",
};
const MIRROR_RAY: Record<string, string> = {
  "오목 거울": "빛을 한 점으로 모은다",
  "볼록 거울": "빛을 넓게 퍼뜨린다",
  평면거울: "나란한 빛이 나란히 반사된다",
};
const LENS_PROP: Record<string, string> = {
  "볼록 렌즈": "빛을 모은다",
  "오목 렌즈": "빛을 퍼뜨린다",
  "평평한 유리판": "빛이 거의 그대로 지나간다",
};
const LENS_USE: Record<string, string> = {
  "볼록 렌즈": "돋보기",
  "오목 렌즈": "근시 안경",
  "평평한 유리판": "창문",
};
const SOUND_ELEM: Record<string, string> = {
  "소리의 크기": "진폭",
  "소리의 높낮이": "진동수",
  "소리의 맵시": "파형",
};
const SOUND_DIFF: Record<string, string> = {
  "더 크게 들린다": "진폭이 크다",
  "더 높게 들린다": "진동수가 크다",
  "악기마다 다르게 들린다": "파형이 다르다",
};
const HEARING = [
  "물체가 진동한다",
  "공기가 진동을 전달한다",
  "고막이 진동한다",
];
const idx = (list: string[]) => (x: string) =>
  list.includes(x) ? list.indexOf(x) : bad(x);
const hzIn = (s: string) => {
  const m = new Map<string, number>();
  for (const x of s.matchAll(/([A-Z]) (\d+) Hz/g)) m.set(x[1], Number(x[2]));
  return (k: string) => m.get(k) ?? bad(k);
};

const NODES = [
  "s.m2.wave.color",
  "s.m2.wave.mirror",
  "s.m2.wave.lens",
  "s.m2.wave.sound",
];
const problems = unitProblems(NODES, "s.m2.ut.wave");
const Co = "s.m2.wave.color/",
  Mi = "s.m2.wave.mirror/",
  Le = "s.m2.wave.lens/",
  So = "s.m2.wave.sound/";
const get = (id: string) => problems.get(id) ?? bad(id);

describe("빛과 파동 정답 (개념 노드와 단원 평가)", () => {
  it("기록표는 빛의 합성·반사 법칙·볼록 렌즈 모형과 맞는다", () => {
    const m = get(Co + "r1");
    for (const h of names(m)) expect(mixCell(m)(h), h).toBe(mix(...parts(h)));
    expect(sameRule(get(Mi + "r1"))).toBe(true);
    const l = get(Le + "r1");
    for (const d of names(l).map(Number))
      expect(lensRow(l)(d), `${d} cm`).toEqual(lensModel(d, focusOf(l)));
  });

  it("기록표 다시 읽기, 모형으로 다시 계산, 사실 표, 정답 글", () => {
    checkUnit(problems, {
      numbers: {
        // 반사
        [Mi + "a5"]: (s) => 2 * n(s)[0],
        [Mi + "d2"]: (s) => 90 - n(s)[0],
        [Mi + "g2-2"]: (s) => n(s)[0] / 2,
        [Mi + "g3-2"]: (s) => 90 - n(s)[0],
        "r1-10": (s) => n(s)[0],
        "r1-17": (s) => n(s)[0] / 2,
        "r1-24": (s) => 90 - n(s)[0],
        "r2-10": (s) => 2 * n(s)[0],
        "r2-17": (s) => 90 - n(s)[0],
        "r3-10": (s) => 2 * n(s)[0],
        "r3-17": (s) => 2 * n(s)[0],
        "r3-24": (s) => 90 - n(s)[0],
        // 렌즈
        "r3-20": (s) => n(s)[0],
        // 소리
        [So + "d2"]: (s) => n(s)[0] * n(s)[2],
        [So + "g4-3"]: (s) => (n(s)[0] * n(s)[2]) / 2,
        "r1-13": (s) => n(s)[0],
        "r1-23": (s) => n(s)[0] * n(s)[1],
        "r1-25": (s) => n(s)[1] / n(s)[0],
        "r2-13": (s) => r2(1 / n(s)[0]),
        "r2-23": (s) => n(s)[0] * 60,
        "r2-24": (s) => (n(s)[0] * n(s)[1]) / 2,
        "r2-25": (s) => r2(n(s)[2] / n(s)[0] - n(s)[2] / n(s)[1]),
        "r3-13": (s) => n(s)[0] * n(s)[1],
        "r3-23": (s) => r2(1 / n(s)[0]),
        "r3-25": (s) => n(s)[1] / n(s)[0],
      },
      facts: {
        // 빛의 합성 기록표
        [Co + "r1"]: (_s, p) => only(optsOf(p), mixCell(p)("초록 + 파랑")),
        [Co + "r2"]: (_s, p) => {
          const h =
            names(p).find((x) => mixCell(p)(x) === "노랑") ?? bad("노랑");
          return only(optsOf(p), parts(h).join("과 "));
        },
        [Co + "r3"]: (_s, p) =>
          only(optsOf(p), mixCell(p)("빨강 + 초록 + 파랑")),
        [Co + "a3"]: (_s, p) => only(optsOf(p), mixCell(p)("빨강 + 파랑")),
        [Co + "g1-1"]: (_s, p) => only(optsOf(p), mixCell(p)("빨강 + 파랑")),
        [Co + "g1-2"]: (_s, p) =>
          optsOf(p).filter(
            (o) =>
              !names(p).some(
                (h) => parts(h).includes("초록") && mixCell(p)(h) === o,
              ),
          ),
        [Co + "g2-3"]: (_s, p) =>
          only(optsOf(p), "빨강 빛과 초록 빛을 겹친다").filter(
            () => mix("빨강", "초록") === "노랑",
          ),
        [Co + "g3-1"]: (_s, p) => only(optsOf(p), mix("자홍", "초록")),
        [Co + "g3-3"]: (_s, p) => only(optsOf(p), mix("초록", "파랑")),
        "r1-01": (_s, p) =>
          optsOf(p).filter((o) => !["빨강", "초록", "파랑"].includes(o)),
        "r1-09": (_s, p) => only(optsOf(p), mix("빨강", "초록")),
        "r1-22": (_s, p) => only(optsOf(p), mix("청록", "빨강")),
        "r2-02": (_s, p) => only(optsOf(p), mix("빨강", "초록", "파랑")),
        "r2-09": (_s, p) => only(optsOf(p), mix("초록", "파랑")),
        "r3-09": (_s, p) => {
          const pair =
            [
              ["빨강", "초록"],
              ["빨강", "파랑"],
              ["초록", "파랑"],
            ].find(([a, b]) => mix(a, b) === "노랑") ?? bad("노랑");
          return only(optsOf(p), `${pair[0]}과 ${pair[1]}`);
        },
        // 물체의 색 = 비춘 빛 ∩ 반사하는 빛
        [Co + "a1"]: (_s, p) => only(optsOf(p), LOOKS[seen("초록", "빨강")]),
        [Co + "a2"]: (_s, p) => only(optsOf(p), seen("빨강", "흰색")),
        [Co + "a4"]: (_s, p) => only(optsOf(p), LOOKS[seen("노랑", "빨강")]),
        [Co + "d2"]: (_s, p) => only(optsOf(p), LOOKS[seen("파랑", "노랑")]),
        [Co + "g2-1"]: (_s, p) => only(optsOf(p), LOOKS[seen("빨강", "초록")]),
        [Co + "g2-2"]: (_s, p) => only(optsOf(p), seen("청록", "흰색")),
        [Co + "g3-2"]: (_s, p) =>
          only(
            optsOf(p),
            `${seen("빨강", "빨강") === "빨강" ? "빨간" : bad("바탕")} 바탕에 ${seen("빨강", "파랑") === "검정" ? "검은" : bad("글씨")} 글씨`,
          ),
        "r1-14": (_s, p) => only(optsOf(p), LOOKS[seen("초록", "빨강")]),
        "r2-16": (_s, p) => only(optsOf(p), seen("청록", "흰색")),
        "r2-22": (_s, p) =>
          only(
            optsOf(p),
            `${seen("초록", "흰색")} 바탕에 ${seen("초록", "빨강") === "검정" ? "검은" : bad("글씨")} 글씨`,
          ),
        "r3-16": (_s, p) => only(optsOf(p), LOOKS[seen("파랑", "노랑")]),
        "r3-22": (_s, p) => only(optsOf(p), mix("초록", "파랑")),
        // 광원, 굴절, 횡파
        [Co + "g1-3"]: (s) => pick(circled(s), fact(SOURCE)),
        "r3-21": (s) => pick(circled(s), fact(SOURCE)),
        [Le + "g2-2"]: (s) => pick(circled(s), fact(REFRACT)),
        "r1-21": (s) => pick(circled(s), fact(REFRACT)),
        [So + "g2-3"]: (s) => pick(circled(s), fact(TRANSVERSE)),
        "r2-21": (s) => pick(circled(s), (x) => !fact(TRANSVERSE)(x)),
        // 반사 기록표
        [Mi + "r1"]: (s, p) => refl(p)(n(s)[0]),
        [Mi + "r3"]: (s, p) => n(s)[0] + refl(p)(n(s)[0]),
        [Mi + "a4"]: (s, p) => (sameRule(p) ? n(s)[0] : bad("규칙")),
        [Mi + "g1-1"]: (s, p) =>
          Number(
            names(p).find((x) => refl(p)(Number(x)) === n(s)[0]) ??
              bad(String(n(s)[0])),
          ),
        [Mi + "g2-1"]: (s, p) => 90 - refl(p)(n(s)[0]),
        // 렌즈 기록표
        [Le + "r1"]: (_s, p) =>
          Number(
            names(p).find((d) => cellS(p, 0)(d) === "바로 선 상") ??
              bad("바로 선 상"),
          ),
        [Le + "r2"]: (s, p) => only(optsOf(p), phrase(lensRow(p)(n(s)[0]))),
        [Le + "a4"]: (s, p) => only(optsOf(p), phrase(lensRow(p)(n(s)[0]))),
        [Le + "g1-1"]: (s, p) => only(optsOf(p), phrase(lensRow(p)(n(s)[0]))),
        [Le + "g1-2"]: (_s, p) =>
          names(p).filter((d) => cellS(p, 1)(d) === "물체보다 작음").length,
        [Le + "g3-3"]: (_s, p) => focusOf(p),
        "r1-16": (_s, p) => only(optsOf(p), phrase(lensModel(1000, 10))),
        "r2-20": (s, p) => only(optsOf(p), phrase(lensModel(n(s)[1], n(s)[0]))),
        "r3-12": (s, p) =>
          sortBy(itemsOf(p), (x) =>
            [5, 15, 30].map((d) => phrase(lensModel(d, n(s)[0]))).indexOf(x),
          ),
        // 소리 기록표
        [So + "r1"]: (_s, p) => hz(p)("C"),
        [So + "r2"]: (_s, p) => [argBy(names(p), amp(p), 1)],
        [So + "r3"]: (_s, p) => [argBy(names(p), hz(p), 1)],
        [So + "a4"]: (_s, p) => r2(1 / hz(p)("B")),
        [So + "g1-1"]: (_s, p) => amp(p)("B"),
        [So + "g1-2"]: (_s, p) => {
          const [a, b, c] = names(p);
          const same = [
            [a, b],
            [a, c],
            [b, c],
          ].filter(([x, y]) => hz(p)(x) === hz(p)(y));
          return only(optsOf(p), `${same[0][0]}와 ${same[0][1]}`);
        },
        [So + "g2-1"]: (_s, p) => hz(p)("A") * 60,
        [So + "g2-2"]: (_s, p) =>
          only(
            optsOf(p),
            `크기는 ${amp(p)("C") === amp(p)("A") ? "같고" : bad("크기")} 더 ${hz(p)("C") > hz(p)("A") ? "높다" : "낮다"}`,
          ),
        [So + "g3-2"]: (_s, p) => r2(1 / hz(p)("C")),
        [So + "g4-1"]: (_s, p) => r2(V / hz(p)("A")),
        [So + "g4-2"]: (_s, p) => r2(V / hz(p)("A") - V / hz(p)("C")),
        "r1-12": (_s, p) => sortBy(itemsOf(p), idx(HEARING)),
        "r2-12": (s, p) => sortBy(itemsOf(p), hzIn(s)),
        // 짝짓기
        [Mi + "g1-3"]: (_s, p) => pairs(leftOf(p), look(MIRROR_USE)),
        "r1-08": (_s, p) => pairs(leftOf(p), look(MIRROR_RAY)),
        [Le + "g1-3"]: (_s, p) => pairs(leftOf(p), look(LENS_PROP)),
        "r3-08": (_s, p) => pairs(leftOf(p), look(LENS_USE)),
        [So + "g1-3"]: (_s, p) => pairs(leftOf(p), look(SOUND_ELEM)),
        "r2-08": (_s, p) => pairs(leftOf(p), look(SOUND_DIFF)),
      },
      key: {
        [Co + "c1"]: ["전등 빛이 책에 반사되어 눈에 들어와서"],
        [Co + "c2"]: ["빨강, 초록, 파랑"],
        [Co + "c3"]: ["켜진 전등"],
        [Co + "p1"]: ["노랑"],
        [Co + "p2"]: ["사과가 빨간 빛을 반사하고 다른 빛은 흡수해서"],
        [Co + "a5"]: ["공에 반사될 빛이 없어서"],
        [Co + "d1"]: ["햇빛은 여러 색의 빛이 섞인 빛이다"],
        [Le + "c1"]: ["빛이 물과 공기의 경계에서 꺾여서"],
        [Le + "c2"]: ["굴절"],
        [Le + "c3"]: ["볼록 렌즈"],
        [Le + "p1"]: ["거꾸로 선 상"],
        [Le + "p2"]: ["작고 바로 선 상"],
        [Le + "r3"]: [
          "물체가 렌즈에서 멀어지면 거꾸로 선 상이 보이고 점점 작아진다",
        ],
        [Le + "a1"]: ["오목 렌즈"],
        [Le + "a2"]: ["빛이 한 점으로 모여 그곳이 뜨거워져서"],
        [Le + "a3"]: ["바닥에서 오는 빛이 물과 공기의 경계에서 꺾여서"],
        [Le + "a5"]: ["렌즈를 곤충에 가까이 댄다"],
        [Le + "d1"]: ["렌즈에서 10 cm보다 가까운 곳"],
        [Le + "d2"]: ["수정체"],
        [Le + "g2-1"]: ["보이는 곳보다 조금 아래"],
        [Le + "g2-3"]: ["바로 선 상에서 거꾸로 선 상으로 바뀐다"],
        [Le + "g3-1"]: ["볼록 렌즈"],
        [Le + "g3-2"]: ["가운데와 가장자리의 두께를 만져 비교한다"],
        [Mi + "c1"]: ["항상 같다"],
        [Mi + "c2"]: ["법선"],
        [Mi + "c3"]: ["반사"],
        [Mi + "p1"]: ["그대로다"],
        [Mi + "p2"]: ["볼록 거울"],
        [Mi + "r2"]: ["입사각과 반사각은 항상 같다"],
        [Mi + "a1"]: ["오목 거울"],
        [Mi + "a2"]: ["빛을 모아 멀리 똑바로 보내려고"],
        [Mi + "a3"]: ["왼손"],
        [Mi + "d1"]: ["칠판 면에서 빛이 여러 방향으로 난반사되어서"],
        [Mi + "g1-2"]: ["15°씩 커진다"],
        [Mi + "g2-3"]: ["4 m"],
        [Mi + "g3-1"]: ["50°"],
        [Mi + "g3-3"]: ["두 거울을 서로 나란하게 45° 기울여 놓는다"],
        [So + "c1"]: ["제자리에서 위아래로 움직인다"],
        [So + "c2"]: ["종파"],
        [So + "c3"]: ["에너지"],
        [So + "p1"]: ["진폭"],
        [So + "p2"]: ["진동수"],
        [So + "a1"]: ["공기가 진동하며 에너지를 전달해서"],
        [So + "a2"]: ["공기가 없어 소리가 전달되지 않아서"],
        [So + "a3"]: ["파형(음색)이 달라서"],
        [So + "a5"]: ["B의 진폭이 A보다 크다"],
        [So + "d1"]: ["소리가 빛보다 훨씬 느리게 전달되어서"],
        [So + "g3-1"]: ["점점 작아진다"],
        [So + "g3-3"]: ["제자리에서 위아래로 움직인다"],
        "r1-02": ["거울"],
        "r1-03": ["같은 만큼 커진다"],
        "r1-04": ["볼록 렌즈"],
        "r1-05": ["굴절"],
        "r1-06": ["진동수"],
        "r1-07": ["횡파"],
        "r1-11": ["오목 렌즈"],
        "r1-15": ["소리를 전달할 매질이 없어서"],
        "r1-18": ["제자리에서 위아래로 움직인다"],
        "r1-19": ["크기는 같고 더 높다"],
        "r1-20": ["그대로다"],
        "r2-01": ["물체에서 반사된 빛이 눈에 들어와서"],
        "r2-03": ["법선"],
        "r2-04": ["볼록 거울"],
        "r2-05": ["오목 렌즈"],
        "r2-06": ["진폭"],
        "r2-07": ["제자리에서 진동한다"],
        "r2-11": ["글씨 가까이(초점 안쪽)"],
        "r2-14": ["빛이 물과 공기의 경계에서 꺾여서"],
        "r2-15": ["파형"],
        "r2-18": ["빛을 모아 앞으로 멀리 보내려고"],
        "r2-19": ["소리를 전달하는 공기가 없어서"],
        "r3-01": ["광원"],
        "r3-02": ["물체가 반사하는 빛의 색"],
        "r3-03": ["오목 거울"],
        "r3-04": ["빛의 굴절"],
        "r3-05": ["작고 바로 선 모습"],
        "r3-06": ["종파"],
        "r3-07": ["전달되지 않는다"],
        "r3-11": ["볼록 렌즈"],
        "r3-14": ["진폭"],
        "r3-15": ["스크린 면에서 빛이 여러 방향으로 난반사되어서"],
        "r3-18": ["조금 더 깊은 곳"],
        "r3-19": ["제자리에서 위아래로 움직인다"],
      },
    });
  });
});
