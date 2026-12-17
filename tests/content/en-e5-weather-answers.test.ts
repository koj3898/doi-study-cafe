import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { stageOf, stagesOf, type Problem } from "@/lib/content/types";

/**
 * 초5 영어 7단원 Seasons and Weather (T208) 정답 검증.
 * 고르기·순서·짝·근거 고르기 문제는 정답을 번호가 아닌 글로 적어 두고 비교한다(번호를 바꾸면 실패한다).
 * 짧은 답·받아쓰기는 받아 주는 답 목록 전체를 비교한다.
 * 단서 추리 문제는 답이 하나로 정해지는지 직접 확인했다. 대문자·문장부호는 채점이 글자 크기와 부호를 무시하므로 고르기 문제로만 묻는다.
 */
const EXPECTED: Record<string, unknown> = {
  "en.e5.weather.words/c1": [
    "비 오는"
  ],
  "en.e5.weather.words/c2": [
    "겨울"
  ],
  "en.e5.weather.words/c3": [
    "windy"
  ],
  "en.e5.weather.words/p1": [
    [
      "cloud",
      "cloudy"
    ],
    [
      "snow",
      "snowy"
    ]
  ],
  "en.e5.weather.words/p2": [
    "It's sunny today."
  ],
  "en.e5.weather.words/r1": [
    "덥고 비가 와."
  ],
  "en.e5.weather.words/r2": [
    "Spring is warm. Flowers come out."
  ],
  "en.e5.weather.words/r3": [
    "snowy"
  ],
  "en.e5.weather.words/a1": [
    "흐린"
  ],
  "en.e5.weather.words/a2": [
    [
      "☀️",
      "sunny"
    ],
    [
      "🌧️",
      "rainy"
    ],
    [
      "❄️",
      "snowy"
    ]
  ],
  "en.e5.weather.words/a3": [
    "rainy"
  ],
  "en.e5.weather.words/a4": [
    "fall",
    "autumn"
  ],
  "en.e5.weather.words/a5": [
    "여름"
  ],
  "en.e5.weather.words/d1": [
    "안개 낀"
  ],
  "en.e5.weather.words/d2": [
    "지금 비가 오고 있어."
  ],
  "en.e5.weather.words/g1-1": [
    "sunny"
  ],
  "en.e5.weather.words/g1-2": [
    "warm"
  ],
  "en.e5.weather.words/g1-3": [
    [
      "summer",
      "hot"
    ],
    [
      "winter",
      "cold"
    ],
    [
      "fall",
      "cool"
    ]
  ],
  "en.e5.weather.words/g2-1": [
    "목요일"
  ],
  "en.e5.weather.words/g2-2": [
    "It's windy.",
    "It's cloudy."
  ],
  "en.e5.weather.words/g2-3": [
    "spring",
    "summer",
    "fall",
    "winter"
  ],
  "en.e5.weather.words/g3-1": [
    "hot"
  ],
  "en.e5.weather.words/g3-2": [
    "cool"
  ],
  "en.e5.weather.words/g3-3": [
    "Spring",
    "is",
    "warm and",
    "sunny."
  ],
  "en.e5.weather.like/c1": [
    "It's windy."
  ],
  "en.e5.weather.like/c2": [
    "가을"
  ],
  "en.e5.weather.like/c3": [
    "because"
  ],
  "en.e5.weather.like/p1": [
    "It's cloudy and cool."
  ],
  "en.e5.weather.like/p2": [
    [
      "What's the weather like?",
      "It's rainy."
    ],
    [
      "Which season do you like?",
      "I like spring."
    ]
  ],
  "en.e5.weather.like/r1": [
    "춥고 눈이 와."
  ],
  "en.e5.weather.like/r2": [
    "바다에서 수영할 수 있어서"
  ],
  "en.e5.weather.like/r3": [
    "Suji: I like winter because I can make a snowman."
  ],
  "en.e5.weather.like/a1": [
    "소풍을 갈 수 있어서"
  ],
  "en.e5.weather.like/a2": [
    "like"
  ],
  "en.e5.weather.like/a3": [
    "It's snowy."
  ],
  "en.e5.weather.like/a4": [
    "I like",
    "winter",
    "because",
    "I can skate."
  ],
  "en.e5.weather.like/a5": [
    "It's sunny and warm."
  ],
  "en.e5.weather.like/d1": [
    "너무 추워서 겨울이 싫어."
  ],
  "en.e5.weather.like/d2": [
    "너무 더운"
  ],
  "en.e5.weather.like/g1-1": [
    "I like fall because I can see red leaves."
  ],
  "en.e5.weather.like/g1-2": [
    "It's",
    "It is"
  ],
  "en.e5.weather.like/g1-3": [
    [
      "I like winter",
      "because I can make a snowman."
    ],
    [
      "I like summer",
      "because I can swim in the sea."
    ],
    [
      "I like spring",
      "because I can see flowers."
    ]
  ],
  "en.e5.weather.like/g2-1": [
    "부산은 맑고, 남자아이는 여름을 좋아한다."
  ],
  "en.e5.weather.like/g2-2": [
    "It's windy today.",
    "What's the weather like?"
  ],
  "en.e5.weather.like/g2-3": [
    "A: What's the weather like?",
    "B: It's hot and sunny.",
    "A: Do you like summer?",
    "B: I like summer because I can eat ice cream."
  ],
  "en.e5.weather.like/g3-1": [
    "Because I can go skiing."
  ],
  "en.e5.weather.like/g3-2": [
    "weather"
  ],
  "en.e5.weather.like/g3-3": [
    "I don't like",
    "summer",
    "because",
    "it's too hot."
  ],
  "en.e5.weather.read/c1": [
    "글쓴이는 가을을 가장 좋아한다."
  ],
  "en.e5.weather.read/c2": [
    "시원하고 맑아."
  ],
  "en.e5.weather.read/c3": [
    "yellow"
  ],
  "en.e5.weather.read/p1": [
    "In fall, the weather is cool and sunny.",
    "The leaves turn red and yellow.",
    "My family goes hiking on the mountain.",
    "We eat sweet apples and pears."
  ],
  "en.e5.weather.read/p2": [
    "첫 문장이나 마지막 문장"
  ],
  "en.e5.weather.read/r1": [
    "캐나다 사람들은 추운 겨울을 여러 방법으로 즐긴다."
  ],
  "en.e5.weather.read/r2": [
    "They go skating on frozen lakes."
  ],
  "en.e5.weather.read/r3": [
    "March"
  ],
  "en.e5.weather.read/a1": [
    "여름 방학은 즐겁다."
  ],
  "en.e5.weather.read/a2": [
    [
      "frozen",
      "꽁꽁 언"
    ],
    [
      "gloves",
      "장갑"
    ],
    [
      "lake",
      "호수"
    ]
  ],
  "en.e5.weather.read/a3": [
    "스키 타기"
  ],
  "en.e5.weather.read/a4": [
    "Fall is my favorite season.",
    "The leaves turn red and yellow.",
    "We eat sweet apples and pears."
  ],
  "en.e5.weather.read/a5": [
    "Spring is a beautiful season."
  ],
  "en.e5.weather.read/d1": [
    "Winter Fun in Canada"
  ],
  "en.e5.weather.read/d2": [
    "My Fun Summer Vacation"
  ],
  "en.e5.weather.read/g1-1": [
    "산에 등산 가기"
  ],
  "en.e5.weather.read/g1-2": [
    "pears"
  ],
  "en.e5.weather.read/g1-3": [
    [
      "Winter in Canada is very cold.",
      "중심 내용"
    ],
    [
      "They go skating on frozen lakes.",
      "하는 일"
    ],
    [
      "It snows a lot.",
      "날씨"
    ]
  ],
  "en.e5.weather.read/g2-1": [
    "눈썰매를 탄다."
  ],
  "en.e5.weather.read/g2-2": [
    "My pencil is blue."
  ],
  "en.e5.weather.read/g2-3": [
    "Winter is fun.",
    "I make a snowman.",
    "I love winter!"
  ],
  "en.e5.weather.read/g3-1": [
    "캐나다의 여름 날씨"
  ],
  "en.e5.weather.read/g3-2": [
    "winter"
  ],
  "en.e5.weather.read/g3-3": [
    "Summer",
    "is",
    "my favorite",
    "season."
  ],
  "en.e5.weather.read/g4-1": [
    "산(mountain)에서 하는 일"
  ],
  "en.e5.weather.read/g4-2": [
    "Monday",
    "Tuesday",
    "Thursday"
  ],
  "en.e5.weather.read/g4-3": [
    [
      "Mia",
      "winter"
    ],
    [
      "Jay",
      "summer"
    ],
    [
      "Eli",
      "spring"
    ]
  ],
  "en.e5.weather.theme/c1": [
    "언 연못에서 스케이트를 탄다."
  ],
  "en.e5.weather.theme/c2": [
    "yellow"
  ],
  "en.e5.weather.theme/p1": [
    [
      "painter",
      "화가"
    ],
    [
      "frozen pond",
      "언 연못"
    ],
    [
      "bright colors",
      "밝은 색깔"
    ]
  ],
  "en.e5.weather.theme/p2": [
    "그림의 색깔"
  ],
  "en.e5.weather.theme/r1": [
    "고흐의 밀밭 그림, 밝은 색깔이 기분을 좋게 해서"
  ],
  "en.e5.weather.theme/r2": [
    "I like the quiet winter village and the skating people."
  ],
  "en.e5.ut.weather/r1-01": [
    "맑은"
  ],
  "en.e5.ut.weather/r1-02": [
    "여름"
  ],
  "en.e5.ut.weather/r1-03": [
    "snowy"
  ],
  "en.e5.ut.weather/r1-04": [
    "cold"
  ],
  "en.e5.ut.weather/r1-05": [
    "What's the weather like?"
  ],
  "en.e5.ut.weather/r1-06": [
    "It's windy."
  ],
  "en.e5.ut.weather/r1-07": [
    "because"
  ],
  "en.e5.ut.weather/r1-08": [
    "spring"
  ],
  "en.e5.ut.weather/r1-09": [
    [
      "☁️",
      "cloudy"
    ],
    [
      "🌬️",
      "windy"
    ],
    [
      "☀️",
      "sunny"
    ]
  ],
  "en.e5.ut.weather/r1-10": [
    "It's",
    "cloudy and",
    "cool today."
  ],
  "en.e5.ut.weather/r1-11": [
    "스키를 탈 수 있어서"
  ],
  "en.e5.ut.weather/r1-12": [
    "It's rainy today."
  ],
  "en.e5.ut.weather/r1-13": [
    "가을"
  ],
  "en.e5.ut.weather/r1-14": [
    "Which"
  ],
  "en.e5.ut.weather/r1-15": [
    "It's snowy.",
    "It's hot and sunny."
  ],
  "en.e5.ut.weather/r1-16": [
    "cloudy"
  ],
  "en.e5.ut.weather/r1-17": [
    "Thursday"
  ],
  "en.e5.ut.weather/r1-18": [
    "A: What's the weather like?",
    "B: It's sunny.",
    "A: Which season do you like?",
    "B: I like fall because it's cool."
  ],
  "en.e5.ut.weather/r1-19": [
    "I like sunny."
  ],
  "en.e5.ut.weather/r1-20": [
    "글쓴이는 가을을 가장 좋아한다."
  ],
  "en.e5.ut.weather/r1-21": [
    "8도"
  ],
  "en.e5.ut.weather/r1-22": [
    "서울은 눈, 시드니는 맑음"
  ],
  "en.e5.ut.weather/r1-23": [
    "Children wear warm coats.",
    "It snows a lot."
  ],
  "en.e5.ut.weather/r1-24": [
    "Thursday"
  ],
  "en.e5.ut.weather/r1-25": [
    [
      "Tokyo",
      "snowy"
    ],
    [
      "Paris",
      "sunny"
    ],
    [
      "London",
      "rainy"
    ]
  ],
  "en.e5.ut.weather/r2-01": [
    "바람 부는"
  ],
  "en.e5.ut.weather/r2-02": [
    "봄"
  ],
  "en.e5.ut.weather/r2-03": [
    "cloudy"
  ],
  "en.e5.ut.weather/r2-04": [
    "hot"
  ],
  "en.e5.ut.weather/r2-05": [
    "I like winter."
  ],
  "en.e5.ut.weather/r2-06": [
    "It's cold and snowy."
  ],
  "en.e5.ut.weather/r2-07": [
    "It's"
  ],
  "en.e5.ut.weather/r2-08": [
    "winter"
  ],
  "en.e5.ut.weather/r2-09": [
    [
      "spring",
      "🌸"
    ],
    [
      "fall",
      "🍂"
    ],
    [
      "winter",
      "⛄"
    ]
  ],
  "en.e5.ut.weather/r2-10": [
    "I like",
    "summer",
    "because",
    "I can swim."
  ],
  "en.e5.ut.weather/r2-11": [
    "봄"
  ],
  "en.e5.ut.weather/r2-12": [
    "I like fall because it's cool."
  ],
  "en.e5.ut.weather/r2-13": [
    "겨울"
  ],
  "en.e5.ut.weather/r2-14": [
    "like"
  ],
  "en.e5.ut.weather/r2-15": [
    "It's cloudy.",
    "It's snowy."
  ],
  "en.e5.ut.weather/r2-16": [
    "snowy"
  ],
  "en.e5.ut.weather/r2-17": [
    "Wednesday is sunny."
  ],
  "en.e5.ut.weather/r2-18": [
    "Spring is a wonderful season.",
    "Flowers come out everywhere.",
    "I love spring!"
  ],
  "en.e5.ut.weather/r2-19": [
    "I like winter because ski."
  ],
  "en.e5.ut.weather/r2-20": [
    "11월부터 3월까지"
  ],
  "en.e5.ut.weather/r2-21": [
    "winter"
  ],
  "en.e5.ut.weather/r2-22": [
    "비 오는 날도 재미있다."
  ],
  "en.e5.ut.weather/r2-23": [
    "My family goes hiking on the mountain.",
    "We eat sweet apples and pears."
  ],
  "en.e5.ut.weather/r2-24": [
    "3일"
  ],
  "en.e5.ut.weather/r2-25": [
    [
      "Ann",
      "windy"
    ],
    [
      "Bo",
      "sunny"
    ],
    [
      "Cy",
      "snowy"
    ]
  ],
  "en.e5.ut.weather/r3-01": [
    "눈 오는"
  ],
  "en.e5.ut.weather/r3-02": [
    "가을"
  ],
  "en.e5.ut.weather/r3-03": [
    "rainy"
  ],
  "en.e5.ut.weather/r3-04": [
    "warm"
  ],
  "en.e5.ut.weather/r3-05": [
    "It's foggy."
  ],
  "en.e5.ut.weather/r3-06": [
    "I like summer."
  ],
  "en.e5.ut.weather/r3-07": [
    "weather"
  ],
  "en.e5.ut.weather/r3-08": [
    "summer"
  ],
  "en.e5.ut.weather/r3-09": [
    [
      "rain",
      "rainy"
    ],
    [
      "sun",
      "sunny"
    ],
    [
      "wind",
      "windy"
    ]
  ],
  "en.e5.ut.weather/r3-10": [
    "Fall",
    "is",
    "cool and",
    "windy."
  ],
  "en.e5.ut.weather/r3-11": [
    "너무 더워서"
  ],
  "en.e5.ut.weather/r3-12": [
    "What's the weather like?"
  ],
  "en.e5.ut.weather/r3-13": [
    "봄"
  ],
  "en.e5.ut.weather/r3-14": [
    "cool"
  ],
  "en.e5.ut.weather/r3-15": [
    "I like winter because I can skate.",
    "I like summer because I can swim."
  ],
  "en.e5.ut.weather/r3-16": [
    "sunny"
  ],
  "en.e5.ut.weather/r3-17": [
    "Wednesday"
  ],
  "en.e5.ut.weather/r3-18": [
    "A: It's hot today.",
    "A: Do you like summer?",
    "B: I like summer because I can go camping."
  ],
  "en.e5.ut.weather/r3-19": [
    "It cloudy."
  ],
  "en.e5.ut.weather/r3-20": [
    "Winter Fun in Canada"
  ],
  "en.e5.ut.weather/r3-21": [
    "4일"
  ],
  "en.e5.ut.weather/r3-22": [
    "오늘은 흐리고, 남자아이는 가을을 좋아한다."
  ],
  "en.e5.ut.weather/r3-23": [
    "My cat is white."
  ],
  "en.e5.ut.weather/r3-24": [
    "없다"
  ],
  "en.e5.ut.weather/r3-25": [
    [
      "Joy",
      "hot"
    ],
    [
      "Kim",
      "rainy"
    ],
    [
      "Lee",
      "snowy"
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

const nodeIds = ["en.e5.weather.words", "en.e5.weather.like", "en.e5.weather.read", "en.e5.weather.theme"];
const graded: [string, Problem][] = [];
for (const id of nodeIds) {
  const n = loadNode(id);
  for (const s of stagesOf(n)) for (const p of stageOf(n, s).problems) graded.push([`${id}/${p.id}`, p]);
  for (const t of n.gifted?.tiers ?? []) for (const p of t.problems) graded.push([`${id}/${p.id}`, p]);
}
const ut = loadUnitTest("en.e5.ut.weather");
if (!ut) throw new Error("en.e5.ut.weather 없음");
for (const r of ut.rounds) for (const p of r.problems) graded.push([`${ut.id}/${p.id}`, p]);
const withAnswer = graded.filter(([, p]) => value(p) !== null);

describe("초5 영어 7단원 Seasons and Weather (T208) 정답", () => {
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
