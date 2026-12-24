import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고1 영어 8단원 Explain It Clearly (T285) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.h1.explain.words/c1": [
    "중력"
  ],
  "en.h1.explain.words/c2": [
    "잔해, 파편"
  ],
  "en.h1.explain.words/c3": [
    "satellite"
  ],
  "en.h1.explain.words/p1": [
    "collision"
  ],
  "en.h1.explain.words/p2": [
    [
      "collide",
      "collision"
    ],
    [
      "explode",
      "explosion"
    ],
    [
      "rotate",
      "rotation"
    ]
  ],
  "en.h1.explain.words/r1": [
    "중력"
  ],
  "en.h1.explain.words/r2": [
    "As a result, it travels around Earth in a curved path called an orbit."
  ],
  "en.h1.explain.words/r3": [
    "orbit"
  ],
  "en.h1.explain.words/a1": [
    "launch"
  ],
  "en.h1.explain.words/a2": [
    [
      "atmosphere",
      "대기"
    ],
    [
      "surface",
      "표면"
    ],
    [
      "process",
      "과정"
    ]
  ],
  "en.h1.explain.words/a3": [
    "그 충돌로 수천 개의 작은 조각이 생겼다."
  ],
  "en.h1.explain.words/a4": [
    "explosion",
    "blast"
  ],
  "en.h1.explain.words/a5": [
    "궤도를 조금 바꿨다"
  ],
  "en.h1.explain.words/d1": [
    "앞에서 말한 내용이 까닭이라고 정리하는 말"
  ],
  "en.h1.explain.words/d2": [
    "일단 ~하면"
  ],
  "en.h1.explain.words/g1-1": [
    "orbit, launch"
  ],
  "en.h1.explain.words/g1-2": [
    "collide",
    "crash"
  ],
  "en.h1.explain.words/g1-3": [
    [
      "Two satellites collide.",
      "Debris is created."
    ],
    [
      "A satellite slows down too much.",
      "It falls back into the atmosphere."
    ],
    [
      "A rocket reaches the right speed.",
      "The satellite enters orbit."
    ]
  ],
  "en.h1.explain.words/g2-1": [
    "공기와 부딪혀 점점 느려져서"
  ],
  "en.h1.explain.words/g2-2": [
    "There was a collision in space.",
    "The explosion was loud."
  ],
  "en.h1.explain.words/g2-3": [
    "The collision",
    "resulted in",
    "a lot of debris."
  ],
  "en.h1.explain.words/g3-1": [
    "앞으로 아주 빠르게 움직여서 계속 땅을 빗나가기 때문에"
  ],
  "en.h1.explain.words/g3-2": [
    "atmosphere",
    "air"
  ],
  "en.h1.explain.words/g3-3": [
    "This is",
    "why",
    "satellites don't fall."
  ],
  "en.h1.explain.passive/c1": [
    "have been discovered"
  ],
  "en.h1.explain.passive/c2": [
    "그 우주 정거장에는 지금까지 많은 우주 비행사가 다녀갔다."
  ],
  "en.h1.explain.passive/c3": [
    "그 로켓은 아직 발사되지 않았다."
  ],
  "en.h1.explain.passive/p1": [
    "to wear"
  ],
  "en.h1.explain.passive/p2": [
    [
      "They made him clean the lab.",
      "He was made to clean the lab."
    ],
    [
      "We heard her sing a song.",
      "She was heard to sing a song."
    ],
    [
      "They have launched the rocket.",
      "The rocket has been launched."
    ]
  ],
  "en.h1.explain.passive/r1": [
    "두 위성이 서로 부딪혔다"
  ],
  "en.h1.explain.passive/r2": [
    "Many of them have stopped working, but they have not been removed."
  ],
  "en.h1.explain.passive/r3": [
    "been"
  ],
  "en.h1.explain.passive/a1": [
    "그 위성은 이미 궤도에서 치워졌다"
  ],
  "en.h1.explain.passive/a2": [
    "to step"
  ],
  "en.h1.explain.passive/a3": [
    "일꾼들은 발사를 멈추라는 지시를 받았다(멈춰야 했다)."
  ],
  "en.h1.explain.passive/a4": [
    "been"
  ],
  "en.h1.explain.passive/a5": [
    "Many satellites",
    "have been sent",
    "into space."
  ],
  "en.h1.explain.passive/d1": [
    "우주 쓰레기는 치워져야 한다."
  ],
  "en.h1.explain.passive/d2": [
    "be solved"
  ],
  "en.h1.explain.passive/g1-1": [
    "have been launched"
  ],
  "en.h1.explain.passive/g1-2": [
    "to"
  ],
  "en.h1.explain.passive/g1-3": [
    [
      "The satellite has been repaired.",
      "위성이 이미 고쳐졌다."
    ],
    [
      "The satellite will be repaired.",
      "위성이 고쳐질 것이다."
    ],
    [
      "The satellite must be repaired.",
      "위성이 고쳐져야 한다."
    ]
  ],
  "en.h1.explain.passive/g2-1": [
    "우주 쓰레기 일부가 그물로 잡혔다"
  ],
  "en.h1.explain.passive/g2-2": [
    "In 2009, two satellites were reported to have crashed into each other above Siberia.",
    "Since then, satellite companies have been asked to share more information about their orbits."
  ],
  "en.h1.explain.passive/g2-3": [
    "The astronaut",
    "was seen to smile",
    "in space."
  ],
  "en.h1.explain.passive/g3-1": [
    "2009년에 위성끼리 부딪히는 일이 일어나서"
  ],
  "en.h1.explain.passive/g3-2": [
    "to"
  ],
  "en.h1.explain.passive/g3-3": [
    "The old satellites",
    "have not been",
    "removed yet."
  ],
  "en.h1.explain.write/c1": [
    "Space debris is any human-made object in orbit that is no longer useful."
  ],
  "en.h1.explain.write/c2": [
    "As shown in the diagram, one collision can create thousands of new pieces."
  ],
  "en.h1.explain.write/c3": [
    "shown",
    "seen",
    "illustrated"
  ],
  "en.h1.explain.write/p1": [
    [
      "A comet is a ball of ice and dust.",
      "정의"
    ],
    [
      "Then, it moves closer to the Sun.",
      "과정"
    ],
    [
      "This is why it has a bright tail.",
      "정리"
    ]
  ],
  "en.h1.explain.write/p2": [
    "First → Then → Finally"
  ],
  "en.h1.explain.write/r1": [
    "궤도에 그대로 남는다"
  ],
  "en.h1.explain.write/r2": [
    "This is why scientists say we must reduce space debris now."
  ],
  "en.h1.explain.write/r3": [
    "reduce",
    "decrease",
    "cut",
    "lessen",
    "lower"
  ],
  "en.h1.explain.write/a1": [
    "④ 부딪혀 파편으로 부서지는 단계"
  ],
  "en.h1.explain.write/a2": [
    "First, the satellite is launched.",
    "Then, the satellite stops working.",
    "Finally, it breaks into pieces in a collision."
  ],
  "en.h1.explain.write/a3": [
    "I think space is really beautiful."
  ],
  "en.h1.explain.write/a4": [
    "launched"
  ],
  "en.h1.explain.write/a5": [
    "과정의 차례를 그림과 같게 바꿨다"
  ],
  "en.h1.explain.write/d1": [
    "익숙한 것에 빗대어 위험을 쉽게 떠올리게 한다"
  ],
  "en.h1.explain.write/d2": [
    "Gravity is like an invisible rope."
  ],
  "en.h1.explain.write/g1-1": [
    "Satellites are launched by rockets."
  ],
  "en.h1.explain.write/g1-2": [
    "why"
  ],
  "en.h1.explain.write/g1-3": [
    [
      "As shown in the diagram,",
      "자료 끌어오기"
    ],
    [
      "First,",
      "과정의 시작"
    ],
    [
      "This is why",
      "정리"
    ]
  ],
  "en.h1.explain.write/g2-1": [
    "물이 데워져 수증기가 된다"
  ],
  "en.h1.explain.write/g2-2": [
    "First, a satellite is launched and works in orbit for several years.",
    "When it stops working, it usually stays in orbit.",
    "Then, if it collides with another object, it breaks into many small pieces."
  ],
  "en.h1.explain.write/g2-3": [
    "Two satellites collide.",
    "Thousands of pieces spread in orbit.",
    "More pieces hit other satellites."
  ],
  "en.h1.explain.write/g3-1": [
    "As shown in the diagram, one collision can create thousands of new pieces."
  ],
  "en.h1.explain.write/g3-2": [
    "As shown",
    "in the diagram,",
    "the satellite stays in orbit."
  ],
  "en.h1.explain.write/g3-3": [
    "longer"
  ],
  "en.h1.explain.write/g4-1": [
    "480km"
  ],
  "en.h1.explain.write/g4-2": [
    "2,430개"
  ],
  "en.h1.explain.write/g4-3": [
    [
      "Object A",
      "working"
    ],
    [
      "Object B",
      "stopped"
    ],
    [
      "Object C",
      "broken"
    ]
  ],
  "en.h1.explain.theme/c1": [
    "아주 빠르게 움직여서"
  ],
  "en.h1.explain.theme/c2": [
    "magnets"
  ],
  "en.h1.explain.theme/p1": [
    [
      "damage",
      "손상을 입히다"
    ],
    [
      "share the cost",
      "비용을 나누다"
    ],
    [
      "magnet",
      "자석"
    ]
  ],
  "en.h1.explain.theme/p2": [
    "새로운 생각들이 (지금까지) 시험되어 왔다."
  ],
  "en.h1.explain.theme/r1": [
    "모두가 위성에서 이익을 얻기 때문에"
  ],
  "en.h1.explain.theme/r2": [
    "If a company's satellite has been broken into pieces, that company should pay."
  ],
  "en.h1.ut.explain/r1-01": [
    "궤도"
  ],
  "en.h1.ut.explain/r1-02": [
    "대기"
  ],
  "en.h1.ut.explain/r1-03": [
    "collide"
  ],
  "en.h1.ut.explain/r1-04": [
    "launch"
  ],
  "en.h1.ut.explain/r1-05": [
    "has been repaired"
  ],
  "en.h1.ut.explain/r1-06": [
    "was made to"
  ],
  "en.h1.ut.explain/r1-07": [
    "collision"
  ],
  "en.h1.ut.explain/r1-08": [
    "been"
  ],
  "en.h1.ut.explain/r1-09": [
    [
      "gravity",
      "중력"
    ],
    [
      "debris",
      "잔해, 파편"
    ],
    [
      "process",
      "과정"
    ]
  ],
  "en.h1.ut.explain/r1-10": [
    "The students",
    "were made to clean",
    "the classroom."
  ],
  "en.h1.ut.explain/r1-11": [
    "Many rockets have been launched this year."
  ],
  "en.h1.ut.explain/r1-12": [
    "The bird was seen to fly away."
  ],
  "en.h1.ut.explain/r1-13": [
    "satellite"
  ],
  "en.h1.ut.explain/r1-14": [
    "in"
  ],
  "en.h1.ut.explain/r1-15": [
    "The rocket has been launched.",
    "She was made to sing again."
  ],
  "en.h1.ut.explain/r1-16": [
    "대기로 다시 떨어진다"
  ],
  "en.h1.ut.explain/r1-17": [
    "망원경이 세 번 고쳐졌다"
  ],
  "en.h1.ut.explain/r1-18": [
    "The Moon goes around Earth.",
    "As it moves, we see different amounts of its sunlit side.",
    "This is why the Moon seems to change shape."
  ],
  "en.h1.ut.explain/r1-19": [
    "have not removed를 have not been removed로 고친다."
  ],
  "en.h1.ut.explain/r1-20": [
    "치워지지 않고 남아 있다"
  ],
  "en.h1.ut.explain/r1-21": [
    "16바퀴"
  ],
  "en.h1.ut.explain/r1-22": [
    "파편이 많아지면 충돌이 꼬리를 물고 일어날 수 있어서"
  ],
  "en.h1.ut.explain/r1-23": [
    "First, a satellite is launched and works in orbit for several years."
  ],
  "en.h1.ut.explain/r1-24": [
    "500개"
  ],
  "en.h1.ut.explain/r1-25": [
    [
      "Sat 1",
      "weather"
    ],
    [
      "Sat 2",
      "GPS"
    ],
    [
      "Sat 3",
      "phone"
    ]
  ],
  "en.h1.ut.explain/r2-01": [
    "잔해, 파편"
  ],
  "en.h1.ut.explain/r2-02": [
    "중력"
  ],
  "en.h1.ut.explain/r2-03": [
    "surface"
  ],
  "en.h1.ut.explain/r2-04": [
    "orbit"
  ],
  "en.h1.ut.explain/r2-05": [
    "have been used"
  ],
  "en.h1.ut.explain/r2-06": [
    "was seen to"
  ],
  "en.h1.ut.explain/r2-07": [
    "explosion"
  ],
  "en.h1.ut.explain/r2-08": [
    "to"
  ],
  "en.h1.ut.explain/r2-09": [
    [
      "orbit",
      "궤도"
    ],
    [
      "launch",
      "발사하다"
    ],
    [
      "surface",
      "표면"
    ]
  ],
  "en.h1.ut.explain/r2-10": [
    "The bridge",
    "has already been",
    "rebuilt."
  ],
  "en.h1.ut.explain/r2-11": [
    "The workers were made to wear helmets."
  ],
  "en.h1.ut.explain/r2-12": [
    "The letters have been sent."
  ],
  "en.h1.ut.explain/r2-13": [
    "gravity"
  ],
  "en.h1.ut.explain/r2-14": [
    "collided",
    "crashed"
  ],
  "en.h1.ut.explain/r2-15": [
    "First, water is heated.",
    "Then, it rises into the air."
  ],
  "en.h1.ut.explain/r2-16": [
    "궤도에 있는, 더 이상 쓸모없는 사람이 만든 물체"
  ],
  "en.h1.ut.explain/r2-17": [
    "밤하늘을 가로지르는 별똥별"
  ],
  "en.h1.ut.explain/r2-18": [
    "First, the rocket is launched.",
    "Then, the satellite is released.",
    "Finally, the satellite enters orbit."
  ],
  "en.h1.ut.explain/r2-19": [
    "clean 앞에 to를 넣는다."
  ],
  "en.h1.ut.explain/r2-20": [
    "로켓"
  ],
  "en.h1.ut.explain/r2-21": [
    "16억 원"
  ],
  "en.h1.ut.explain/r2-22": [
    "자석으로 낡은 위성을 붙잡아 끌어 내리기"
  ],
  "en.h1.ut.explain/r2-23": [
    "Many of them have stopped working, but they have not been removed."
  ],
  "en.h1.ut.explain/r2-24": [
    "7,200개"
  ],
  "en.h1.ut.explain/r2-25": [
    [
      "Mia",
      "definition"
    ],
    [
      "Leo",
      "process"
    ],
    [
      "Kai",
      "conclusion"
    ]
  ],
  "en.h1.ut.explain/r3-01": [
    "충돌"
  ],
  "en.h1.ut.explain/r3-02": [
    "과정"
  ],
  "en.h1.ut.explain/r3-03": [
    "satellite"
  ],
  "en.h1.ut.explain/r3-04": [
    "gravity"
  ],
  "en.h1.ut.explain/r3-05": [
    "has been heard"
  ],
  "en.h1.ut.explain/r3-06": [
    "has been removed"
  ],
  "en.h1.ut.explain/r3-07": [
    "to sing"
  ],
  "en.h1.ut.explain/r3-08": [
    "collision",
    "crash"
  ],
  "en.h1.ut.explain/r3-09": [
    [
      "satellite",
      "인공위성"
    ],
    [
      "collide",
      "충돌하다"
    ],
    [
      "atmosphere",
      "대기"
    ]
  ],
  "en.h1.ut.explain/r3-10": [
    "The dog",
    "was seen to cross",
    "the road."
  ],
  "en.h1.ut.explain/r3-11": [
    "As shown in the diagram, the Moon goes around Earth."
  ],
  "en.h1.ut.explain/r3-12": [
    "He was made to apologize."
  ],
  "en.h1.ut.explain/r3-13": [
    "atmosphere"
  ],
  "en.h1.ut.explain/r3-14": [
    "why"
  ],
  "en.h1.ut.explain/r3-15": [
    "The Moon goes around Earth.",
    "Water boils at 100°C at sea level."
  ],
  "en.h1.ut.explain/r3-16": [
    "궤도 정보를 더 많이 나누도록 요청받아 왔다"
  ],
  "en.h1.ut.explain/r3-17": [
    "그림에 맞게 과정의 차례를 고쳤다"
  ],
  "en.h1.ut.explain/r3-18": [
    "Space debris is useless human-made objects in orbit.",
    "When two objects collide, many pieces are created.",
    "This is why it is dangerous."
  ],
  "en.h1.ut.explain/r3-19": [
    "show를 shown으로 고친다."
  ],
  "en.h1.ut.explain/r3-20": [
    "많은 작은 조각으로 부서진다"
  ],
  "en.h1.ut.explain/r3-21": [
    "53초"
  ],
  "en.h1.ut.explain/r3-22": [
    "수증기가 식어 구름이 된다"
  ],
  "en.h1.ut.explain/r3-23": [
    "As a result, it travels around Earth in a curved path called an orbit."
  ],
  "en.h1.ut.explain/r3-24": [
    "낮 12시"
  ],
  "en.h1.ut.explain/r3-25": [
    [
      "Picture X",
      "launch"
    ],
    [
      "Picture Y",
      "orbit"
    ],
    [
      "Picture Z",
      "collision"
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

const nodeIds = ["en.h1.explain.words", "en.h1.explain.passive", "en.h1.explain.write", "en.h1.explain.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.h1.ut.explain");
if (!ut) throw new Error("en.h1.ut.explain 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 영어 8단원 Explain It Clearly (T285) 정답", () => {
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
