import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고1 영어 4단원 Charts and Facts (T281) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.h1.charts.words/c1": [
    "서서히"
  ],
  "en.h1.charts.words/c2": [
    "대다수"
  ],
  "en.h1.charts.words/c3": [
    "chart"
  ],
  "en.h1.charts.words/p1": [
    "rapidly"
  ],
  "en.h1.charts.words/p2": [
    [
      "rise",
      "rose"
    ],
    [
      "fall",
      "fell"
    ],
    [
      "drop",
      "dropped"
    ]
  ],
  "en.h1.charts.words/r1": [
    "350명"
  ],
  "en.h1.charts.words/r2": [
    "In July and August, it dropped rapidly because of summer vacation."
  ],
  "en.h1.charts.words/r3": [
    "steadily"
  ],
  "en.h1.charts.words/a1": [
    "percentage"
  ],
  "en.h1.charts.words/a2": [
    [
      "slightly",
      "약간"
    ],
    [
      "minority",
      "소수"
    ],
    [
      "double",
      "두 배가 되다"
    ]
  ],
  "en.h1.charts.words/a3": [
    "5월에 판매가 약간 떨어졌다."
  ],
  "en.h1.charts.words/a4": [
    "fell",
    "dropped",
    "decreased"
  ],
  "en.h1.charts.words/a5": [
    "자전거로 오는 학생이 두 배가 되었다."
  ],
  "en.h1.charts.words/d1": [
    "가격이 7월에 가장 높았다."
  ],
  "en.h1.charts.words/d2": [
    "fluctuate"
  ],
  "en.h1.charts.words/g1-1": [
    "rapidly, gradually"
  ],
  "en.h1.charts.words/g1-2": [
    "minority"
  ],
  "en.h1.charts.words/g1-3": [
    [
      "reach a peak",
      "가장 높은 점에 이르다"
    ],
    [
      "remain stable",
      "그대로다"
    ],
    [
      "fluctuate",
      "오르내리다"
    ]
  ],
  "en.h1.charts.words/g2-1": [
    "3월부터 5월까지 서서히 오르다가 6월에 그대로였다."
  ],
  "en.h1.charts.words/g2-2": [
    "Prices rose rapidly.",
    "There was a sharp drop."
  ],
  "en.h1.charts.words/g2-3": [
    "The majority",
    "of students",
    "walk to school."
  ],
  "en.h1.charts.words/g3-1": [
    "그래프의 가장 두드러진 점을 정리한다."
  ],
  "en.h1.charts.words/g3-2": [
    "reached",
    "hit"
  ],
  "en.h1.charts.words/g3-3": [
    "In September,",
    "the number increased",
    "only slightly."
  ],
  "en.h1.charts.compare/c1": [
    "much"
  ],
  "en.h1.charts.compare/c2": [
    "우리 반에서 축구는 농구만큼 인기 있지 않다."
  ],
  "en.h1.charts.compare/c3": [
    "올해 우리 학교에는 작년과 같은 수의 학생이 있다."
  ],
  "en.h1.charts.compare/p1": [
    "She is one of the best players on the team."
  ],
  "en.h1.charts.compare/p2": [
    [
      "This box is much heavier than that one.",
      "이 상자가 저것보다 훨씬 무겁다."
    ],
    [
      "This box is as heavy as that one.",
      "이 상자는 저것만큼 무겁다."
    ],
    [
      "This box is not as heavy as that one.",
      "이 상자는 저것만큼 무겁지 않다."
    ]
  ],
  "en.h1.charts.compare/r1": [
    "25%"
  ],
  "en.h1.charts.compare/r2": [
    "Reading got the same number of votes as meeting friends."
  ],
  "en.h1.charts.compare/r3": [
    "as",
    "so"
  ],
  "en.h1.charts.compare/a1": [
    "Seoul is one of the largest cities in the world."
  ],
  "en.h1.charts.compare/a2": [
    [
      "students",
      "as many students as"
    ],
    [
      "water",
      "as much water as"
    ],
    [
      "books",
      "as many books as"
    ]
  ],
  "en.h1.charts.compare/a3": [
    "much"
  ],
  "en.h1.charts.compare/a4": [
    "same"
  ],
  "en.h1.charts.compare/a5": [
    "올해 우유를 작년만큼 많이 마시지 않았다."
  ],
  "en.h1.charts.compare/d1": [
    "민호가 가장 키가 크다."
  ],
  "en.h1.charts.compare/d2": [
    "No other activity is more popular than watching videos."
  ],
  "en.h1.charts.compare/g1-1": [
    "as much time as"
  ],
  "en.h1.charts.compare/g1-2": [
    "players",
    "runners",
    "athletes"
  ],
  "en.h1.charts.compare/g1-3": [
    [
      "Watching videos",
      "is the most popular."
    ],
    [
      "Reading",
      "got as many votes as meeting friends."
    ],
    [
      "Others",
      "were chosen by the fewest students."
    ]
  ],
  "en.h1.charts.compare/g2-1": [
    "올해 여름은 작년 여름만큼 덥지 않았다."
  ],
  "en.h1.charts.compare/g2-2": [
    "It is much colder today.",
    "He is one of the kindest people I know."
  ],
  "en.h1.charts.compare/g2-3": [
    "Reading got",
    "the same number of votes",
    "as meeting friends."
  ],
  "en.h1.charts.compare/g3-1": [
    "Playing sports is not as popular as watching videos."
  ],
  "en.h1.charts.compare/g3-2": [
    "much",
    "far",
    "even"
  ],
  "en.h1.charts.compare/g3-3": [
    "Watching videos",
    "is",
    "one of the most popular activities."
  ],
  "en.h1.charts.write/c1": [
    "The chart shows how students spend their weekends."
  ],
  "en.h1.charts.write/c2": [
    "In my opinion, students should spend more time on active hobbies."
  ],
  "en.h1.charts.write/c3": [
    "shows",
    "displays",
    "illustrates"
  ],
  "en.h1.charts.write/p1": [
    "Forty percent of students chose watching videos."
  ],
  "en.h1.charts.write/p2": [
    [
      "The chart shows the results of a survey.",
      "소개"
    ],
    [
      "Playing sports comes second.",
      "두드러진 점"
    ],
    [
      "In my opinion, we need more sports clubs.",
      "의견"
    ]
  ],
  "en.h1.charts.write/r1": [
    "운동하기"
  ],
  "en.h1.charts.write/r2": [
    "For example, they could join a sports club or go hiking with friends."
  ],
  "en.h1.charts.write/r3": [
    "each",
    "both"
  ],
  "en.h1.charts.write/a1": [
    "도표와 맞다."
  ],
  "en.h1.charts.write/a2": [
    "The chart shows students' weekend activities.",
    "Watching videos is the most popular.",
    "In my opinion, we need more sports clubs."
  ],
  "en.h1.charts.write/a3": [
    "Meeting friends got 25 percent."
  ],
  "en.h1.charts.write/a4": [
    "opinion",
    "view"
  ],
  "en.h1.charts.write/a5": [
    "같은 낱말 popular를 너무 자주 써서 다른 말로 바꿨다."
  ],
  "en.h1.charts.write/d1": [
    "25%"
  ],
  "en.h1.charts.write/d2": [
    "three quarters"
  ],
  "en.h1.charts.write/g1-1": [
    "I believe schools should offer more clubs."
  ],
  "en.h1.charts.write/g1-2": [
    "quarter",
    "fourth"
  ],
  "en.h1.charts.write/g1-3": [
    [
      "50%",
      "half"
    ],
    [
      "25%",
      "a quarter"
    ],
    [
      "75%",
      "three quarters"
    ]
  ],
  "en.h1.charts.write/g2-1": [
    "독서가 운동보다 인기 있다는 말"
  ],
  "en.h1.charts.write/g2-2": [
    "The chart shows how 300 students spend their weekends.",
    "The most popular activity is watching videos, which 40 percent of students chose.",
    "Playing sports comes second with 25 percent.",
    "Reading and meeting friends each got 15 percent."
  ],
  "en.h1.charts.write/g2-3": [
    "숫자를 도표와 대조한다.",
    "문법(rose, much/many)을 확인한다.",
    "같은 낱말을 다른 말로 바꾼다."
  ],
  "en.h1.charts.write/g3-1": [
    "영상 보기(40%)가 운동하기(25%)보다 훨씬 많다."
  ],
  "en.h1.charts.write/g3-2": [
    "A quarter",
    "of the students",
    "chose playing sports."
  ],
  "en.h1.charts.write/g3-3": [
    "second"
  ],
  "en.h1.charts.write/g4-1": [
    "60명"
  ],
  "en.h1.charts.write/g4-2": [
    "50명"
  ],
  "en.h1.charts.write/g4-3": [
    [
      "Graph A",
      "rising"
    ],
    [
      "Graph B",
      "stable"
    ],
    [
      "Graph C",
      "fluctuating"
    ]
  ],
  "en.h1.charts.theme/c1": [
    "62%"
  ],
  "en.h1.charts.theme/c2": [
    "tourists",
    "visitors"
  ],
  "en.h1.charts.theme/p1": [
    [
      "mural",
      "벽화"
    ],
    [
      "resident",
      "주민"
    ],
    [
      "point out",
      "지적하다"
    ]
  ],
  "en.h1.charts.theme/p2": [
    "예술은 안전만큼 꼭 필요하지는 않다."
  ],
  "en.h1.charts.theme/r1": [
    "적은 비용으로 사람들이 날마다 즐길 수 있어서"
  ],
  "en.h1.charts.theme/r2": [
    "Art is not as necessary as safety."
  ],
  "en.h1.ut.charts/r1-01": [
    "빠르게"
  ],
  "en.h1.ut.charts/r1-02": [
    "소수"
  ],
  "en.h1.ut.charts/r1-03": [
    "fall"
  ],
  "en.h1.ut.charts/r1-04": [
    "graph"
  ],
  "en.h1.ut.charts/r1-05": [
    "much"
  ],
  "en.h1.ut.charts/r1-06": [
    "one of the most"
  ],
  "en.h1.ut.charts/r1-07": [
    "rose"
  ],
  "en.h1.ut.charts/r1-08": [
    "opinion",
    "view"
  ],
  "en.h1.ut.charts/r1-09": [
    [
      "gradually",
      "서서히"
    ],
    [
      "majority",
      "대다수"
    ],
    [
      "percentage",
      "백분율"
    ]
  ],
  "en.h1.ut.charts/r1-10": [
    "This bag is",
    "not as expensive",
    "as that one."
  ],
  "en.h1.ut.charts/r1-11": [
    "The number of tourists rose steadily."
  ],
  "en.h1.ut.charts/r1-12": [
    "He is one of the tallest boys in my class."
  ],
  "en.h1.ut.charts/r1-13": [
    "steadily"
  ],
  "en.h1.ut.charts/r1-14": [
    "same"
  ],
  "en.h1.ut.charts/r1-15": [
    "Sales increased slightly.",
    "There was a slight increase."
  ],
  "en.h1.ut.charts/r1-16": [
    "다시 늘었지만 약간만 늘었다."
  ],
  "en.h1.ut.charts/r1-17": [
    "판매가 1월부터 4월까지 꾸준히 떨어졌다."
  ],
  "en.h1.ut.charts/r1-18": [
    "The chart shows students' hobbies.",
    "Reading is the least popular.",
    "In my opinion, we should encourage reading.",
    "For example, we could open a reading room."
  ],
  "en.h1.ut.charts/r1-19": [
    "very를 much로 고친다."
  ],
  "en.h1.ut.charts/r1-20": [
    "Reading got as many votes as meeting friends."
  ],
  "en.h1.ut.charts/r1-21": [
    "45명"
  ],
  "en.h1.ut.charts/r1-22": [
    "지난주에는 이번 주만큼 비가 많이 오지 않았다."
  ],
  "en.h1.ut.charts/r1-23": [
    "Watching videos is one of the most popular activities, chosen by 40 percent.",
    "Playing sports is the second most popular, but it is not as popular as watching videos.",
    "Reading got the same number of votes as meeting friends.",
    "Overall, watching videos is much more popular than reading."
  ],
  "en.h1.ut.charts/r1-24": [
    "약 173명"
  ],
  "en.h1.ut.charts/r1-25": [
    [
      "Class 1",
      "soccer"
    ],
    [
      "Class 2",
      "hiking"
    ],
    [
      "Class 3",
      "reading"
    ]
  ],
  "en.h1.ut.charts/r2-01": [
    "대다수"
  ],
  "en.h1.ut.charts/r2-02": [
    "서서히"
  ],
  "en.h1.ut.charts/r2-03": [
    "rise"
  ],
  "en.h1.ut.charts/r2-04": [
    "percentage"
  ],
  "en.h1.ut.charts/r2-05": [
    "many"
  ],
  "en.h1.ut.charts/r2-06": [
    "not as popular as"
  ],
  "en.h1.ut.charts/r2-07": [
    "fell"
  ],
  "en.h1.ut.charts/r2-08": [
    "quarters",
    "fourths"
  ],
  "en.h1.ut.charts/r2-09": [
    [
      "as tall as",
      "~만큼 큰"
    ],
    [
      "not as tall as",
      "~만큼 크지 않은"
    ],
    [
      "much taller than",
      "~보다 훨씬 큰"
    ]
  ],
  "en.h1.ut.charts/r2-10": [
    "He is",
    "one of the most famous singers",
    "in the world."
  ],
  "en.h1.ut.charts/r2-11": [
    "The price dropped rapidly in July."
  ],
  "en.h1.ut.charts/r2-12": [
    "Sixty percent of students walk to school."
  ],
  "en.h1.ut.charts/r2-13": [
    "fluctuate"
  ],
  "en.h1.ut.charts/r2-14": [
    "much",
    "far",
    "even"
  ],
  "en.h1.ut.charts/r2-15": [
    "I think the city needs more parks.",
    "In my opinion, art makes people happy."
  ],
  "en.h1.ut.charts/r2-16": [
    "여름 방학 때문에"
  ],
  "en.h1.ut.charts/r2-17": [
    "도표와 다른 숫자를 바로잡았다."
  ],
  "en.h1.ut.charts/r2-18": [
    "숫자를 도표와 대조한다.",
    "문법을 확인한다.",
    "반복된 낱말을 바꾼다."
  ],
  "en.h1.ut.charts/r2-19": [
    "student를 students로 고친다."
  ],
  "en.h1.ut.charts/r2-20": [
    "운동 동아리에 들거나 친구와 등산 가기"
  ],
  "en.h1.ut.charts/r2-21": [
    "210명"
  ],
  "en.h1.ut.charts/r2-22": [
    "올해 관광객 수가 작년과 같았다."
  ],
  "en.h1.ut.charts/r2-23": [
    "The number rose steadily until June, when it reached 350.",
    "In September, the number increased again, but only slightly."
  ],
  "en.h1.ut.charts/r2-24": [
    "45명"
  ],
  "en.h1.ut.charts/r2-25": [
    [
      "설명 1",
      "reach a peak"
    ],
    [
      "설명 2",
      "remain stable"
    ],
    [
      "설명 3",
      "fluctuate"
    ]
  ],
  "en.h1.ut.charts/r3-01": [
    "약간"
  ],
  "en.h1.ut.charts/r3-02": [
    "백분율, 비율"
  ],
  "en.h1.ut.charts/r3-03": [
    "steadily"
  ],
  "en.h1.ut.charts/r3-04": [
    "majority"
  ],
  "en.h1.ut.charts/r3-05": [
    "much"
  ],
  "en.h1.ut.charts/r3-06": [
    "the same number of"
  ],
  "en.h1.ut.charts/r3-07": [
    "dropped"
  ],
  "en.h1.ut.charts/r3-08": [
    "shows",
    "displays",
    "illustrates"
  ],
  "en.h1.ut.charts/r3-09": [
    [
      "50%",
      "half"
    ],
    [
      "25%",
      "a quarter"
    ],
    [
      "75%",
      "three quarters"
    ]
  ],
  "en.h1.ut.charts/r3-10": [
    "The majority",
    "of residents",
    "supported the plan."
  ],
  "en.h1.ut.charts/r3-11": [
    "Prices remained stable last month."
  ],
  "en.h1.ut.charts/r3-12": [
    "many"
  ],
  "en.h1.ut.charts/r3-13": [
    "gradually"
  ],
  "en.h1.ut.charts/r3-14": [
    "peak",
    "high"
  ],
  "en.h1.ut.charts/r3-15": [
    "The survey asked 500 people.",
    "Thirty percent said they jog."
  ],
  "en.h1.ut.charts/r3-16": [
    "학생들이 활동적인 취미에 시간을 더 써야 한다."
  ],
  "en.h1.ut.charts/r3-17": [
    "방문객이 봄에 가장 많았고 겨울에 가장 적었다."
  ],
  "en.h1.ut.charts/r3-18": [
    "The chart shows how families use water.",
    "Showers use the most water.",
    "In my opinion, we should save water."
  ],
  "en.h1.ut.charts/r3-19": [
    "rised를 rose로 고친다."
  ],
  "en.h1.ut.charts/r3-20": [
    "기타 활동"
  ],
  "en.h1.ut.charts/r3-21": [
    "45명"
  ],
  "en.h1.ut.charts/r3-22": [
    "축구는 우리 학교에서 가장 인기 있는 운동 중 하나다."
  ],
  "en.h1.ut.charts/r3-23": [
    "The chart shows how 300 students spend their weekends.",
    "The most popular activity is watching videos, which 40 percent of students chose.",
    "Playing sports comes second with 25 percent.",
    "Reading and meeting friends each got 15 percent."
  ],
  "en.h1.ut.charts/r3-24": [
    "253명"
  ],
  "en.h1.ut.charts/r3-25": [
    [
      "Mia",
      "pie chart"
    ],
    [
      "Noah",
      "line graph"
    ],
    [
      "Ella",
      "bar graph"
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

const nodeIds = ["en.h1.charts.words", "en.h1.charts.compare", "en.h1.charts.write", "en.h1.charts.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.h1.ut.charts");
if (!ut) throw new Error("en.h1.ut.charts 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 영어 4단원 Charts and Facts (T281) 정답", () => {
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
