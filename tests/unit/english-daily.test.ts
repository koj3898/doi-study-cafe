import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import type { UnitTestProblem } from "@/lib/content/types";
import type { NodeProgress } from "@/lib/engine/mastery";
import { grade, type Response } from "@/lib/engine/grade";
import {
  BOX_DAYS,
  DAILY_NEW,
  DAILY_WORDS,
  acceptableDay,
  addDays,
  buildDailySet,
  canSpell,
  dailyProblems,
  dayKey,
  doneOn,
  dueDay,
  learnedEnglish,
  pickToday,
  rebuildSubmitted,
  scoreDaily,
  speakPicks,
  wordKey,
  wordPool,
  wordProblems,
  wordStates,
  type DailyRow,
  type DailyWord,
} from "@/lib/english/daily";
import { englishDailyCard } from "@/lib/home/cards";

const english = loadAllNodes().filter((n) => n.subject === "english");
const pool = wordPool(english);
const DAY = "2026-12-17";

const right = (p: UnitTestProblem): Response => (p.answer.kind === "choice" ? { kind: "choice", selected: [...p.answer.correct] } : p.answer.kind === "text" ? { kind: "text", value: p.answer.accept[0]! } : { kind: "text", value: "" });
const wrong = (p: UnitTestProblem): Response => (p.answer.kind === "choice" ? { kind: "choice", selected: [(p.answer.correct[0]! + 1) % p.answer.options.length] } : { kind: "text", value: "zzz" });
/** 그날 저녁(한국 시각)에 저장된 한 줄 */
const row = (day: string, items: { word: string; correct: boolean }[]): DailyRow => ({ created_at: `${day}T10:00:00Z`, items });
const w = (word: string, meaning = "뜻"): DailyWord => ({ key: wordKey(word), word, meaning, audio: word, spell: canSpell(word) });

describe("단어 모으기 (T242)", () => {
  it("영어 콘텐츠의 단어 상자에서 모으고, 같은 단어는 한 번만", () => {
    expect(pool.length).toBeGreaterThan(20);
    expect(new Set(pool.map((x) => x.key)).size).toBe(pool.length);
    for (const x of pool) {
      expect(x.key).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(x.meaning.length).toBeGreaterThan(0);
    }
  });

  it("받아쓰기는 영문자 세 낱말 이하만, '/' 로 묶인 항목은 뜻 고르기만", () => {
    expect(canSpell("get up")).toBe(true);
    expect(canSpell("I'm")).toBe(true);
    expect(canSpell("Hello / Hi")).toBe(false);
    expect(canSpell("do my homework now please")).toBe(false);
    const hello = pool.find((x) => x.word === "Hello / Hi");
    expect(hello?.audio).toBe("Hello, Hi");
    expect(hello?.spell).toBe(false);
  });

  it("익힌(숙달·복습) 영어 노드만 단어 출처가 된다", () => {
    const first = english[0]!;
    const progress = [
      { nodeId: first.id, status: "mastered" },
      { nodeId: english[1]!.id, status: "learning" },
      { nodeId: "m.e5.x", status: "mastered" },
    ] as NodeProgress[];
    expect(learnedEnglish(english, progress).map((n) => n.id)).toEqual([first.id]);
  });
});

