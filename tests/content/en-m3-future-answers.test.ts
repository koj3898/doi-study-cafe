import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중3 영어 8단원 Design the Future (T241) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.m3.future.words/c1": [
    "건축가"
  ],
  "en.m3.future.words/c2": [
    "붐비는"
  ],
  "en.m3.future.words/c3": [
    "energy"
  ],
  "en.m3.future.words/p1": [
    "convenient"
  ],
  "en.m3.future.words/p2": [
    [
      "design",
      "designer"
    ],
    [
      "transport",
      "transportation"
    ],
    [
      "environment",
      "environmental"
    ]
  ],
  "en.m3.future.words/r1": [
    "70%"
  ],
  "en.m3.future.words/r2": [
    "Cars are not allowed in the city center."
  ],
  "en.m3.future.words/r3": [
    "solar"
  ],
  "en.m3.future.words/a1": [
    "sustainable"
  ],
  "en.m3.future.words/a2": [
    [
      "transportation",
      "교통"
    ],
    [
      "eco-friendly",
      "친환경의"
    ],
    [
      "rooftop garden",
      "옥상 정원"
    ]
  ],
  "en.m3.future.words/a3": [
    "건축가가 옥상 정원이 있는 건물을 설계했다."
  ],
  "en.m3.future.words/a4": [
    "designer"
  ],
  "en.m3.future.words/a5": [
    "길이 너무 붐빈다."
  ],
  "en.m3.future.words/d1": [
    "건물 안에서 층층이 작물을 키우는 농장"
  ],
  "en.m3.future.words/d2": [
    "드론 배달"
  ],
  "en.m3.future.words/g1-1": [
    "architect, designer"
  ],
  "en.m3.future.words/g1-2": [
    "transportation"
  ],
  "en.m3.future.words/g1-3": [
    [
      "self-driving car",
      "자율 주행 차"
    ],
    [
      "smart home",
      "스마트 홈"
    ],
    [
      "vertical farm",
      "수직 농장"
    ]
  ],
  "en.m3.future.words/g2-1": [
    "전기 버스와 공유 자전거"
  ],
  "en.m3.future.words/g2-2": [
    "convenient",
    "environmental"
  ],
  "en.m3.future.words/g2-3": [
    "Future cities",
    "will probably be",
    "eco-friendly."
  ],
  "en.m3.future.words/g3-1": [
    "에너지 대부분을 해와 바람에서 얻는다."
  ],
  "en.m3.future.words/g3-2": [
    "electricity"
  ],
  "en.m3.future.words/g3-3": [
    "Architects",
    "always try to",
    "design better cities."
  ],
  "en.m3.future.sothat/c1": [
    "buy"
  ],
  "en.m3.future.sothat/c2": [
    "so that"
  ],
  "en.m3.future.sothat/c3": [
    "사람들이 걸을 수 있도록 도시는 넓은 인도를 만들었다."
  ],
  "en.m3.future.sothat/p1": [
    "I study hard so that I can become an architect."
  ],
  "en.m3.future.sothat/p2": [
    [
      "I wish I lived in a smart home.",
      "이룰 수 없는 바람"
    ],
    [
      "He said that he was busy.",
      "간접화법"
    ],
    [
      "We recycle so that the earth stays clean.",
      "목적"
    ]
  ],
  "en.m3.future.sothat/r1": [
    "학생들이 햇빛을 누리도록"
  ],
  "en.m3.future.sothat/r2": [
    "We put solar panels on the roof in order to make our own energy."
  ],
  "en.m3.future.sothat/r3": [
    "make",
    "produce"
  ],
  "en.m3.future.sothat/a1": [
    "We use shared bikes in order to reduce traffic."
  ],
  "en.m3.future.sothat/a2": [
    [
      "Turn off the lights",
      "so that we can save energy."
    ],
    [
      "She practices every day",
      "in order to win the contest."
    ],
    [
      "Write it down",
      "so that you won't forget it."
    ]
  ],
  "en.m3.future.sothat/a3": [
    "He went to the library in order to borrow a book."
  ],
  "en.m3.future.sothat/a4": [
    "could"
  ],
  "en.m3.future.sothat/a5": [
    "건물을 시원하게 하려고"
  ],
  "en.m3.future.sothat/d1": [
    "아기를 깨우지 않으려고 속삭였다."
  ],
  "en.m3.future.sothat/d2": [
    "so as to"
  ],
  "en.m3.future.sothat/g1-1": [
    "We made a big playground so that children can play freely."
  ],
  "en.m3.future.sothat/g1-2": [
    "not"
  ],
  "en.m3.future.sothat/g1-3": [
    "She exercises in order to stay healthy.",
    "He saves water so that the earth can stay green."
  ],
  "en.m3.future.sothat/g2-1": [
    "She said that she wanted to be an architect."
  ],
  "en.m3.future.sothat/g2-2": [
    "We widened",
    "the roads",
    "so that buses can move fast."
  ],
  "en.m3.future.sothat/g2-3": [
    "but을 뺀다."
  ],
  "en.m3.future.sothat/g3-1": [
    "We use solar panels",
    "in order",
    "to save energy."
  ],
  "en.m3.future.sothat/g3-2": [
    "could",
    "would"
  ],
  "en.m3.future.sothat/g3-3": [
    "비용이 많이 든다는 점을 인정한다."
  ],
  "en.m3.future.listen/c1": [
    "Today, I'm going to talk about ~"
  ],
  "en.m3.future.listen/c2": [
    "미래 공원 설계"
  ],
  "en.m3.future.listen/c3": [
    "short"
  ],
  "en.m3.future.listen/p1": [
    [
      "Today, I'm going to talk about my design.",
      "주제 소개"
    ],
    [
      "Second, there will be benches with solar panels.",
      "세부 내용"
    ],
    [
      "In short, my park will be green and smart.",
      "정리"
    ]
  ],
  "en.m3.future.listen/p2": [
    "친환경적이고 똑똑하며 누구나 쓸 수 있는 공원을 만들겠다."
  ],
  "en.m3.future.listen/r1": [
    "나무와 꽃에 준다."
  ],
  "en.m3.future.listen/r2": [
    "Finally, the paths will be wide in order to let wheelchairs move easily."
  ],
  "en.m3.future.listen/r3": [
    "charge"
  ],
  "en.m3.future.listen/a1": [
    "똑똑한 버스 정류장"
  ],
  "en.m3.future.listen/a2": [
    "사람들을 시원하게 하려고"
  ],
  "en.m3.future.listen/a3": [
    "똑똑한 버스 정류장은 기다리는 시간을 더 편하게 만든다."
  ],
  "en.m3.future.listen/a4": [
    "To sum up,",
    "I think",
    "this design helps everyone."
  ],
  "en.m3.future.listen/a5": [
    "화면에 버스 도착 시각이 나온다."
  ],
  "en.m3.future.listen/d1": [
    "에너지 사용이 줄어든다."
  ],
  "en.m3.future.listen/d2": [
    "예를 들어"
  ],
  "en.m3.future.listen/g1-1": [
    "To sum up, ~"
  ],
  "en.m3.future.listen/g1-2": [
    "listening"
  ],
  "en.m3.future.listen/g1-3": [
    [
      "trees ↑",
      "나무가 늘어남"
    ],
    [
      "cars ↓",
      "차가 줄어듦"
    ],
    [
      "park w/ pond",
      "연못이 있는 공원"
    ]
  ],
  "en.m3.future.listen/g2-1": [
    "옥상 정원은 도시를 더 시원하고 푸르게 만든다."
  ],
  "en.m3.future.listen/g2-2": [
    "First, the park will have a big pond that collects rainwater.",
    "Second, there will be benches with solar panels so that people can charge their phones.",
    "Finally, the paths will be wide in order to let wheelchairs move easily."
  ],
  "en.m3.future.listen/g2-3": [
    "a pond that collects rainwater",
    "benches with solar panels",
    "wide paths for wheelchairs"
  ],
  "en.m3.future.listen/g3-1": [
    "park: pond(rain) / solar bench / wide path → green, smart, for all"
  ],
  "en.m3.future.listen/g3-2": [
    "Today, I'm going to",
    "briefly",
    "talk about a future school."
  ],
  "en.m3.future.listen/g3-3": [
    "Finally",
    "Lastly"
  ],
  "en.m3.future.listen/g4-1": [
    "10톤"
  ],
  "en.m3.future.listen/g4-2": [
    "500㎡"
  ],
  "en.m3.future.listen/g4-3": [
    [
      "Team A",
      "school"
    ],
    [
      "Team B",
      "park"
    ],
    [
      "Team C",
      "bus stop"
    ]
  ],
  "en.m3.future.theme/c1": [
    "나무, 파도, 조개껍데기"
  ],
  "en.m3.future.theme/c2": [
    "architect"
  ],
  "en.m3.future.theme/p1": [
    [
      "column",
      "기둥"
    ],
    [
      "branch",
      "나뭇가지"
    ],
    [
      "construction",
      "공사"
    ]
  ],
  "en.m3.future.theme/p2": [
    "공사는 1882년에 시작했고 오늘날에도 아직 끝나지 않았다."
  ],
  "en.m3.future.theme/r1": [
    "돈이 덜 들고 짓기 쉬워서"
  ],
  "en.m3.future.theme/r2": [
    "For example, every building could have trees inside."
  ],
  "en.m3.ut.future/r1-01": [
    "교통"
  ],
  "en.m3.ut.future/r1-02": [
    "편리한"
  ],
  "en.m3.ut.future/r1-03": [
    "architect"
  ],
  "en.m3.ut.future/r1-04": [
    "design"
  ],
  "en.m3.ut.future/r1-05": [
    "stay"
  ],
  "en.m3.ut.future/r1-06": [
    "so that"
  ],
  "en.m3.ut.future/r1-07": [
    "so that"
  ],
  "en.m3.ut.future/r1-08": [
    "short"
  ],
  "en.m3.ut.future/r1-09": [
    [
      "sustainable",
      "지속 가능한"
    ],
    [
      "crowded",
      "붐비는"
    ],
    [
      "solar panel",
      "태양광 판"
    ]
  ],
  "en.m3.ut.future/r1-10": [
    "We take the subway",
    "in order",
    "to save time."
  ],
  "en.m3.ut.future/r1-11": [
    "The city added bike lanes so that people can ride safely."
  ],
  "en.m3.ut.future/r1-12": [
    "She studies hard in order to become a doctor."
  ],
  "en.m3.ut.future/r1-13": [
    "eco-friendly"
  ],
  "en.m3.ut.future/r1-14": [
    "designer"
  ],
  "en.m3.ut.future/r1-15": [
    "I wake up early so that I can exercise.",
    "She saves money in order to travel."
  ],
  "en.m3.ut.future/r1-16": [
    "미래 공원 설계"
  ],
  "en.m3.ut.future/r1-17": [
    "스마트 도서관은 공부를 더 쉽게 만든다."
  ],
  "en.m3.ut.future/r1-18": [
    "Today, I'm going to talk about ~",
    "First, ~",
    "Second, ~",
    "In short, ~"
  ],
  "en.m3.ut.future/r1-19": [
    "helping을 help로 고친다."
  ],
  "en.m3.ut.future/r1-20": [
    "학생들이 채소를 기르도록"
  ],
  "en.m3.ut.future/r1-21": [
    "90kWh"
  ],
  "en.m3.ut.future/r1-22": [
    "He said that he could design a bridge."
  ],
  "en.m3.ut.future/r1-23": [
    "Second, there will be benches with solar panels so that people can charge their phones.",
    "Finally, the paths will be wide in order to let wheelchairs move easily."
  ],
  "en.m3.ut.future/r1-24": [
    "오전 7시 18분"
  ],
  "en.m3.ut.future/r1-25": [
    [
      "Ara",
      "car"
    ],
    [
      "Bae",
      "garden"
    ],
    [
      "Cho",
      "tower"
    ]
  ],
  "en.m3.ut.future/r2-01": [
    "지속 가능한"
  ],
  "en.m3.ut.future/r2-02": [
    "건물을 설계한다."
  ],
  "en.m3.ut.future/r2-03": [
    "crowded"
  ],
  "en.m3.ut.future/r2-04": [
    "building"
  ],
  "en.m3.ut.future/r2-05": [
    "could"
  ],
  "en.m3.ut.future/r2-06": [
    "in order to"
  ],
  "en.m3.ut.future/r2-07": [
    "in order to"
  ],
  "en.m3.ut.future/r2-08": [
    "sum"
  ],
  "en.m3.ut.future/r2-09": [
    [
      "Close the window",
      "so that the room stays warm."
    ],
    [
      "He studies English",
      "in order to travel abroad."
    ],
    [
      "Put on sunscreen",
      "so that you won't get burned."
    ]
  ],
  "en.m3.ut.future/r2-10": [
    "Write",
    "in big letters",
    "so that everyone can see it."
  ],
  "en.m3.ut.future/r2-11": [
    "First, the park will have a big pond."
  ],
  "en.m3.ut.future/r2-12": [
    "I wish I could design my own house."
  ],
  "en.m3.ut.future/r2-13": [
    "convenient"
  ],
  "en.m3.ut.future/r2-14": [
    "Finally",
    "Lastly"
  ],
  "en.m3.ut.future/r2-15": [
    "The bus was late, so I walked.",
    "It was sunny, so we went out."
  ],
  "en.m3.ut.future/r2-16": [
    "In short, my park will be green, smart, and open to everyone."
  ],
  "en.m3.ut.future/r2-17": [
    "정류장 지붕에 식물을 둔다."
  ],
  "en.m3.ut.future/r2-18": [
    "We made",
    "a park",
    "so that children can play."
  ],
  "en.m3.ut.future/r2-19": [
    "is를 was로 고친다."
  ],
  "en.m3.ut.future/r2-20": [
    "돈이 많이 들지만 길게 보면 아낀다."
  ],
  "en.m3.ut.future/r2-21": [
    "15만 명"
  ],
  "en.m3.ut.future/r2-22": [
    "밤에도 길이 밝도록"
  ],
  "en.m3.ut.future/r2-23": [
    "We made large windows so that students can enjoy natural light.",
    "There is a rooftop garden so that students can grow vegetables."
  ],
  "en.m3.ut.future/r2-24": [
    "40그루"
  ],
  "en.m3.ut.future/r2-25": [
    [
      "Dami",
      "summary"
    ],
    [
      "Eli",
      "details"
    ],
    [
      "Fay",
      "introduction"
    ]
  ],
  "en.m3.ut.future/r3-01": [
    "친환경의"
  ],
  "en.m3.ut.future/r3-02": [
    "교통"
  ],
  "en.m3.ut.future/r3-03": [
    "convenient"
  ],
  "en.m3.ut.future/r3-04": [
    "architect"
  ],
  "en.m3.ut.future/r3-05": [
    "protect"
  ],
  "en.m3.ut.future/r3-06": [
    "To sum up"
  ],
  "en.m3.ut.future/r3-07": [
    "so that"
  ],
  "en.m3.ut.future/r3-08": [
    "solar"
  ],
  "en.m3.ut.future/r3-09": [
    [
      "Today, I'm going to talk about smart homes.",
      "주제 소개"
    ],
    [
      "Finally, they can save energy.",
      "세부 내용"
    ],
    [
      "To sum up, smart homes are useful.",
      "정리"
    ]
  ],
  "en.m3.ut.future/r3-10": [
    "I study art",
    "in order",
    "to become an architect."
  ],
  "en.m3.ut.future/r3-11": [
    "The paths will be wide in order to let wheelchairs move easily."
  ],
  "en.m3.ut.future/r3-12": [
    "Although the park is small, it is beautiful."
  ],
  "en.m3.ut.future/r3-13": [
    "transportation"
  ],
  "en.m3.ut.future/r3-14": [
    "crowded"
  ],
  "en.m3.ut.future/r3-15": [
    "He jogs in order to stay healthy.",
    "We met in order to plan the trip."
  ],
  "en.m3.ut.future/r3-16": [
    "사람들이 휴대폰을 충전하도록"
  ],
  "en.m3.ut.future/r3-17": [
    "미래의 학교 급식실"
  ],
  "en.m3.ut.future/r3-18": [
    "I'd like to share my idea for a smart bus stop.",
    "It will show the arrival time.",
    "To sum up, waiting will be more comfortable."
  ],
  "en.m3.ut.future/r3-19": [
    "can을 could로 고친다."
  ],
  "en.m3.ut.future/r3-20": [
    "모든 학교가 자기 학교 같아지는 것"
  ],
  "en.m3.ut.future/r3-21": [
    "28℃"
  ],
  "en.m3.ut.future/r3-22": [
    "공사가 오래 걸린다는 것"
  ],
  "en.m3.ut.future/r3-23": [
    "First, the park will have a big pond that collects rainwater.",
    "Second, there will be benches with solar panels so that people can charge their phones.",
    "Finally, the paths will be wide in order to let wheelchairs move easily.",
    "In short, my park will be green, smart, and open to everyone. Thank you for listening."
  ],
  "en.m3.ut.future/r3-24": [
    "144년"
  ],
  "en.m3.ut.future/r3-25": [
    [
      "Gil",
      "wave"
    ],
    [
      "Han",
      "mountain"
    ],
    [
      "Ivo",
      "tree"
    ]
  ]
};

