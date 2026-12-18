import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 중3 영어 6단원 Stage and Screen (T239) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.m3.stage.words/c1": [
    "관객"
  ],
  "en.m3.stage.words/c2": [
    "대본"
  ],
  "en.m3.stage.words/c3": [
    "actor"
  ],
  "en.m3.stage.words/p1": [
    "Are you nervous?"
  ],
  "en.m3.stage.words/p2": [
    [
      "Is the show over?",
      "↗"
    ],
    [
      "What time is the show?",
      "↘"
    ],
    [
      "The show is over.",
      "↘ (평서문)"
    ]
  ],
  "en.m3.stage.words/r1": [
    "세 개"
  ],
  "en.m3.stage.words/r2": [
    "We will perform on the school stage on Friday, December 20."
  ],
  "en.m3.stage.words/r3": [
    "director"
  ],
  "en.m3.stage.words/a1": [
    "rehearse"
  ],
  "en.m3.stage.words/a2": [
    [
      "scene",
      "장면"
    ],
    [
      "character",
      "등장인물"
    ],
    [
      "perform",
      "공연하다"
    ]
  ],
  "en.m3.stage.words/a3": [
    "연극이 끝날 때 관객이 박수를 쳤다."
  ],
  "en.m3.stage.words/a4": [
    "line",
    "lines"
  ],
  "en.m3.stage.words/a5": [
    "정말 놀라서 되묻고 있다."
  ],
  "en.m3.stage.words/d1": [
    "속삭이며"
  ],
  "en.m3.stage.words/d2": [
    "배우가 무대에서 나간다."
  ],
  "en.m3.stage.words/g1-1": [
    "actor, director"
  ],
  "en.m3.stage.words/g1-2": [
    "audience"
  ],
  "en.m3.stage.words/g1-3": [
    [
      "(angrily)",
      "화내며"
    ],
    [
      "Enter.",
      "등장"
    ],
    [
      "(to the audience)",
      "관객에게"
    ]
  ],
  "en.m3.stage.words/g2-1": [
    "뒷줄 관객도 들리게 크게 말하기"
  ],
  "en.m3.stage.words/g2-2": [
    "Can you see the stage?",
    "Did you bring the script?"
  ],
  "en.m3.stage.words/g2-3": [
    "We will",
    "perform",
    "on the stage on Friday."
  ],
  "en.m3.stage.words/g3-1": [
    "믿지 않거나 시큰둥한 느낌"
  ],
  "en.m3.stage.words/g3-2": [
    "rehearse",
    "practice",
    "practise"
  ],
  "en.m3.stage.words/g3-3": [
    "There are",
    "seven characters",
    "in the play."
  ],
  "en.m3.stage.said/c1": [
    "was"
  ],
  "en.m3.stage.said/c2": [
    "\"I can dance.\""
  ],
  "en.m3.stage.said/c3": [
    "감독은 배우들이 준비됐는지 물었다."
  ],
  "en.m3.stage.said/p1": [
    "read"
  ],
  "en.m3.stage.said/p2": [
    [
      "make + 사람 + 원래 꼴",
      "억지로 ~하게 하다"
    ],
    [
      "let + 사람 + 원래 꼴",
      "~하게 허락하다"
    ],
    [
      "have + 사람 + 원래 꼴",
      "~하도록 맡기다"
    ]
  ],
  "en.m3.stage.said/r1": [
    "너무 길다."
  ],
  "en.m3.stage.said/r2": [
    "The director let her wear a red dress instead."
  ],
  "en.m3.stage.said/r3": [
    "cut"
  ],
  "en.m3.stage.said/a1": [
    "She said that she would come to the show."
  ],
  "en.m3.stage.said/a2": [
    [
      "He said, \"I am hungry.\"",
      "He said that he was hungry."
    ],
    [
      "She said, \"I can swim.\"",
      "She said that she could swim."
    ],
    [
      "They said, \"We will help.\"",
      "They said that they would help."
    ]
  ],
  "en.m3.stage.said/a3": [
    "My parents let me stay up late."
  ],
  "en.m3.stage.said/a4": [
    "if",
    "whether"
  ],
  "en.m3.stage.said/a5": [
    "무대 담당자들에게 조명을 고치게 했다."
  ],
  "en.m3.stage.said/d1": [
    "선생님이 나에게 문을 닫으라고 했다."
  ],
  "en.m3.stage.said/d2": [
    "She told us to be quiet."
  ],
  "en.m3.stage.said/g1-1": [
    "He said that he would finish the script."
  ],
  "en.m3.stage.said/g1-2": [
    "let"
  ],
  "en.m3.stage.said/g1-3": [
    "She made him laugh.",
    "I had my sister wash the dishes."
  ],
  "en.m3.stage.said/g2-1": [
    "의상을 바꿔도 되는지"
  ],
  "en.m3.stage.said/g2-2": [
    "The director",
    "let her",
    "wear a red dress."
  ],
  "en.m3.stage.said/g2-3": [
    "is를 was로 고친다."
  ],
  "en.m3.stage.said/g3-1": [
    "The director",
    "told us",
    "to speak louder."
  ],
  "en.m3.stage.said/g3-2": [
    "could"
  ],
  "en.m3.stage.said/g3-3": [
    "\"The second scene is too long.\""
  ],
  "en.m3.stage.act/c1": [
    "긴장함"
  ],
  "en.m3.stage.act/c2": [
    "대사를 또 잊어버려서"
  ],
  "en.m3.stage.act/c3": [
    "breath"
  ],
  "en.m3.stage.act/p1": [
    [
      "nervous",
      "작고 빠르게"
    ],
    [
      "calm",
      "천천히 낮게"
    ],
    [
      "excited",
      "크고 밝게"
    ]
  ],
  "en.m3.stage.act/p2": [
    "밝고 힘 있게"
  ],
  "en.m3.stage.act/r1": [
    "학교 복도"
  ],
  "en.m3.stage.act/r2": [
    "Mina: (laughing) Okay. Let's go on stage together!"
  ],
  "en.m3.stage.act/r3": [
    "calmly"
  ],
  "en.m3.stage.act/a1": [
    "화남"
  ],
  "en.m3.stage.act/a2": [
    "화남 → 걱정과 안심"
  ],
  "en.m3.stage.act/a3": [
    "휴대폰 배터리가 다 되어서"
  ],
  "en.m3.stage.act/a4": [
    "I'll call",
    "next time.",
    "I promise."
  ],
  "en.m3.stage.act/a5": [
    "(excitedly)"
  ],
  "en.m3.stage.act/d1": [
    "망설임"
  ],
  "en.m3.stage.act/d2": [
    "가져가지 않았다는 것을 강조하려고"
  ],
  "en.m3.stage.act/g1-1": [
    "미안하고 조심스럽다."
  ],
  "en.m3.stage.act/g1-2": [
    "sadly"
  ],
  "en.m3.stage.act/g1-3": [
    [
      "Hooray! We did it!",
      "(excitedly)"
    ],
    [
      "Shh… the baby is sleeping.",
      "(whispering)"
    ],
    [
      "How dare you!",
      "(angrily)"
    ]
  ],
  "en.m3.stage.act/g2-1": [
    "걱정 → 안심"
  ],
  "en.m3.stage.act/g2-2": [
    "Jun: (calmly) Take a deep breath. You practiced so hard.",
    "Jun: (smiling) Then they'll laugh because the play is funny, not because of you."
  ],
  "en.m3.stage.act/g2-3": [
    "nervous",
    "worried about the audience",
    "laughing"
  ],
  "en.m3.stage.act/g3-1": [
    "끝을 올려 걱정스럽게"
  ],
  "en.m3.stage.act/g3-2": [
    "Don't",
    "worry.",
    "You'll do great."
  ],
  "en.m3.stage.act/g3-3": [
    "nervously"
  ],
  "en.m3.stage.act/g4-1": [
    "오후 3시 10분"
  ],
  "en.m3.stage.act/g4-2": [
    "30개"
  ],
  "en.m3.stage.act/g4-3": [
    [
      "Rin",
      "dancer"
    ],
    [
      "Sol",
      "actor with lines"
    ],
    [
      "Tae",
      "director"
    ]
  ],
  "en.m3.stage.theme/c1": [
    "삼촌이 아버지를 죽이고 왕이 되었다."
  ],
  "en.m3.stage.theme/c2": [
    "Shakespeare"
  ],
  "en.m3.stage.theme/p1": [
    [
      "justice",
      "정의"
    ],
    [
      "weakness",
      "약점"
    ],
    [
      "proof",
      "증거"
    ]
  ],
  "en.m3.stage.theme/p2": [
    "햄릿은 정의를 원하지만 행동하기 전에 오래 기다린다."
  ],
  "en.m3.stage.theme/r1": [
    "삼촌이 죄가 있는지 연극으로 확인한다."
  ],
  "en.m3.stage.theme/r2": [
    "Because many bad things happen while he waits."
  ],
  "en.m3.ut.stage/r1-01": [
    "대본"
  ],
  "en.m3.ut.stage/r1-02": [
    "연극 연습을 이끈다."
  ],
  "en.m3.ut.stage/r1-03": [
    "scene"
  ],
  "en.m3.ut.stage/r1-04": [
    "stage"
  ],
  "en.m3.ut.stage/r1-05": [
    "was"
  ],
  "en.m3.ut.stage/r1-06": [
    "Do you like the play?"
  ],
  "en.m3.ut.stage/r1-07": [
    "clean"
  ],
  "en.m3.ut.stage/r1-08": [
    "if",
    "whether"
  ],
  "en.m3.ut.stage/r1-09": [
    [
      "audience",
      "관객"
    ],
    [
      "rehearse",
      "예행연습하다"
    ],
    [
      "character",
      "등장인물"
    ]
  ],
  "en.m3.ut.stage/r1-10": [
    "My mom",
    "let me",
    "sleep over at my friend's house."
  ],
  "en.m3.ut.stage/r1-11": [
    "He said that he could play the guitar."
  ],
  "en.m3.ut.stage/r1-12": [
    "The teacher had us write a script."
  ],
  "en.m3.ut.stage/r1-13": [
    "perform"
  ],
  "en.m3.ut.stage/r1-14": [
    "angrily"
  ],
  "en.m3.ut.stage/r1-15": [
    "Where is the theater?",
    "I love this scene."
  ],
  "en.m3.ut.stage/r1-16": [
    "깊게 숨 쉬기"
  ],
  "en.m3.ut.stage/r1-17": [
    "신남"
  ],
  "en.m3.ut.stage/r1-18": [
    "The director said the scene was too long.",
    "We cut three lines.",
    "Yuna asked to change her costume.",
    "The crew fixed the lights."
  ],
  "en.m3.ut.stage/r1-19": [
    "to rest를 rest로 고친다."
  ],
  "en.m3.ut.stage/r1-20": [
    "빨간 드레스 입기"
  ],
  "en.m3.ut.stage/r1-21": [
    "400,000원"
  ],
  "en.m3.ut.stage/r1-22": [
    "The director told the actor to slow down."
  ],
  "en.m3.ut.stage/r1-23": [
    "Mina: (nervously) I can't do it. I forgot my lines again!",
    "Jun: (calmly) Take a deep breath. You practiced so hard.",
    "Jun: (smiling) Then they'll laugh because the play is funny, not because of you.",
    "Mina: (laughing) Okay. Let's go on stage together!"
  ],
  "en.m3.ut.stage/r1-24": [
    "오후 8시 15분"
  ],
  "en.m3.ut.stage/r1-25": [
    [
      "Ana",
      "lights"
    ],
    [
      "Bo",
      "music"
    ],
    [
      "Cy",
      "costumes"
    ]
  ],
  "en.m3.ut.stage/r2-01": [
    "장면"
  ],
  "en.m3.ut.stage/r2-02": [
    "공연하다"
  ],
  "en.m3.ut.stage/r2-03": [
    "audience"
  ],
  "en.m3.ut.stage/r2-04": [
    "director"
  ],
  "en.m3.ut.stage/r2-05": [
    "could"
  ],
  "en.m3.ut.stage/r2-06": [
    "Why are you late?"
  ],
  "en.m3.ut.stage/r2-07": [
    "go"
  ],
  "en.m3.ut.stage/r2-08": [
    "was"
  ],
  "en.m3.ut.stage/r2-09": [
    [
      "\"I am late.\"",
      "She said that she was late."
    ],
    [
      "\"I will go.\"",
      "She said that she would go."
    ],
    [
      "\"I can draw.\"",
      "She said that she could draw."
    ]
  ],
  "en.m3.ut.stage/r2-10": [
    "The director",
    "made us",
    "practice the scene again."
  ],
  "en.m3.ut.stage/r2-11": [
    "She asked if I liked the play."
  ],
  "en.m3.ut.stage/r2-12": [
    "He told me to bring my script."
  ],
  "en.m3.ut.stage/r2-13": [
    "character"
  ],
  "en.m3.ut.stage/r2-14": [
    "whispering"
  ],
  "en.m3.ut.stage/r2-15": [
    "Mom made me eat vegetables.",
    "I had my friend check my lines."
  ],
  "en.m3.ut.stage/r2-16": [
    "관객이 자기를 비웃을까 봐"
  ],
  "en.m3.ut.stage/r2-17": [
    "긴장 → 자신감"
  ],
  "en.m3.ut.stage/r2-18": [
    "Mina: I forgot my lines again!",
    "Jun: Take a deep breath.",
    "Mina: What if the audience laughs at me?",
    "Mina: Let's go on stage together!"
  ],
  "en.m3.ut.stage/r2-19": [
    "will을 would로 고친다."
  ],
  "en.m3.ut.stage/r2-20": [
    "무대 담당자에게 조명 고치기"
  ],
  "en.m3.ut.stage/r2-21": [
    "98개"
  ],
  "en.m3.ut.stage/r2-22": [
    "She said that she was ready."
  ],
  "en.m3.ut.stage/r2-23": [
    "He made us cut three lines from that scene.",
    "The director let her wear a red dress instead.",
    "Finally, he had the stage crew fix the lights before the show."
  ],
  "en.m3.ut.stage/r2-24": [
    "65분"
  ],
  "en.m3.ut.stage/r2-25": [
    [
      "Dan",
      "sad"
    ],
    [
      "Eve",
      "happy"
    ],
    [
      "Fin",
      "angry"
    ]
  ],
  "en.m3.ut.stage/r3-01": [
    "감독"
  ],
  "en.m3.ut.stage/r3-02": [
    "대사"
  ],
  "en.m3.ut.stage/r3-03": [
    "rehearse"
  ],
  "en.m3.ut.stage/r3-04": [
    "script"
  ],
  "en.m3.ut.stage/r3-05": [
    "would"
  ],
  "en.m3.ut.stage/r3-06": [
    "긴장"
  ],
  "en.m3.ut.stage/r3-07": [
    "carry"
  ],
  "en.m3.ut.stage/r3-08": [
    "let"
  ],
  "en.m3.ut.stage/r3-09": [
    [
      "angry",
      "세고 짧게"
    ],
    [
      "sad",
      "작고 느리게"
    ],
    [
      "excited",
      "크고 밝게"
    ]
  ],
  "en.m3.ut.stage/r3-10": [
    "He",
    "asked me",
    "if I was hungry."
  ],
  "en.m3.ut.stage/r3-11": [
    "The director told us to speak louder."
  ],
  "en.m3.ut.stage/r3-12": [
    "Sora said that she was sick."
  ],
  "en.m3.ut.stage/r3-13": [
    "audience"
  ],
  "en.m3.ut.stage/r3-14": [
    "calmly"
  ],
  "en.m3.ut.stage/r3-15": [
    "He said that he was busy.",
    "They said that they would help."
  ],
  "en.m3.ut.stage/r3-16": [
    "웃으며 자신감을 얻었다."
  ],
  "en.m3.ut.stage/r3-17": [
    "(sadly)"
  ],
  "en.m3.ut.stage/r3-18": [
    "Mia said",
    "that",
    "she was cold."
  ],
  "en.m3.ut.stage/r3-19": [
    "to read를 read로 고친다."
  ],
  "en.m3.ut.stage/r3-20": [
    "\"Can I change my costume?\""
  ],
  "en.m3.ut.stage/r3-21": [
    "15,000원"
  ],
  "en.m3.ut.stage/r3-22": [
    "He asked if I was hungry."
  ],
  "en.m3.ut.stage/r3-23": [
    "Mina: (nervously) I can't do it. I forgot my lines again!",
    "Mina: But what if the audience laughs at me?"
  ],
  "en.m3.ut.stage/r3-24": [
    "다음 주 화요일"
  ],
  "en.m3.ut.stage/r3-25": [
    [
      "Gia",
      "king"
    ],
    [
      "Han",
      "ghost"
    ],
    [
      "Ivy",
      "prince"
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

const nodeIds = ["en.m3.stage.words", "en.m3.stage.said", "en.m3.stage.act", "en.m3.stage.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.m3.ut.stage");
if (!ut) throw new Error("en.m3.ut.stage 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("중3 영어 6단원 Stage and Screen (T239) 정답", () => {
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