describe("간격 복습 상자 (T242)", () => {
  it("맞히면 한 칸씩 올라가고, 한 문제라도 틀리면 상자 1", () => {
    const rows = [
      row("2026-12-01", [{ word: "dad", correct: true }, { word: "dad", correct: true }, { word: "mom", correct: true }]),
      row("2026-12-02", [{ word: "dad", correct: true }, { word: "mom", correct: false }]),
    ];
    const s = wordStates(rows);
    expect(s.get("dad")).toEqual({ box: 2, last: "2026-12-02" });
    expect(s.get("mom")).toEqual({ box: 1, last: "2026-12-02" });
  });

  it("같은 날 같은 단어는 처음 기록만 센다 (다시 보낸 제출이 상자를 여러 칸 올리지 않는다)", () => {
    const once = [row("2026-12-01", [{ word: "dad", correct: true }])];
    const twice = [...once, { created_at: "2026-12-01T11:00:00Z", items: [{ word: "dad", correct: true }] }];
    expect(wordStates(twice).get("dad")).toEqual(wordStates(once).get("dad"));
    expect(wordStates([...twice, row("2026-12-02", [{ word: "dad", correct: true }])]).get("dad")?.box).toBe(2);
  });

  it("상자 5를 넘지 않고, 다시 볼 날은 1·2·4·7·14일 뒤", () => {
    const days = Array.from({ length: 7 }, (_, i) => addDays("2026-11-01", i * 15));
    const s = wordStates(days.map((d) => row(d, [{ word: "dad", correct: true }])));
    expect(s.get("dad")?.box).toBe(BOX_DAYS.length);
    expect(BOX_DAYS.map((_, i) => dueDay({ box: i + 1, last: DAY }))).toEqual(["2026-12-18", "2026-12-19", "2026-12-21", "2026-12-24", "2026-12-31"]);
  });

  it("오늘의 단어: 볼 날이 된 단어(낮은 상자부터) → 안 본 단어, 최대 5개", () => {
    const words = ["a", "b", "c", "d", "e", "f", "g", "h"].map((x) => w(`word${x}`));
    const states = new Map([
      ["worda", { box: 3, last: "2026-12-10" }], // 12-14 부터 볼 날
      ["wordb", { box: 1, last: "2026-12-16" }], // 12-17 볼 날
      ["wordc", { box: 2, last: "2026-12-16" }], // 12-18 이라 아직
    ]);
    const picked = pickToday(words, states, DAY).map((x) => x.key);
    expect(picked).toEqual(["wordb", "worda", "wordd", "worde", "wordf"]);
    expect(picked).toHaveLength(DAILY_WORDS);
  });

  it("복습할 단어가 많아도 안 본 단어가 남아 있으면 새 단어 2개 자리를 남긴다 (T276)", () => {
    const words = ["a", "b", "c", "d", "e", "f", "g", "h"].map((x) => w(`word${x}`));
    // 다섯 단어가 모두 오늘 볼 날 (상자 1, 어제 봄)
    const states = new Map(["a", "b", "c", "d", "e"].map((x) => [`word${x}`, { box: 1, last: "2026-12-16" }]));
    const picked = pickToday(words, states, DAY).map((x) => x.key);
    expect(picked).toHaveLength(DAILY_WORDS);
    expect(picked.slice(DAILY_WORDS - DAILY_NEW)).toEqual(["wordf", "wordg"]);
    expect(picked.slice(0, DAILY_WORDS - DAILY_NEW).every((k) => states.has(k))).toBe(true);
    // 안 본 단어가 없으면 복습 단어로 5자리를 채운다
    const only = words.slice(0, 5);
    expect(pickToday(only, states, DAY).map((x) => x.key).sort()).toEqual(["worda", "wordb", "wordc", "wordd", "worde"]);
  });

  it("상자·마지막 날이 같은 복습 단어는 날마다 다른 차례로 고른다 (T276)", () => {
    const words = Array.from({ length: 12 }, (_, i) => w(`word${String.fromCharCode(97 + i)}`));
    const states = new Map(words.map((x) => [x.key, { box: 1, last: "2026-12-10" }]));
    const days = ["2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20"].map((d) => pickToday(words, states, d).map((x) => x.key).join(","));
    expect(pickToday(words, states, "2026-12-17")).toEqual(pickToday(words, states, "2026-12-17"));
    expect(new Set(days).size).toBeGreaterThan(1);
  });

  it("실제 기록처럼 익힌 단원 단어를 날마다 풀면 새 단어가 날마다 나온다 (T276)", () => {
    const learned = english.filter((n) => ["en.e5.hello.words", "en.e5.hello.be", "en.e5.day.time"].includes(n.id));
    const rows: DailyRow[] = [];
    const seen = new Set<string>();
    let prev: string[] = [];
    for (const day of ["2026-12-18", "2026-12-19", "2026-12-20", "2026-12-21", "2026-12-22"]) {
      const words = buildDailySet(learned, english, rows, new Date(`${day}T03:00:00Z`)).words.map((x) => x.key);
      expect(words).toHaveLength(DAILY_WORDS);
      expect(words, day).not.toEqual(prev);
      const fresh = words.filter((k) => !seen.has(k));
      if (day !== "2026-12-18") expect(fresh.length, day).toBeGreaterThanOrEqual(DAILY_NEW);
      for (const k of words) seen.add(k);
      rows.push(row(day, words.map((word) => ({ word, correct: true }))));
      prev = words;
    }
  });

  it("오늘 했는지는 한국 날짜로 본다", () => {
    expect(dayKey(new Date("2026-12-17T15:30:00Z"))).toBe("2026-12-18");
    expect(doneOn([{ created_at: "2026-12-17T15:30:00Z", items: [] }], "2026-12-18")).toBe(true);
    expect(doneOn([{ created_at: "2026-12-17T15:30:00Z", items: [] }], "2026-12-17")).toBe(false);
  });
});