type Value = string[] | string[][];
function value(p: Problem): Value | null {
  const a = p.answer;
  switch (a.kind) {
    case "choice":
      return a.correct.map((i) => a.options[i]);
    case "text":
      return a.accept;
    case "highlight":
      return a.correct.map((i) => a.sentences[i]);
    case "order":
      return a.correct.map((i) => a.items[i]);
    case "match":
      return a.left.map((l, i) => [l, a.right[a.correct[i]]]);
    default:
      return null;
  }
}

const nodeIds = ["en.m3.future.words", "en.m3.future.sothat", "en.m3.future.listen", "en.m3.future.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.m3.ut.future");
if (!ut) throw new Error("en.m3.ut.future 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중3 영어 8단원 Design the Future (T241) 정답", () => {
  it.each(withAnswer)("%s", (key, p) => {
    expect(EXPECTED[key], `${key} 정답 표`).toBeDefined();
    expect(value(p)).toEqual(EXPECTED[key]);
  });

  it("정답 표의 문제가 모두 콘텐츠에 있고, 채점 문제가 빠짐없이 표에 있다", () => {
    expect(new Set(Object.keys(EXPECTED))).toEqual(new Set(withAnswer.map(([k]) => k)));
  });

  it("단원 평가는 3회 75문항", () => {
    expect(ut.rounds.flatMap((r) => r.problems).length).toBe(75);
  });
});
