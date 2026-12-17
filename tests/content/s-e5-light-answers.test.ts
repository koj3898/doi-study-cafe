import { describe, it } from "vitest";
import type { Problem } from "@/lib/content/types";
import { checkUnit, circled, nums, pick, unitProblems, value, type Value } from "./science-key";

/**
 * 초5 빛의 성질 (T115) 정답 검증.
 * 그림자·거리·배율·거울 무늬 수는 지문의 수로 다시 계산하고, 광원·대칭 글자·거울 속 시계·장치의 성질은 사실 표로 다시 만든다.
 * 사실 표는 2022 개정 성취기준 6과02-01~03과 교과서 내용으로 검토했다.
 */
const SOURCES = new Set(["태양", "반딧불이", "촛불", "켜진 휴대 전화 화면"]);
/** 세로 선으로 접어 겹치는(거울에 비추어도 그대로인) 대문자 */
const SYMMETRIC = new Set([..."AHIMOTUVWXY"]);
/** 평면거울은 좌우를 바꾼다: 짧은바늘이 h시를 가리키는 것처럼 보이면 실제는 12 − h시 */
const mirrorClock = (h: number) => (h % 6 === 0 ? h : 12 - h);
const MAGNIFY = new Set(["돋보기", "물을 가득 채운 둥근 유리병", "둥근 물방울"]);
const REFRACT = new Set(["돋보기", "물을 채운 둥근 어항", "간이 사진기", "물을 가득 채운 둥근 유리병", "둥근 물방울", "돋보기안경"]);
const REFLECT_ONLY = new Set(["잠망경", "만화경", "거울 세 장으로 만든 만화경", "볼록 거울로 된 도로 반사경"]);
/** 현상·물건 → 빛의 성질 */
const PROPERTY: Record<string, string> = {
  "거울에 얼굴이 비친다": "반사",
  "물속 다리가 짧아 보인다": "굴절",
  "나무 그늘이 생긴다": "직진",
  "잔잔한 호수에 산이 거꾸로 비친다": "반사",
  "돋보기로 글씨가 크게 보인다": "굴절",
  "구름 사이로 햇빛이 곧은 줄기처럼 내려온다": "직진",
  잠망경: "반사",
  돋보기안경: "굴절",
  "그림자 연극": "직진",
  "물이 든 어항 속 물고기가 커 보인다": "굴절",
  "숲속 나뭇잎 사이로 햇빛이 곧게 들어온다": "직진",
  "유리창에 방 안 모습이 비친다": "반사",
  그림자: "직진",
  "거울에 비친 얼굴": "반사",
  돋보기: "굴절",
  거울: "반사",
};
const USE: Record<string, string> = { 돋보기: "작은 글씨를 크게 본다", 현미경: "아주 작은 생물을 크게 본다", 잠망경: "잠수함에서 물 위를 살펴본다" };
const INSIDE: Record<string, string> = { 잠망경: "거울", 돋보기: "볼록 렌즈" };

/** 짝 맞추기: 왼쪽마다 표의 값 (오른쪽 이름의 "빛의 " 는 떼고 비교) */
const pairsBy = (table: Record<string, string>) => (_s: string, p: Problem): Value =>
  (value(p) as string[][]).map(([l, r]) => [l, r.startsWith("빛의 ") ? `빛의 ${table[l]}` : table[l]]);
const clockOf = (s: string) => [`${mirrorClock(Number(s.match(/(\d+)시를 가리키는/)![1]))}시`];

const problems = unitProblems(["s.e5.light.see", "s.e5.light.bend", "s.e5.light.lens"], "s.e5.ut.light");

