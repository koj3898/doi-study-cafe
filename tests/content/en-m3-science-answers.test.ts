import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중3 영어 2단원 Science Today 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * T235
 */
const EXPECTED: Record<string, unknown> = {
  "en.m3.science.words/c1": [
    "measure"
  ],
  "en.m3.science.words/c2": [
    "가설"
  ],
  "en.m3.science.words/c3": [
    "measure",
    "measured"
  ],
  "en.m3.science.words/p1": [
    [
      "observe",
      "관찰하다"
    ],
    [
      "predict",
      "예측하다"
    ],
    [
      "prove",
      "증명하다"
    ]
  ],
  "en.m3.science.words/p2": [
    "hypothesis",
    "experiment",
    "conclusion"
  ],
  "en.m3.science.words/r1": [
    "빛"
  ],
  "en.m3.science.words/r2": [
    "Result: The plant by the window grew 6 cm. The plant in the box grew 2 cm and turned yellow."
  ],
  "en.m3.science.words/r3": [
    "6",
    "6cm",
    "6 cm"
  ],
  "en.m3.science.words/a1": [
    "She predicts it will rain."
  ],
  "en.m3.science.words/a2": [
    [
      "temperature",
      "온도"
    ],
    [
      "pressure",
      "압력"
    ],
    [
      "gravity",
      "중력"
    ]
  ],
  "en.m3.science.words/a3": [
    "gravity"
  ],
  "en.m3.science.words/a4": [
    "result",
    "results"
  ],
  "en.m3.science.words/a5": [
    "observing birds"
  ],
  "en.m3.science.words/d1": [
    "scientist"
  ],
  "en.m3.science.words/d2": [
    "scientific"
  ],
  "en.m3.science.words/g1-1": [
    "hypothesis"
  ],
  "en.m3.science.words/g1-2": [
    "observed",
    "watched"
  ],
  "en.m3.science.words/g1-3": [
    [
      "Does salt melt ice faster?",
      "question"
    ],
    [
      "Salt melted the ice in 5 minutes.",
      "result"
    ],
    [
      "So salt helps ice melt faster.",
      "conclusion"
    ]
  ],
  "en.m3.science.words/g2-1": [
    "Warm water dissolved sugar faster."
  ],
  "en.m3.science.words/g2-2": [
    "hypothesis",
    "conclusion"
  ],
  "en.m3.science.words/g2-3": [
    "We measured",
    "the temperature",
    "of the water."
  ],
  "en.m3.science.words/g3-1": [
    "자료가 가설을 뒷받침하지 않았다."
  ],
  "en.m3.science.words/g3-2": [
    "scientist"
  ],
  "en.m3.science.words/g3-3": [
    "We",
    "predict that",
    "it will rain."
  ],
  "en.m3.science.participle/c1": [
    "wearing"
  ],
  "en.m3.science.participle/c2": [
    "written"
  ],
  "en.m3.science.participle/c3": [
    "broken"
  ],
  "en.m3.science.participle/p1": [
    [
      "It ___ been snowing.",
      "has"
    ],
    [
      "They ___ been waiting.",
      "have"
    ],
    [
      "We have been here ___ 9 a.m.",
      "since"
    ]
  ],
  "en.m3.science.participle/p2": [
    "She has been reading for an hour."
  ],
  "en.m3.science.participle/r1": [
    "20년"
  ],
  "en.m3.science.participle/r2": [
    "Scientists have been studying a glacier in the mountains for 20 years."
  ],
  "en.m3.science.participle/r3": [
    "farms"
  ],
  "en.m3.science.participle/a1": [
    "The boy",
    "running in the park",
    "is my brother."
  ],
  "en.m3.science.participle/a2": [
    "for 30 minutes"
  ],
  "en.m3.science.participle/a3": [
    "made"
  ],
  "en.m3.science.participle/a4": [
    "since"
  ],
  "en.m3.science.participle/a5": [
    "They have been working since 8 a.m."
  ],
  "en.m3.science.participle/d1": [
    "exciting"
  ],
  "en.m3.science.participle/d2": [
    "surprised"
  ],
  "en.m3.science.participle/g1-1": [
    "a cake ___ by my mom (bake)"
  ],
  "en.m3.science.participle/g1-2": [
    "It has been raining since Monday.",
    "It has rained since Monday."
  ],
  "en.m3.science.participle/g1-3": [
    "The girl singing on stage is Mina.",
    "I have been living here for five years."
  ],
  "en.m3.science.participle/g2-1": [
    "since she was six"
  ],
  "en.m3.science.participle/g2-2": [
    [
      "the boy kicking the ball",
      "공을 차는 소년"
    ],
    [
      "the ball kicked by the boy",
      "소년이 찬 공"
    ],
    [
      "the boy has been kicking the ball",
      "소년이 계속 공을 차 왔다"
    ]
  ],
  "en.m3.science.participle/g2-3": [
    "과학자들은 2020년부터 계속 새 약을 시험해 오고 있다."
  ],
  "en.m3.science.participle/g3-1": [
    "The photo taking by Jun is beautiful."
  ],
  "en.m3.science.participle/g3-2": [
    "for"
  ],
  "en.m3.science.participle/g3-3": [
    "The fish",
    "caught in the river",
    "was big."
  ],
  "en.m3.science.read/c1": [
    "벌은 식물이 열매를 맺는 데 중요하다."
  ],
  "en.m3.science.read/c2": [
    "Bees are important for our food."
  ],
  "en.m3.science.read/c3": [
    "idea"
  ],
  "en.m3.science.read/p1": [
    [
      "The ice cream melted quickly.",
      "날씨가 더웠다."
    ],
    [
      "He yawned all through class.",
      "그는 졸렸다."
    ],
    [
      "The plant's leaves turned brown.",
      "식물이 잘 자라지 못했다."
    ]
  ],
  "en.m3.science.read/p2": [
    "비가 올 것 같았다."
  ],
  "en.m3.science.read/r1": [
    "잠은 뇌와 몸에 중요한 일을 한다."
  ],
  "en.m3.science.read/r2": [
    "So the next time you want to stay up late before a test, think again."
  ],
  "en.m3.science.read/r3": [
    "cells"
  ],
  "en.m3.science.read/a1": [
    "Recycling saves energy."
  ],
  "en.m3.science.read/a2": [
    "잠이 기억에 도움이 된다."
  ],
  "en.m3.science.read/a3": [
    "Amazing Octopus Skills"
  ],
  "en.m3.science.read/a4": [
    "The main idea",
    "of this text",
    "is that water is important."
  ],
  "en.m3.science.read/a5": [
    "The boy didn't study much."
  ],
  "en.m3.science.read/d1": [
    "Water boils at 100°C at sea level."
  ],
  "en.m3.science.read/d2": [
    "Space travel is exciting."
  ],
  "en.m3.science.read/g1-1": [
    "Trees help keep cities cool."
  ],
  "en.m3.science.read/g1-2": [
    "main"
  ],
  "en.m3.science.read/g1-3": [
    [
      "The road was covered with snow.",
      "날씨가 추웠다."
    ],
    [
      "The shop had a long line.",
      "그 가게는 인기가 많다."
    ],
    [
      "The phone screen was black.",
      "배터리가 다 됐을 수 있다."
    ]
  ],
  "en.m3.science.read/g2-1": [
    "We should use less plastic."
  ],
  "en.m3.science.read/g2-2": [
    "In one study, students who ran remembered 20% more.",
    "Walking for 30 minutes improves mood."
  ],
  "en.m3.science.read/g2-3": [
    "화산이 곧 터질 수도 있다."
  ],
  "en.m3.science.read/g3-1": [
    "북극곰은 수영을 싫어한다."
  ],
  "en.m3.science.read/g3-2": [
    "suggests",
    "suggested"
  ],
  "en.m3.science.read/g3-3": [
    "The writer",
    "suggests that",
    "we should save water."
  ],
  "en.m3.science.read/g4-1": [
    "물이 많을수록 늘 잘 자라는 것은 아니다."
  ],
  "en.m3.science.read/g4-2": [
    "Bo"
  ],
  "en.m3.science.read/g4-3": [
    [
      "Dan",
      "soil"
    ],
    [
      "Eve",
      "light"
    ],
    [
      "Fin",
      "water"
    ]
  ],
  "en.m3.science.theme/c1": [
    "더 빨리 자라 색이 바뀌는 작물"
  ],
  "en.m3.science.theme/c2": [
    "long-term effects",
    "longterm effects",
    "long term effects"
  ],
  "en.m3.science.theme/p1": [
    [
      "crop",
      "농작물"
    ],
    [
      "label",
      "표시"
    ],
    [
      "harvest",
      "수확"
    ]
  ],
  "en.m3.science.theme/p2": [
    "Crops"
  ],
  "en.m3.science.theme/r1": [
    "연구가 더 필요하고 분명한 표시가 먼저다."
  ],
  "en.m3.science.theme/r2": [
    "Crops resisting disease can help farmers who have been losing their harvests to bad weather."
  ],
  "en.m3.ut.science/r1-01": [
    "experiment"
  ],
  "en.m3.ut.science/r1-02": [
    "결론"
  ],
  "en.m3.ut.science/r1-03": [
    "playing"
  ],
  "en.m3.ut.science/r1-04": [
    "been"
  ],
  "en.m3.ut.science/r1-05": [
    "첫 문장이나 마지막 문장"
  ],
  "en.m3.ut.science/r1-06": [
    "has been raining"
  ],
  "en.m3.ut.science/r1-07": [
    "measured"
  ],
  "en.m3.ut.science/r1-08": [
    "gravity"
  ],
  "en.m3.ut.science/r1-09": [
    [
      "a sleeping cat",
      "자고 있는 고양이"
    ],
    [
      "a stolen bike",
      "도둑맞은 자전거"
    ],
    [
      "a smiling girl",
      "웃고 있는 소녀"
    ]
  ],
  "en.m3.ut.science/r1-10": [
    "The woman",
    "sitting by the window",
    "is our teacher."
  ],
  "en.m3.ut.science/r1-11": [
    "for five years"
  ],
  "en.m3.ut.science/r1-12": [
    "This is a song loved by many people."
  ],
  "en.m3.ut.science/r1-13": [
    "햇볕이 강했다."
  ],
  "en.m3.ut.science/r1-14": [
    "They have been playing soccer since noon.",
    "They have played soccer since noon."
  ],
  "en.m3.ut.science/r1-15": [
    "data",
    "result"
  ],
  "en.m3.ut.science/r1-16": [
    "The ice in the sun melted first."
  ],
  "en.m3.ut.science/r1-17": [
    "Hypothesis: Salt will make ice melt faster.",
    "Result: Ice with salt melted in 5 minutes.",
    "Conclusion: Salt makes ice melt faster."
  ],
  "en.m3.ut.science/r1-18": [
    "The cookies baking by Dad were sweet."
  ],
  "en.m3.ut.science/r1-19": [
    "since"
  ],
  "en.m3.ut.science/r1-20": [
    "돌고래는 소리로 서로를 부른다."
  ],
  "en.m3.ut.science/r1-21": [
    "We should turn off lights we aren't using."
  ],
  "en.m3.ut.science/r1-22": [
    "amazing – amazed"
  ],
  "en.m3.ut.science/r1-23": [
    "The boy wearing glasses is Jun.",
    "It has been snowing all day."
  ],
  "en.m3.ut.science/r1-24": [
    "2 cm"
  ],
  "en.m3.ut.science/r1-25": [
    [
      "Ari",
      "plants"
    ],
    [
      "Bea",
      "stars"
    ],
    [
      "Cid",
      "birds"
    ]
  ],
  "en.m3.ut.science/r2-01": [
    "hypothesis"
  ],
  "en.m3.ut.science/r2-02": [
    "관찰하다"
  ],
  "en.m3.ut.science/r2-03": [
    "made"
  ],
  "en.m3.ut.science/r2-04": [
    "have"
  ],
  "en.m3.ut.science/r2-05": [
    "직접 쓰지 않았지만 글에서 알 수 있는 뜻"
  ],
  "en.m3.ut.science/r2-06": [
    "a broken window"
  ],
  "en.m3.ut.science/r2-07": [
    "predict"
  ],
  "en.m3.ut.science/r2-08": [
    "data"
  ],
  "en.m3.ut.science/r2-09": [
    [
      "Will plants grow in the dark?",
      "question"
    ],
    [
      "Plants need light to grow.",
      "conclusion"
    ],
    [
      "I think they will grow less.",
      "hypothesis"
    ]
  ],
  "en.m3.ut.science/r2-10": [
    "The picture",
    "painted by him",
    "was beautiful."
  ],
  "en.m3.ut.science/r2-11": [
    "since he was ten"
  ],
  "en.m3.ut.science/r2-12": [
    "The dog barking outside is mine."
  ],
  "en.m3.ut.science/r2-13": [
    "방이 추웠다."
  ],
  "en.m3.ut.science/r2-14": [
    "The letter written by Sam was long.",
    "The letter that was written by Sam was long.",
    "The letter which was written by Sam was long."
  ],
  "en.m3.ut.science/r2-15": [
    "measure",
    "predict"
  ],
  "en.m3.ut.science/r2-16": [
    "Exercise is good for the brain."
  ],
  "en.m3.ut.science/r2-17": [
    "Only a small part of Earth's water is fresh.",
    "And many people don't have enough clean water.",
    "So, save water every day."
  ],
  "en.m3.ut.science/r2-18": [
    "He have been cooking for an hour."
  ],
  "en.m3.ut.science/r2-19": [
    "fallen"
  ],
  "en.m3.ut.science/r2-20": [
    "학생들은 책을 싫어한다."
  ],
  "en.m3.ut.science/r2-21": [
    "The girl was very tired."
  ],
  "en.m3.ut.science/r2-22": [
    "boring – bored"
  ],
  "en.m3.ut.science/r2-23": [
    "I have been reading since lunch.",
    "The window broken by the ball was big.",
    "Look at the crying baby there."
  ],
  "en.m3.ut.science/r2-24": [
    "4 minutes"
  ],
  "en.m3.ut.science/r2-25": [
    [
      "Dia",
      "temperature"
    ],
    [
      "Eli",
      "weight"
    ],
    [
      "Fay",
      "height"
    ]
  ],
  "en.m3.ut.science/r3-01": [
    "temperature"
  ],
  "en.m3.ut.science/r3-02": [
    "예측하다"
  ],
  "en.m3.ut.science/r3-03": [
    "swimming"
  ],
  "en.m3.ut.science/r3-04": [
    "sleeping"
  ],
  "en.m3.ut.science/r3-05": [
    "연구 결과와 숫자"
  ],
  "en.m3.ut.science/r3-06": [
    "have been studying"
  ],
  "en.m3.ut.science/r3-07": [
    "proved"
  ],
  "en.m3.ut.science/r3-08": [
    "pressure"
  ],
  "en.m3.ut.science/r3-09": [
    [
      "She ___ been dancing.",
      "has"
    ],
    [
      "I have lived here ___ ten years.",
      "for"
    ],
    [
      "We have been friends ___ 2020.",
      "since"
    ]
  ],
  "en.m3.ut.science/r3-10": [
    "The dog",
    "sleeping under the tree",
    "is cute."
  ],
  "en.m3.ut.science/r3-11": [
    "for two hours"
  ],
  "en.m3.ut.science/r3-12": [
    "I read a story written in English."
  ],
  "en.m3.ut.science/r3-13": [
    "꽃에 물이 부족했다."
  ],
  "en.m3.ut.science/r3-14": [
    "The man standing at the door is my uncle.",
    "The man who is standing at the door is my uncle.",
    "The man who stands at the door is my uncle.",
    "The man that is standing at the door is my uncle."
  ],
  "en.m3.ut.science/r3-15": [
    "temperature",
    "gravity"
  ],
  "en.m3.ut.science/r3-16": [
    "Music will help plants grow."
  ],
  "en.m3.ut.science/r3-17": [
    "Experiment: We put a black cup and a white cup in the sun.",
    "Result: The dark-colored cup got hotter.",
    "Conclusion: Dark colors take in more heat."
  ],
  "en.m3.ut.science/r3-18": [
    "The song singing by her is popular."
  ],
  "en.m3.ut.science/r3-19": [
    "for"
  ],
  "en.m3.ut.science/r3-20": [
    "철새는 여러 단서로 길을 찾는다."
  ],
  "en.m3.ut.science/r3-21": [
    "We should not waste food."
  ],
  "en.m3.ut.science/r3-22": [
    "shocking – shocked"
  ],
  "en.m3.ut.science/r3-23": [
    "The man fixing my car is kind.",
    "She has been studying all night."
  ],
  "en.m3.ut.science/r3-24": [
    "380 m"
  ],
  "en.m3.ut.science/r3-25": [
    [
      "Gil",
      "no change"
    ],
    [
      "Hye",
      "slow"
    ],
    [
      "Ivo",
      "fast"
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

const nodeIds = ["en.m3.science.words", "en.m3.science.participle", "en.m3.science.read", "en.m3.science.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.m3.ut.science");
if (!ut) throw new Error("en.m3.ut.science 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중3 영어 2단원 Science Today 정답", () => {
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
