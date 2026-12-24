import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 고1 영어 5단원 Short Stories (T282) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.h1.stories.words/c1": [
    "안도한"
  ],
  "en.h1.stories.words/c2": [
    "어두운, 우울한"
  ],
  "en.h1.stories.words/c3": [
    "mood",
    "atmosphere"
  ],
  "en.h1.stories.words/p1": [
    "relieved"
  ],
  "en.h1.stories.words/p2": [
    [
      "hopeful",
      "희망에 찬"
    ],
    [
      "hopeless",
      "희망이 없는"
    ],
    [
      "careless",
      "조심성 없는"
    ]
  ],
  "en.h1.stories.words/r1": [
    "안도하고 밝아졌다"
  ],
  "en.h1.stories.words/r2": [
    "The gym was silent, and the mood was gloomy."
  ],
  "en.h1.stories.words/r3": [
    "determined"
  ],
  "en.h1.stories.words/a1": [
    "desperate"
  ],
  "en.h1.stories.words/a2": [
    [
      "setting",
      "배경"
    ],
    [
      "plot",
      "줄거리"
    ],
    [
      "sacrifice",
      "희생"
    ]
  ],
  "en.h1.stories.words/a3": [
    "으스스하고 긴장된"
  ],
  "en.h1.stories.words/a4": [
    "hopeless"
  ],
  "en.h1.stories.words/a5": [
    "불안했다가 안도했다"
  ],
  "en.h1.stories.words/d1": [
    "어둡고 긴장된"
  ],
  "en.h1.stories.words/d2": [
    "어둑한"
  ],
  "en.h1.stories.words/g1-1": [
    "gloomy, peaceful"
  ],
  "en.h1.stories.words/g1-2": [
    "recovered"
  ],
  "en.h1.stories.words/g1-3": [
    [
      "anxious",
      "시험 결과를 기다릴 때"
    ],
    [
      "relieved",
      "잃어버린 강아지를 찾았을 때"
    ],
    [
      "desperate",
      "마지막 기회마저 놓칠 것 같을 때"
    ]
  ],
  "en.h1.stories.words/g2-1": [
    "밝고 평화로운"
  ],
  "en.h1.stories.words/g2-2": [
    "She seemed cheerful.",
    "He became hopeless."
  ],
  "en.h1.stories.words/g2-3": [
    "The mood of the story",
    "becomes cheerful",
    "at the end."
  ],
  "en.h1.stories.words/g3-1": [
    "코치의 말이 미나에게 힘을 주어서"
  ],
  "en.h1.stories.words/g3-2": [
    "row"
  ],
  "en.h1.stories.words/g3-3": [
    "The mood",
    "changes from gloomy",
    "to cheerful."
  ],
  "en.h1.stories.hadpp/c1": [
    "would have passed"
  ],
  "en.h1.stories.hadpp/c2": [
    "번호를 몰라서 전화하지 못했다."
  ],
  "en.h1.stories.hadpp/c3": [
    "우산을 가져왔더라면 젖지 않았을 텐데."
  ],
  "en.h1.stories.hadpp/p1": [
    "그는 지금 대장이 아니다."
  ],
  "en.h1.stories.hadpp/p2": [
    [
      "He talks as if he knew everything.",
      "다 아는 것처럼 말한다."
    ],
    [
      "He talks as if he had been there.",
      "거기 있었던 것처럼 말한다."
    ],
    [
      "Had I known, I would have helped.",
      "알았더라면 도왔을 텐데."
    ]
  ],
  "en.h1.stories.hadpp/r1": [
    "늦게까지 깨어 있다가 알람을 맞추지 않아서"
  ],
  "en.h1.stories.hadpp/r2": [
    "If he had set his alarm, he would have caught the bus.",
    "Now he says, 'If I had prepared earlier, I wouldn't have been so tired.'"
  ],
  "en.h1.stories.hadpp/r3": [
    "were",
    "was"
  ],
  "en.h1.stories.hadpp/a1": [
    "버스를 놓쳐서 늦었다."
  ],
  "en.h1.stories.hadpp/a2": [
    "had seen"
  ],
  "en.h1.stories.hadpp/a3": [
    "그는 조심하지 않아서 꽃병을 깼다."
  ],
  "en.h1.stories.hadpp/a4": [
    "Had"
  ],
  "en.h1.stories.hadpp/a5": [
    "If I had woken up earlier,",
    "I would have seen",
    "the whole show."
  ],
  "en.h1.stories.hadpp/d1": [
    "잘 못 자서 지금 피곤하다."
  ],
  "en.h1.stories.hadpp/d2": [
    "If she had taken the medicine, she would feel better now."
  ],
  "en.h1.stories.hadpp/g1-1": [
    "had checked"
  ],
  "en.h1.stories.hadpp/g1-2": [
    "if",
    "though"
  ],
  "en.h1.stories.hadpp/g1-3": [
    [
      "If I were tall, I would play basketball.",
      "지금 키가 크지 않다."
    ],
    [
      "If I had been tall, I would have played basketball.",
      "예전에 키가 크지 않았다."
    ],
    [
      "When I came, he had gone.",
      "내가 왔을 때 그는 이미 갔다."
    ]
  ],
  "en.h1.stories.hadpp/g2-1": [
    "할머니께 더 자주 전화드리지 못한 것"
  ],
  "en.h1.stories.hadpp/g2-2": [
    "He had stayed up late and forgot to set his alarm.",
    "When he finally arrived, the judges had already left."
  ],
  "en.h1.stories.hadpp/g2-3": [
    "She looked",
    "as if she had forgotten",
    "everything."
  ],
  "en.h1.stories.hadpp/g3-1": [
    "미리 준비하지 않아 지쳤던 것을 후회한다."
  ],
  "en.h1.stories.hadpp/g3-2": [
    "heard"
  ],
  "en.h1.stories.hadpp/g3-3": [
    "If he",
    "hadn't helped us,",
    "we would have lost."
  ],
  "en.h1.stories.read/c1": [
    "화가 났다"
  ],
  "en.h1.stories.read/c2": [
    "할아버지의 피아노와 그 곡을 대신 연주하는 손녀"
  ],
  "en.h1.stories.read/c3": [
    "empty"
  ],
  "en.h1.stories.read/p1": [
    [
      "He stopped playing.",
      "손이 떨려 연주할 수 없게 되었다."
    ],
    [
      "Hana practiced his songs every night.",
      "할아버지를 위로하고 싶었다."
    ],
    [
      "Grandpa smiled.",
      "다시 즐거워졌다."
    ]
  ],
  "en.h1.stories.read/p2": [
    "할아버지는 피아노를 팔았다."
  ],
  "en.h1.stories.read/r1": [
    "손이 떨리기 시작해서"
  ],
  "en.h1.stories.read/r2": [
    "One evening, Grandpa smiled and tapped his fingers on the table to her music."
  ],
  "en.h1.stories.read/r3": [
    "louder",
    "more loudly"
  ],
  "en.h1.stories.read/a1": [
    "처음엔 긴장했지만 나중엔 자랑스러웠다"
  ],
  "en.h1.stories.read/a2": [
    "엄마의 말 덕분에 끝까지 달렸다고 보여 주고 싶어서"
  ],
  "en.h1.stories.read/a3": [
    "But I didn't stop, because I remembered what you always say:"
  ],
  "en.h1.stories.read/a4": [
    "nervous",
    "anxious",
    "tense"
  ],
  "en.h1.stories.read/a5": [
    "1등이 아니어도 끝까지 하는 것이 값지다."
  ],
  "en.h1.stories.read/d1": [
    "새로운 시작과 희망"
  ],
  "en.h1.stories.read/d2": [
    "할아버지와 하나를 잇는 추억과 사랑"
  ],
  "en.h1.stories.read/g1-1": [
    "그리움과 슬픔"
  ],
  "en.h1.stories.read/g1-2": [
    "symbol",
    "sign"
  ],
  "en.h1.stories.read/g1-3": [
    [
      "He clenched his fists.",
      "화가 났다"
    ],
    [
      "She bit her nails.",
      "불안했다"
    ],
    [
      "They hugged and laughed.",
      "기뻤다"
    ]
  ],
  "en.h1.stories.read/g2-1": [
    "친구에게 미안하고 고마운 마음"
  ],
  "en.h1.stories.read/g2-2": [
    "The house became so quiet that it felt empty."
  ],
  "en.h1.stories.read/g2-3": [
    "인물의 말·행동에서 단서를 찾는다.",
    "단서로 심정을 짐작한다.",
    "까닭을 붙여 말한다."
  ],
  "en.h1.stories.read/g3-1": [
    "할아버지가 음악을 즐기는 것을 보고 더 잘 들리게 하고 싶어서"
  ],
  "en.h1.stories.read/g3-2": [
    "Hana's action",
    "shows that she",
    "cares about Grandpa."
  ],
  "en.h1.stories.read/g3-3": [
    "tapped"
  ],
  "en.h1.stories.read/g4-1": [
    "56번"
  ],
  "en.h1.stories.read/g4-2": [
    "10,950번"
  ],
  "en.h1.stories.read/g4-3": [
    [
      "Amy",
      "joy"
    ],
    [
      "Ben",
      "worry"
    ],
    [
      "Cara",
      "anger"
    ]
  ],
  "en.h1.stories.theme/c1": [
    "마지막 담쟁이 잎"
  ],
  "en.h1.stories.theme/c2": [
    "painted"
  ],
  "en.h1.stories.theme/p1": [
    [
      "ivy",
      "담쟁이덩굴"
    ],
    [
      "stormy",
      "폭풍우 치는"
    ],
    [
      "neighbor",
      "이웃"
    ]
  ],
  "en.h1.stories.theme/p2": [
    "존시는 잎을 보았고 포기하지 않았다."
  ],
  "en.h1.stories.theme/r1": [
    "베어먼의 희생과 사랑"
  ],
  "en.h1.stories.theme/r2": [
    "If Johnsy hadn't seen the leaf, she would have given up."
  ],
  "en.h1.ut.stories/r1-01": [
    "불안한"
  ],
  "en.h1.ut.stories/r1-02": [
    "쾌활한, 밝은"
  ],
  "en.h1.ut.stories/r1-03": [
    "plot"
  ],
  "en.h1.ut.stories/r1-04": [
    "sacrifice"
  ],
  "en.h1.ut.stories/r1-05": [
    "would have told"
  ],
  "en.h1.ut.stories/r1-06": [
    "as if"
  ],
  "en.h1.ut.stories/r1-07": [
    "hopeful"
  ],
  "en.h1.ut.stories/r1-08": [
    "been"
  ],
  "en.h1.ut.stories/r1-09": [
    [
      "tense",
      "긴장된"
    ],
    [
      "peaceful",
      "평화로운"
    ],
    [
      "determined",
      "굳게 결심한"
    ]
  ],
  "en.h1.ut.stories/r1-10": [
    "He acts",
    "as if he were",
    "famous."
  ],
  "en.h1.ut.stories/r1-11": [
    "If we had left on time, we would have arrived early."
  ],
  "en.h1.ut.stories/r1-12": [
    "If she had asked me, I would have helped her."
  ],
  "en.h1.ut.stories/r1-13": [
    "gloomy"
  ],
  "en.h1.ut.stories/r1-14": [
    "hopeless"
  ],
  "en.h1.ut.stories/r1-15": [
    "If he had run, he would have won.",
    "He talks as if he were a doctor."
  ],
  "en.h1.ut.stories/r1-16": [
    "어둡다가 밝아졌다"
  ],
  "en.h1.ut.stories/r1-17": [
    "사진기를 가져오지 않았다"
  ],
  "en.h1.ut.stories/r1-18": [
    "Lily was afraid of the high mountain.",
    "Step by step, she kept climbing.",
    "Finally, she reached the top and smiled."
  ],
  "en.h1.ut.stories/r1-19": [
    "would pass를 would have passed로 고친다."
  ],
  "en.h1.ut.stories/r1-20": [
    "이미 떠나고 없었다"
  ],
  "en.h1.ut.stories/r1-21": [
    "2점 차로 이겼다"
  ],
  "en.h1.ut.stories/r1-22": [
    "노인이 친구를 위해 희생한 점"
  ],
  "en.h1.ut.stories/r1-23": [
    "Then his granddaughter, Hana, began to practice his favorite songs every night.",
    "Hana did not say anything, but she played a little louder."
  ],
  "en.h1.ut.stories/r1-24": [
    "90분"
  ],
  "en.h1.ut.stories/r1-25": [
    [
      "Story A",
      "cheerful"
    ],
    [
      "Story B",
      "tense"
    ],
    [
      "Story C",
      "peaceful"
    ]
  ],
  "en.h1.ut.stories/r2-01": [
    "굳게 결심한"
  ],
  "en.h1.ut.stories/r2-02": [
    "배경"
  ],
  "en.h1.ut.stories/r2-03": [
    "tense"
  ],
  "en.h1.ut.stories/r2-04": [
    "relieved"
  ],
  "en.h1.ut.stories/r2-05": [
    "would have had"
  ],
  "en.h1.ut.stories/r2-06": [
    "would have"
  ],
  "en.h1.ut.stories/r2-07": [
    "were"
  ],
  "en.h1.ut.stories/r2-08": [
    "recovered"
  ],
  "en.h1.ut.stories/r2-09": [
    [
      "mood",
      "분위기"
    ],
    [
      "character",
      "인물"
    ],
    [
      "recover",
      "회복하다"
    ]
  ],
  "en.h1.ut.stories/r2-10": [
    "If I",
    "had seen him,",
    "I would have said hello."
  ],
  "en.h1.ut.stories/r2-11": [
    "She looked as if she had been crying."
  ],
  "en.h1.ut.stories/r2-12": [
    "When I got home, my sister had eaten all the cake."
  ],
  "en.h1.ut.stories/r2-13": [
    "sacrifice"
  ],
  "en.h1.ut.stories/r2-14": [
    "cheerful",
    "happy",
    "joyful"
  ],
  "en.h1.ut.stories/r2-15": [
    "The forest was dark and silent.",
    "Sunlight filled the warm kitchen."
  ],
  "en.h1.ut.stories/r2-16": [
    "너무 조용해서 텅 빈 것 같았다"
  ],
  "en.h1.ut.stories/r2-17": [
    "후회한다"
  ],
  "en.h1.ut.stories/r2-18": [
    "Dear Grandma,",
    "Thank you for the warm scarf.",
    "Love, Jisu"
  ],
  "en.h1.ut.stories/r2-19": [
    "has seen을 had seen으로 고친다."
  ],
  "en.h1.ut.stories/r2-20": [
    "두 번 넘어졌지만 끝까지 달렸다"
  ],
  "en.h1.ut.stories/r2-21": [
    "10시간 30분"
  ],
  "en.h1.ut.stories/r2-22": [
    "으스스하고 긴장된"
  ],
  "en.h1.ut.stories/r2-23": [
    "He felt as if the whole world were laughing at him."
  ],
  "en.h1.ut.stories/r2-24": [
    "180점"
  ],
  "en.h1.ut.stories/r2-25": [
    [
      "Dan",
      "relieved"
    ],
    [
      "Eva",
      "anxious"
    ],
    [
      "Finn",
      "desperate"
    ]
  ],
  "en.h1.ut.stories/r3-01": [
    "절망적인"
  ],
  "en.h1.ut.stories/r3-02": [
    "안도한"
  ],
  "en.h1.ut.stories/r3-03": [
    "peaceful"
  ],
  "en.h1.ut.stories/r3-04": [
    "character"
  ],
  "en.h1.ut.stories/r3-05": [
    "might have won"
  ],
  "en.h1.ut.stories/r3-06": [
    "had known"
  ],
  "en.h1.ut.stories/r3-07": [
    "peaceful"
  ],
  "en.h1.ut.stories/r3-08": [
    "if",
    "though"
  ],
  "en.h1.ut.stories/r3-09": [
    [
      "anxious",
      "불안한"
    ],
    [
      "gloomy",
      "어두운, 우울한"
    ],
    [
      "setting",
      "배경"
    ]
  ],
  "en.h1.ut.stories/r3-10": [
    "She felt",
    "as if she had",
    "been dreaming."
  ],
  "en.h1.ut.stories/r3-11": [
    "Had I studied harder, I would have passed."
  ],
  "en.h1.ut.stories/r3-12": [
    "He looked as if he had won the lottery."
  ],
  "en.h1.ut.stories/r3-13": [
    "cheerful"
  ],
  "en.h1.ut.stories/r3-14": [
    "helped"
  ],
  "en.h1.ut.stories/r3-15": [
    "Jake felt anxious before the game.",
    "After the game, he was relieved."
  ],
  "en.h1.ut.stories/r3-16": [
    "굳게 결심하고 일어섰다"
  ],
  "en.h1.ut.stories/r3-17": [
    "지도를 가져오지 않아 길을 잃었다"
  ],
  "en.h1.ut.stories/r3-18": [
    "Kai and Sam had a big fight.",
    "A week later, Kai said sorry first.",
    "In the end, they became best friends."
  ],
  "en.h1.ut.stories/r3-19": [
    "will have come을 would have come으로 고친다."
  ],
  "en.h1.ut.stories/r3-20": [
    "할아버지가 좋아하는 곡을 연습했다"
  ],
  "en.h1.ut.stories/r3-21": [
    "6분"
  ],
  "en.h1.ut.stories/r3-22": [
    "새로운 희망"
  ],
  "en.h1.ut.stories/r3-23": [
    "'Finishing is winning.'"
  ],
  "en.h1.ut.stories/r3-24": [
    "60분"
  ],
  "en.h1.ut.stories/r3-25": [
    [
      "candle",
      "hope"
    ],
    [
      "broken clock",
      "lost time"
    ],
    [
      "red rose",
      "love"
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

const nodeIds = ["en.h1.stories.words", "en.h1.stories.hadpp", "en.h1.stories.read", "en.h1.stories.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.h1.ut.stories");
if (!ut) throw new Error("en.h1.ut.stories 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("고1 영어 5단원 Short Stories (T282) 정답", () => {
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