describe("빛의 성질 정답 (개념 노드와 단원 평가)", () => {
  it("수 다시 계산, 사실 표, 정답 글", () => {
    checkUnit(problems, {
      numbers: {
        "s.e5.light.see/a3": (s) => nums(s)[2] / nums(s)[1],
        "s.e5.light.see/d1": (s) => (nums(s)[0] * nums(s)[1]) / nums(s)[3], // 거리 × 그림자가 일정
        "s.e5.light.see/g1-2": () => 15000 / 30, // 1억 5천만 km = 15000만 km, 1초에 30만 km
        "s.e5.light.see/g1-3": (s) => nums(s)[2] / (nums(s)[1] / nums(s)[0]),
        "s.e5.light.see/g2-2": (s) => nums(s)[0] / nums(s)[1],
        "s.e5.light.see/g3-1": (s) => (nums(s)[2] / nums(s)[1]) * nums(s)[0],
        "s.e5.light.bend/d1": (s) => nums(s)[0],
        "s.e5.light.bend/g1-3": (s) => 180 - 2 * nums(s)[0],
        "s.e5.light.bend/g2-2": (s) => 2 * (nums(s)[0] - nums(s)[1] / 100),
        "s.e5.light.bend/g3-1": (s) => 2 * nums(s)[1],
        "s.e5.light.bend/g3-2": () => 2, // 공기→유리, 유리→공기
        "s.e5.light.lens/r1": () => 15, // 기록표에서 지름이 가장 작은 3 mm 의 거리
        "s.e5.light.lens/a3": (s) => (nums(s)[1] - nums(s)[0]) / nums(s)[2] + 1,
        "s.e5.light.lens/d2": (s) => nums(s)[0] * nums(s)[1],
        "s.e5.light.lens/g1-2": (s) => {
          const [d, w] = [nums(s).slice(0, 5), nums(s).slice(5)];
          return d[w.indexOf(Math.min(...w))];
        },
        "s.e5.light.lens/g2-2": (s) => nums(s)[0] * Math.max(...nums(s).slice(1)),
        "s.e5.light.lens/g3-2": (s) => nums(s)[0] / nums(s)[1],
        "s.e5.light.lens/g4-1": (s) => nums(s)[0] / nums(s)[1],
        "s.e5.light.lens/g4-2": (s) => (nums(s)[1] * nums(s)[2]) / 2,
        "r1-10": (s) => nums(s)[1] * nums(s)[2],
        "r1-16": (s) => (nums(s)[2] / nums(s)[1]) * nums(s)[0],
        "r1-19": (s) => nums(s)[0] / nums(s)[1],
        "r1-21": (s) => 2 * (nums(s)[0] + nums(s)[2]),
        "r1-23": (s) => nums(s)[1] / nums(s)[0],
        "r1-24": (s) => nums(s)[0] / nums(s)[1] - nums(s)[0] / nums(s)[2],
        "r1-25": (s) => nums(s)[0], // 평행한 두 거울: 같은 각으로 들어가고 나간다
        "r2-10": (s) => nums(s)[2] / nums(s)[1],
        "r2-16": (s) => (nums(s)[2] / nums(s)[1]) * nums(s)[0],
        "r2-19": (s) => nums(s)[0] * nums(s)[1],
        "r2-21": (s) => (180 - nums(s)[0]) / 2,
        "r2-23": (s) => nums(s)[0] / nums(s)[1],
        "r2-24": (s) => (nums(s)[1] * nums(s)[2]) / 2,
        "r2-25": (s) => nums(s)[0] / 2,
        "r3-10": (s) => nums(s)[1] * nums(s)[2],
        "r3-16": (s) => nums(s)[2] / (nums(s)[1] / nums(s)[0]),
        "r3-19": (s) => nums(s)[0] / nums(s)[1],
        "r3-21": (s) => 2 * nums(s)[1] * nums(s)[2],
        "r3-23": (s) => 2 * nums(s)[0],
        "r3-24": (s) => nums(s)[1] * nums(s)[2],
        "r3-25": (s) => nums(s)[0] / nums(s)[2] - nums(s)[0] / nums(s)[1],
      },
      facts: {
        "s.e5.light.see/g1-1": (s) => pick(circled(s), (n) => SOURCES.has(n)),
        "s.e5.light.bend/g1-1": clockOf,
        "s.e5.light.bend/g1-2": (s) => pick(circled(s), (n) => SYMMETRIC.has(n)),
        "s.e5.light.bend/a4": pairsBy(PROPERTY),
        "s.e5.light.lens/a2": pairsBy(USE),
        "s.e5.light.lens/g1-1": (s) => pick(circled(s), (n) => MAGNIFY.has(n)),
        "s.e5.light.lens/g3-3": (s) => pick(circled(s), (n) => REFLECT_ONLY.has(n)),
        "r1-07": pairsBy(INSIDE),
        "r1-17": pairsBy(PROPERTY),
        "r1-18": clockOf,
        "r1-22": (s) => pick(circled(s), (n) => SYMMETRIC.has(n)),
        "r2-07": pairsBy(PROPERTY),
        "r2-17": pairsBy(PROPERTY),
        "r2-18": clockOf,
        "r2-22": (s) => pick(circled(s), (n) => REFRACT.has(n)),
        "r3-07": pairsBy(PROPERTY),
        "r3-17": pairsBy(PROPERTY),
        "r3-18": clockOf,
        "r3-22": (s) => pick(circled(s), (n) => REFLECT_ONLY.has(n)),
      },
      key: {
        "s.e5.light.see/c1": ["광원"],
        "s.e5.light.see/c2": ["태양", "켜진 전등"],
        "s.e5.light.see/c3": ["공을 비추는 빛이 없기 때문이다"],
        "s.e5.light.see/p1": ["전등에서 빛이 나온다", "빛이 책에 부딪혀 튕겨 나온다", "빛이 우리 눈으로 들어온다"],
        "s.e5.light.see/p2": ["곧은 선"],
        "s.e5.light.see/r1": ["세 구멍을 한 줄로 곧게 맞춘다"],
        "s.e5.light.see/r2": ["손전등을 물체에 가까이 할수록 그림자가 커진다"],
        "s.e5.light.see/r3": ["손전등과 스크린 사이 거리"],
        "s.e5.light.see/a1": ["해의 반대쪽"],
        "s.e5.light.see/a2": ["컵 바로 위에서 아래로"],
        "s.e5.light.see/a4": ["광원이 아니다. 빛을 되비출 뿐이다"],
        "s.e5.light.see/a5": ["텔레비전 화면에서 나온 빛이 의자에 부딪혀 눈에 들어왔기 때문이다"],
        "s.e5.light.see/d2": ["더 짧다"],
        "s.e5.light.see/g2-1": ["물체의 크기"],
        "s.e5.light.see/g2-3": ["닿지 않는다"],
        "s.e5.light.see/g3-2": ["그림자가 커진다"],
        "s.e5.light.see/g3-3": ["공"],
        "s.e5.light.bend/c1": ["반사"],
        "s.e5.light.bend/c2": ["굴절"],
        "s.e5.light.bend/c3": ["왼손"],
        "s.e5.light.bend/p1": ["좌우가 바뀌어 보인다"],
        "s.e5.light.bend/p2": ["젓가락에서 나온 빛이 물과 공기의 경계에서 꺾이기 때문이다"],
        "s.e5.light.bend/r1": ["빛은 비스듬히 들어갈 때 경계에서 꺾인다"],
        "s.e5.light.bend/r2": ["빛이 지나가는 길을 잘 보이게 하려고"],
        "s.e5.light.bend/r3": ["동전에서 나온 빛이 물과 공기의 경계에서 꺾여 눈에 들어오기 때문이다"],
        "s.e5.light.bend/a1": ["보이는 곳보다 더 아래"],
        "s.e5.light.bend/a2": ["앞차 운전자가 거울로 보면 바르게 읽히도록"],
        "s.e5.light.bend/a3": ["손전등에서 빛이 나온다", "빛이 첫째 거울에서 반사된다", "빛이 둘째 거울에서 반사된다", "빛이 벽에 닿는다"],
        "s.e5.light.bend/a5": ["더 얕아 보인다"],
        "s.e5.light.bend/d2": ["굴절"],
        "s.e5.light.bend/g2-1": ["눈의 위치와 컵의 위치"],
        "s.e5.light.bend/g2-3": ["점점 떠오르는 것처럼 보인다"],
        "s.e5.light.bend/g3-3": ["보이는 것보다 깊을 수 있으니 깊이 표시를 확인한다"],
        "s.e5.light.lens/c1": ["가운데가 가장자리보다 두껍다"],
        "s.e5.light.lens/c2": ["한곳으로 모인다"],
        "s.e5.light.lens/c3": ["돋보기", "현미경", "사진기"],
        "s.e5.light.lens/p1": ["빛이 렌즈를 지나며 굴절하기 때문이다"],
        "s.e5.light.lens/p2": ["작고 위아래가 거꾸로 보일 수 있다"],
        "s.e5.light.lens/r2": ["위아래와 좌우가 바뀌어 보인다"],
        "s.e5.light.lens/r3": ["글씨가 크게 보인다"],
        "s.e5.light.lens/a1": ["반사"],
        "s.e5.light.lens/a4": ["볼록 렌즈"],
        "s.e5.light.lens/a5": ["거울은 빛을 반사하고, 볼록 렌즈는 빛을 굴절시킨다"],
        "s.e5.light.lens/d1": ["렌즈나 거울로 빛을 모으기 때문이다"],
        "s.e5.light.lens/g1-3": ["더 밝고 뜨겁다"],
        "s.e5.light.lens/g2-1": ["렌즈의 볼록한 정도"],
        "s.e5.light.lens/g2-3": ["작은 상자 한쪽에 구멍을 뚫고 볼록 렌즈를 붙인다", "반대쪽에 기름종이를 붙인다", "렌즈 쪽을 밝은 창밖으로 향한다", "기름종이에 비친 모습을 관찰한다"],
        "s.e5.light.lens/g3-1": ["렌즈를 글씨 가까이 둔다"],
        "s.e5.light.lens/g4-3": ["키의 2분의 1"],
        "r1-01": ["달"],
        "r1-02": ["빛"],
        "r1-03": ["빛의 직진"],
        "r1-04": ["반사"],
        "r1-05": ["굴절"],
        "r1-06": ["가운데가 두껍고 가장자리가 얇다"],
        "r1-08": ["그림자"],
        "r1-09": ["전등에서 빛이 나온다", "빛이 사과에 부딪혀 튕겨 나온다", "빛이 눈으로 들어온다"],
        "r1-11": ["좌우가 바뀌어 보인다"],
        "r1-12": ["5 cm"],
        "r1-13": ["떠올라 보인다"],
        "r1-14": ["빛이 모인 곳이 뜨거워지기 때문이다"],
        "r1-15": ["거울이 빛을 반사해 방향을 바꾸기 때문이다"],
        "r1-20": ["수직이면 곧게 나아가고, 비스듬하면 꺾인다"],
        "r2-01": ["반딧불이"],
        "r2-02": ["물건에서 눈으로 오는 빛이 없기 때문이다"],
        "r2-03": ["반사"],
        "r2-04": ["굴절"],
        "r2-05": ["크게 보인다"],
        "r2-06": ["오른쪽 눈"],
        "r2-08": ["그림자가 생긴다"],
        "r2-09": ["컵에 물을 붓는다", "동전에서 나온 빛이 물과 공기의 경계에서 꺾인다", "빛이 눈으로 들어와 동전이 보인다"],
        "r2-11": ["12 cm"],
        "r2-12": ["직진"],
        "r2-13": ["위아래와 좌우가 바뀌어 보인다"],
        "r2-14": ["물이 보이는 것보다 깊을 수 있다"],
        "r2-15": ["빛을 반사해 뒤쪽을 보게 한다"],
        "r2-20": ["보이는 곳보다 더 깊은 곳"],
        "r3-01": ["켜진 형광등"],
        "r3-02": ["물체에서 오는 빛이 눈에 들어오기 때문이다"],
        "r3-03": ["좌우"],
        "r3-04": ["굴절"],
        "r3-05": ["빛을 굴절시키기 때문이다"],
        "r3-06": ["눈을 다칠 수 있기 때문이다"],
        "r3-08": ["현미경"],
        "r3-09": ["고양이에게서 나온 빛이 위 거울에 닿는다", "빛이 위 거울에서 반사되어 아래로 내려간다", "빛이 아래 거울에서 반사되어 눈으로 들어온다"],
        "r3-11": ["물체가 손전등에 가까울수록 그림자가 크다"],
        "r3-12": ["좌우를 바꾸어 쓴다"],
        "r3-13": ["빛이 물과 공기의 경계에서 꺾이기 때문이다"],
        "r3-14": ["현미경"],
        "r3-15": ["렌즈를 지난 빛은 모이고, 거울에 닿은 빛은 반사된다"],
        "r3-20": ["가까이에서는 크고 바르게, 멀리서는 작고 거꾸로 보일 수 있다"],
      },
    });
  });
});
