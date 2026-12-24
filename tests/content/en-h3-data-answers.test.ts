import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고3 영어 5단원 Data Stories (T298) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.h3.data.words/c1": [
    "부족"
  ],
  "en.h3.data.words/c2": [
    "인구"
  ],
  "en.h3.data.words/c3": [
    "survey"
  ],
  "en.h3.data.words/p1": [
    "per"
  ],
  "en.h3.data.words/p2": [
    [
      "double",
      "두 배가 되다"
    ],
    [
      "halve",
      "반으로 줄다"
    ],
    [
      "on average",
      "평균적으로"
    ]
  ],
  "en.h3.data.words/r1": [
    "150리터"
  ],
  "en.h3.data.words/r2": [
    "In a town survey, 7 out of 10 people said they want to save water."
  ],
  "en.h3.data.words/r3": [
    "supply"
  ],
  "en.h3.data.words/a1": [
    "statistics"
  ],
  "en.h3.data.words/a2": [
    [
      "resource",
      "자원"
    ],
    [
      "average",
      "평균"
    ],
    [
      "reduce",
      "줄이다"
    ]
  ],
  "en.h3.data.words/a3": [
    "지난해 방문객 수가 세 배가 되었다."
  ],
  "en.h3.data.words/a4": [
    "reduce",
    "cut",
    "lower",
    "decrease"
  ],
  "en.h3.data.words/a5": [
    "십 년 안에 물이 부족해질 수 있다"
  ],
  "en.h3.data.words/d1": [
    "응답자"
  ],
  "en.h3.data.words/d2": [
    "자료를 가져온 곳"
  ],
  "en.h3.data.words/g1-1": [
    "double, triple, halve"
  ],
  "en.h3.data.words/g1-2": [
    "average"
  ],
  "en.h3.data.words/g1-3": [
    [
      "shortage",
      "not having enough of something"
    ],
    [
      "population",
      "the number of people living in a place"
    ],
    [
      "source",
      "where information comes from"
    ]
  ],
  "en.h3.data.words/g2-1": [
    "응답자의 절반이 걸어서 학교에 온다"
  ],
  "en.h3.data.words/g2-2": [
    "Each person uses 150 liters per day.",
    "The town's population has doubled."
  ],
  "en.h3.data.words/g2-3": [
    "In a town survey,",
    "7 out of 10 people",
    "said they want to save water."
  ],
  "en.h3.data.words/g3-1": [
    "비가 적게 와서"
  ],
  "en.h3.data.words/g3-2": [
    "population"
  ],
  "en.h3.data.words/g3-3": [
    "Most of",
    "our water supply",
    "comes from one river."
  ],
  "en.h3.data.times/c1": [
    "twice as large as"
  ],
  "en.h3.data.times/c2": [
    "이 가방은 저 가방보다 세 배 비싸다."
  ],
  "en.h3.data.times/c3": [
    "그 공원은 학교 운동장의 다섯 배 크기다."
  ],
  "en.h3.data.times/p1": [
    "the more"
  ],
  "en.h3.data.times/p2": [
    [
      "The earlier you leave,",
      "the sooner you will arrive."
    ],
    [
      "The louder the music is,",
      "the harder it is to talk."
    ],
    [
      "The more people come,",
      "the more chairs we need."
    ]
  ],
  "en.h3.data.times/r1": [
    "100리터"
  ],
  "en.h3.data.times/r2": [
    "The data also shows that the hotter a country is, the more water its people use.",
    "In addition, the bigger a city grows, the more water it needs."
  ],
  "en.h3.data.times/r3": [
    "half"
  ],
  "en.h3.data.times/a1": [
    "많이 걸을수록 더 건강해진다"
  ],
  "en.h3.data.times/a2": [
    "Her dog is twice as heavy as mine."
  ],
  "en.h3.data.times/a3": [
    "Amy has three times as many books as Tom."
  ],
  "en.h3.data.times/a4": [
    "the"
  ],
  "en.h3.data.times/a5": [
    "This bridge is",
    "four times",
    "the length of that one."
  ],
  "en.h3.data.times/d1": [
    "반의 3분의 1이 반려동물을 키운다."
  ],
  "en.h3.data.times/d2": [
    "20%"
  ],
  "en.h3.data.times/g1-1": [
    "B is half as tall as A."
  ],
  "en.h3.data.times/g1-2": [
    "better"
  ],
  "en.h3.data.times/g1-3": [
    [
      "twice as long as",
      "두 배만큼 긴"
    ],
    [
      "half as long as",
      "절반만큼 긴"
    ],
    [
      "three times the length of",
      "세 배 길이의"
    ]
  ],
  "en.h3.data.times/g2-1": [
    "도시가 커질수록 물이 더 많이 필요하다"
  ],
  "en.h3.data.times/g2-2": [
    "The warmer it gets, the more ice cream we sell.",
    "This box is three times the size of that one."
  ],
  "en.h3.data.times/g2-3": [
    "A person in Country A uses",
    "three times as much water",
    "as a person in Country B."
  ],
  "en.h3.data.times/g3-1": [
    "A → B → C"
  ],
  "en.h3.data.times/g3-2": [
    "height"
  ],
  "en.h3.data.times/g3-3": [
    "The hotter",
    "a country is,",
    "the more water its people use."
  ],
  "en.h3.data.read/c1": [
    "5월의 일주일"
  ],
  "en.h3.data.read/c2": [
    "화장실"
  ],
  "en.h3.data.read/c3": [
    "source"
  ],
  "en.h3.data.read/p1": [
    [
      "소개",
      "The infographic shows water use at Riverside School."
    ],
    [
      "견주기",
      "The restrooms use twice as much water as the cafeteria."
    ],
    [
      "정리",
      "Overall, half of the water is used in the restrooms."
    ]
  ],
  "en.h3.data.read/p2": [
    "The cafeteria uses twice as much water as the garden."
  ],
  "en.h3.data.read/r1": [
    "12,000리터"
  ],
  "en.h3.data.read/r2": [
    "Garden: 1,500 liters",
    "Cleaning: 1,500 liters"
  ],
  "en.h3.data.read/r3": [
    "Club"
  ],
  "en.h3.data.read/a1": [
    "화장실이 학교 물의 절반을 쓴다"
  ],
  "en.h3.data.read/a2": [
    "The infographic shows water use at our school.",
    "The restrooms use twice as much as the cafeteria.",
    "Overall, the restrooms use the most water."
  ],
  "en.h3.data.read/a3": [
    "학생 수"
  ],
  "en.h3.data.read/a4": [
    "four",
    "4"
  ],
  "en.h3.data.read/a5": [
    "Overall, the restrooms use as much water as all the other places put together."
  ],
  "en.h3.data.read/d1": [
    "Half of our water goes to the restrooms. Save every drop!"
  ],
  "en.h3.data.read/d2": [
    "자료의 출처를 밝히려고"
  ],
  "en.h3.data.read/g1-1": [
    "일주일 양을 하루 양으로 잘못 옮긴다"
  ],
  "en.h3.data.read/g1-2": [
    "Overall",
    "In short",
    "In general"
  ],
  "en.h3.data.read/g1-3": [
    [
      "Title",
      "무엇에 대한 자료인지"
    ],
    [
      "Total",
      "모두 더한 양"
    ],
    [
      "Source",
      "누가 조사했는지"
    ]
  ],
  "en.h3.data.read/g2-1": [
    "도표에 없는 숫자를 쓴 것"
  ],
  "en.h3.data.read/g2-2": [
    "The cafeteria uses twice as much water as the garden.",
    "The restrooms use half of the total."
  ],
  "en.h3.data.read/g2-3": [
    "제목을 읽는다.",
    "단위와 기간을 확인한다.",
    "가장 큰 값과 작은 값을 찾는다."
  ],
  "en.h3.data.read/g3-1": [
    "10,000리터"
  ],
  "en.h3.data.read/g3-2": [
    "The garden uses",
    "the same amount of water",
    "as cleaning."
  ],
  "en.h3.data.read/g3-3": [
    "shows",
    "presents",
    "displays"
  ],
  "en.h3.data.read/g4-1": [
    "3분의 1"
  ],
  "en.h3.data.read/g4-2": [
    "150만 명"
  ],
  "en.h3.data.read/g4-3": [
    [
      "Jin",
      "poster"
    ],
    [
      "Kai",
      "report"
    ],
    [
      "Lia",
      "slide"
    ]
  ],
  "en.h3.data.theme/c1": [
    "쓴 물을 깨끗하게 해서 다시 쓴다"
  ],
  "en.h3.data.theme/c2": [
    "50",
    "fifty"
  ],
  "en.h3.data.theme/p1": [
    [
      "solution",
      "해법"
    ],
    [
      "run out of",
      "~이 바닥나다"
    ],
    [
      "wastewater",
      "쓰고 버린 물"
    ]
  ],
  "en.h3.data.theme/p2": [
    "나라가 물을 더 많이 재활용할수록 가뭄이 든 해에 더 안전할 것이다."
  ],
  "en.h3.data.theme/r1": [
    "습관을 바꾸는 것도 중요하다는 근거로"
  ],
  "en.h3.data.theme/r2": [
    "The more water a country can recycle, the safer it will be in a dry year."
  ],
  "en.h3.ut.data/r1-01": [
    "자원"
  ],
  "en.h3.ut.data/r1-02": [
    "평균"
  ],
  "en.h3.ut.data/r1-03": [
    "statistics"
  ],
  "en.h3.ut.data/r1-04": [
    "shortage",
    "lack"
  ],
  "en.h3.ut.data/r1-05": [
    "twice as long as"
  ],
  "en.h3.ut.data/r1-06": [
    "three times as many"
  ],
  "en.h3.ut.data/r1-07": [
    "the happier"
  ],
  "en.h3.ut.data/r1-08": [
    "per",
    "a",
    "each"
  ],
  "en.h3.ut.data/r1-09": [
    [
      "supply",
      "공급"
    ],
    [
      "survey",
      "설문 조사"
    ],
    [
      "triple",
      "세 배가 되다"
    ]
  ],
  "en.h3.ut.data/r1-10": [
    "The colder",
    "it gets,",
    "the more heating we use."
  ],
  "en.h3.ut.data/r1-11": [
    "My brother is half as tall as my dad."
  ],
  "en.h3.ut.data/r1-12": [
    "Ben has three times as many stickers as Mia."
  ],
  "en.h3.ut.data/r1-13": [
    "population"
  ],
  "en.h3.ut.data/r1-14": [
    "size"
  ],
  "en.h3.ut.data/r1-15": [
    "Her bag is twice as big as mine.",
    "The faster you run, the sooner you arrive."
  ],
  "en.h3.ut.data/r1-16": [
    "10명 중 7명"
  ],
  "en.h3.ut.data/r1-17": [
    "공부를 오래 할수록 더 피곤해진다"
  ],
  "en.h3.ut.data/r1-18": [
    "The chart shows how students get to school.",
    "Twice as many students walk as take the bus.",
    "Overall, most students walk or take the bus."
  ],
  "en.h3.ut.data/r1-19": [
    "as three times long as를 three times as long as로 고친다."
  ],
  "en.h3.ut.data/r1-20": [
    "나라 이름 대신 A·B·C를 쓰고, 숫자는 예라는 것"
  ],
  "en.h3.ut.data/r1-21": [
    "14명"
  ],
  "en.h3.ut.data/r1-22": [
    "도표를 보고 배수 비교 문장 두 개 쓰기"
  ],
  "en.h3.ut.data/r1-23": [
    "Half of the students walk to school."
  ],
  "en.h3.ut.data/r1-24": [
    "240만 명"
  ],
  "en.h3.ut.data/r1-25": [
    [
      "Nora",
      "sleep"
    ],
    [
      "Omar",
      "sports"
    ],
    [
      "Pia",
      "snacks"
    ]
  ],
  "en.h3.ut.data/r2-01": [
    "공급"
  ],
  "en.h3.ut.data/r2-02": [
    "줄이다"
  ],
  "en.h3.ut.data/r2-03": [
    "population"
  ],
  "en.h3.ut.data/r2-04": [
    "double"
  ],
  "en.h3.ut.data/r2-05": [
    "the colder"
  ],
  "en.h3.ut.data/r2-06": [
    "half as much"
  ],
  "en.h3.ut.data/r2-07": [
    "weight"
  ],
  "en.h3.ut.data/r2-08": [
    "average"
  ],
  "en.h3.ut.data/r2-09": [
    [
      "data",
      "자료"
    ],
    [
      "shortage",
      "부족"
    ],
    [
      "per person",
      "한 사람당"
    ]
  ],
  "en.h3.ut.data/r2-10": [
    "My little brother has",
    "twice as many toys",
    "as I do."
  ],
  "en.h3.ut.data/r2-11": [
    "The sooner we leave, the less traffic we meet."
  ],
  "en.h3.ut.data/r2-12": [
    "B costs four times as much as A."
  ],
  "en.h3.ut.data/r2-13": [
    "survey"
  ],
  "en.h3.ut.data/r2-14": [
    "better"
  ],
  "en.h3.ut.data/r2-15": [
    "This road is three times as wide as that one.",
    "Our team scored twice as many goals as theirs."
  ],
  "en.h3.ut.data/r2-16": [
    "3,000리터"
  ],
  "en.h3.ut.data/r2-17": [
    "다섯 명 중 한 명이 아침을 거른다"
  ],
  "en.h3.ut.data/r2-18": [
    "A",
    "B",
    "C"
  ],
  "en.h3.ut.data/r2-19": [
    "easier를 the easier로 고친다."
  ],
  "en.h3.ut.data/r2-20": [
    "6명"
  ],
  "en.h3.ut.data/r2-21": [
    "480리터"
  ],
  "en.h3.ut.data/r2-22": [
    "물을 아끼는 습관이 기술만큼 중요하다"
  ],
  "en.h3.ut.data/r2-23": [
    "The restrooms use four times as much water as cleaning.",
    "The cafeteria uses half as much water as the restrooms."
  ],
  "en.h3.ut.data/r2-24": [
    "900만 리터"
  ],
  "en.h3.ut.data/r2-25": [
    [
      "Country X",
      "recycle"
    ],
    [
      "Country Y",
      "drip irrigation"
    ],
    [
      "Country Z",
      "save rainwater"
    ]
  ],
  "en.h3.ut.data/r3-01": [
    "평균"
  ],
  "en.h3.ut.data/r3-02": [
    "출처"
  ],
  "en.h3.ut.data/r3-03": [
    "survey"
  ],
  "en.h3.ut.data/r3-04": [
    "resource",
    "resources"
  ],
  "en.h3.ut.data/r3-05": [
    "four times as many"
  ],
  "en.h3.ut.data/r3-06": [
    "the more, the better"
  ],
  "en.h3.ut.data/r3-07": [
    "doubled"
  ],
  "en.h3.ut.data/r3-08": [
    "like",
    "love",
    "enjoy"
  ],
  "en.h3.ut.data/r3-09": [
    [
      "statistics",
      "통계"
    ],
    [
      "population",
      "인구"
    ],
    [
      "halve",
      "반으로 줄다"
    ]
  ],
  "en.h3.ut.data/r3-10": [
    "This lake is",
    "three times the size of",
    "that one."
  ],
  "en.h3.ut.data/r3-11": [
    "Prices have doubled since last year."
  ],
  "en.h3.ut.data/r3-12": [
    "설탕을 덜 먹을수록 이가 더 건강해질 것이다."
  ],
  "en.h3.ut.data/r3-13": [
    "shortage"
  ],
  "en.h3.ut.data/r3-14": [
    "tall",
    "high"
  ],
  "en.h3.ut.data/r3-15": [
    "The harder you train, the stronger you get.",
    "The more books you read, the wiser you become."
  ],
  "en.h3.ut.data/r3-16": [
    "학생회 설문 조사"
  ],
  "en.h3.ut.data/r3-17": [
    "올해 도서관 방문객이 지난해의 세 배다"
  ],
  "en.h3.ut.data/r3-18": [
    "제목을 읽는다.",
    "단위와 기간을 확인한다.",
    "출처를 본다."
  ],
  "en.h3.ut.data/r3-19": [
    "as half long as를 half as long as로 고친다."
  ],
  "en.h3.ut.data/r3-20": [
    "십 년 안에 물이 부족해질 수 있다"
  ],
  "en.h3.ut.data/r3-21": [
    "5배"
  ],
  "en.h3.ut.data/r3-22": [
    "샤워 시간을 절반으로 줄이기"
  ],
  "en.h3.ut.data/r3-23": [
    "A person in Country A uses six times as much water as a person in Country C.",
    "A person in Country B uses twice as much water as a person in Country C."
  ],
  "en.h3.ut.data/r3-24": [
    "8,500리터"
  ],
  "en.h3.ut.data/r3-25": [
    [
      "Quinn",
      "bar chart"
    ],
    [
      "Rosa",
      "line graph"
    ],
    [
      "Sam",
      "pie chart"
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

const nodeIds = ["en.h3.data.words", "en.h3.data.times", "en.h3.data.read", "en.h3.data.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.h3.ut.data");
if (!ut) throw new Error("en.h3.ut.data 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고3 영어 5단원 Data Stories (T298) 정답", () => {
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