describe("문제 만들기·채점 (T242)", () => {
  const today = pool.slice(0, DAILY_WORDS);
  const problems = dailyProblems(today, pool, DAY);

  it("단어마다 듣고 뜻 고르기(보기 3개, 정답 하나) + 받아쓰기, 정답은 채점 엔진에서 맞음", () => {
    for (const x of today) {
      const m = problems.find((p) => p.id === `m-${x.key}`)!;
      expect(m.audio).toBe(x.audio);
      expect(m.answer.kind).toBe("choice");
      if (m.answer.kind === "choice") {
        expect(m.answer.options).toHaveLength(3);
        expect(new Set(m.answer.options).size).toBe(3);
        expect(m.answer.options[m.answer.correct[0]!]).toBe(x.meaning);
      }
      expect(problems.some((p) => p.id === `s-${x.key}`)).toBe(x.spell);
    }
    for (const p of problems) {
      expect(grade(p, right(p)).status).toBe("correct");
      expect(grade(p, wrong(p)).status).toBe("wrong");
    }
  });

  it("같은 날은 같은 보기 차례, 다른 날은 달라질 수 있다", () => {
    expect(dailyProblems(today, pool, DAY)).toEqual(problems);
    const other = Array.from({ length: 10 }, (_, i) => JSON.stringify(dailyProblems(today, pool, addDays(DAY, i + 1))));
    expect(other.some((o) => o !== JSON.stringify(problems))).toBe(true);
  });

  it("받아쓰기는 대소문자·굽은 따옴표를 너그럽게", () => {
    const p = wordProblems(w("I'm"), pool, DAY).find((x) => x.id === "s-im")!;
    expect(grade(p, { kind: "text", value: "i’m" }).status).toBe("correct");
    expect(grade(p, { kind: "text", value: "im" }).status).toBe("wrong");
  });

  it("채점 결과에 단어 열쇠와 종류를 남긴다", () => {
    const first = problems[0]!;
    const responses = Object.fromEntries(problems.map((p) => [p.id, p === first ? wrong(p) : right(p)]));
    const r = scoreDaily(problems, responses);
    expect(r.total).toBe(problems.length);
    expect(r.correct).toBe(problems.length - 1);
    expect(r.items[0]).toMatchObject({ id: first.id, word: today[0]!.key, kind: "meaning", correct: false });
  });

  it("서버는 제출된 id 로 같은 문제를 다시 만든다. 익히지 않은 단어·5단어 초과·모르는 id 는 받지 않는다", () => {
    const ids = problems.map((p) => p.id);
    expect(rebuildSubmitted(ids, today, pool, DAY)).toEqual(problems);
    expect(rebuildSubmitted(ids, today.slice(1), pool, DAY)).toBeNull();
    const six = pool.slice(0, 6);
    expect(rebuildSubmitted(dailyProblems(six, pool, DAY).map((p) => p.id), six, pool, DAY)).toBeNull();
    expect(rebuildSubmitted([...ids, "x-dad"], today, pool, DAY)).toBeNull();
    expect(rebuildSubmitted([], today, pool, DAY)).toBeNull();
  });

  it("제출 날짜는 오늘이나 어제(한국 시각)만", () => {
    const now = new Date("2026-12-17T03:00:00Z");
    expect(acceptableDay("2026-12-17", now)).toBe(true);
    expect(acceptableDay("2026-12-16", now)).toBe(true);
    expect(acceptableDay("2026-12-15", now)).toBe(false);
    expect(acceptableDay(42, now)).toBe(false);
  });
});

describe("따라 말하기·홈 카드 (T242)", () => {
  it("익힌 노드의 따라 말하기 문장 3개, 같은 날은 같은 문장", () => {
    const a = speakPicks(english, DAY);
    expect(a).toHaveLength(3);
    expect(new Set(a.map((x) => x.text)).size).toBe(3);
    expect(speakPicks(english, DAY)).toEqual(a);
    expect(speakPicks([], DAY)).toEqual([]);
  });

  it("따라 말하기 문장은 이어진 이틀 동안 겹치지 않는다 (T276)", () => {
    const learned = english.filter((n) => ["en.e5.hello.words", "en.e5.hello.be", "en.e5.day.time", "en.e5.where.places", "en.e5.can.actions"].includes(n.id));
    const days = ["2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23"];
    const picks = days.map((d) => speakPicks(learned, d).map((x) => x.text));
    for (const p of picks) expect(new Set(p).size).toBe(3);
    for (let i = 1; i < picks.length; i++) expect(picks[i]!.filter((t) => picks[i - 1]!.includes(t)), days[i]).toEqual([]);
  });

  it("익힌 노드가 없으면 단어도 문장도 없다", () => {
    const set = buildDailySet([], english, [], new Date("2026-12-17T03:00:00Z"));
    expect(set).toMatchObject({ day: DAY, words: [], problems: [], speak: [] });
  });

  it("홈 카드: 볼 단어가 있을 때만", () => {
    expect(englishDailyCard(null)).toBeUndefined();
    expect(englishDailyCard({ words: 0, speak: 3 })).toBeUndefined();
    expect(englishDailyCard({ words: 5, speak: 3 })).toMatchObject({ href: "/english/daily", title: "오늘의 영어 5분", summary: "배운 단어 5개 복습 · 문장 3개 따라 말하기" });
  });
});
