import { describe, expect, it, vi } from "vitest";
import { loadAllNodes, loadExtraNodes } from "@/lib/content/loader";
import type { ConceptNode } from "@/lib/content/types";
import { mileageBadges, nextMileage, readingMileage, stageWordMap, storyIdsOf } from "@/lib/english/mileage";
import { loadStoryBook } from "@/lib/english/story-content";
import { storyWords } from "@/lib/english/story";
import { englishMileageCard } from "@/lib/home/cards";
import { loadBadges } from "@/lib/rewards/badges";

vi.mock("server-only", () => ({}));

const passage = (paragraphs: string[]) => ({ intro: [{ type: "passage" as const, paragraphs }], problems: [], pass: { minCorrect: 1, of: 1 } });
const node = {
  id: "en.e5.test.x",
  subject: "english",
  stages: { concept: passage(["I like cats.", "고양이를 좋아해요."]), principle: passage(["안녕"]), reallife: passage(["Tom has a dog. It is big."]) },
} as unknown as ConceptNode;
const mathNode = { id: "m.e5.x", subject: "math", stages: { concept: passage(["one two three"]) } } as unknown as ConceptNode;

describe("읽은 단어 마일리지 (T250)", () => {
  it("영어 노드 단계마다 지문의 영어 낱말만 센다 (한글·수학 노드는 빼고)", () => {
    const map = stageWordMap([node, mathNode]);
    expect(map.get("en.e5.test.x:concept")).toBe(3);
    expect(map.get("en.e5.test.x:reallife")).toBe(7);
    expect(map.has("en.e5.test.x:principle")).toBe(false);
    expect(map.has("m.e5.x:concept")).toBe(false);
  });

  it("푼 단계와 들은 이야기를 한 번씩만 더한다", () => {
    const map = stageWordMap([node]);
    const book = loadStoryBook();
    const story = book.stories[0]!;
    const attempts = [
      { node_id: "en.e5.test.x", stage: "concept" },
      { node_id: "en.e5.test.x", stage: "concept" },
      { node_id: "en.e5.test.x", stage: "reallife" },
      { node_id: "en.e5.other", stage: "concept" },
    ];
    expect(readingMileage(map, attempts, [], book)).toBe(10);
    expect(readingMileage(map, attempts, [story.id, story.id, "en.story.none"], book)).toBe(10 + storyWords(story.text));
  });

  it("이야기 기록에서 이야기 id 를 꺼낸다", () => {
    expect(storyIdsOf([{ items: [{ story: "a" }] }, { items: [{ story: "a" }, { story: "b" }] }, { items: null }])).toEqual(["a", "b"]);
  });

  it("1,000·10,000·50,000단어에 배지, 다음 배지까지 남은 수", () => {
    expect(mileageBadges(999)).toEqual([]);
    expect(mileageBadges(1000)).toEqual(["words-1k"]);
    expect(mileageBadges(60_000)).toEqual(["words-1k", "words-10k", "words-50k"]);
    expect(nextMileage(250)).toEqual({ at: 1000, left: 750 });
    expect(nextMileage(50_000)).toBeNull();
    const ids = loadBadges().map((b) => b.id);
    for (const id of ["words-1k", "words-10k", "words-50k"]) expect(ids).toContain(id);
  });

  it("홈 카드는 내 기록과 다음 배지만 보여 준다", () => {
    expect(englishMileageCard(0)).toMatchObject({ href: "/rewards", title: "읽은 영어 0단어" });
    expect(englishMileageCard(1234)).toMatchObject({ title: "읽은 영어 1,234단어", summary: "다음 배지(10,000단어)까지 8,766단어" });
    expect(englishMileageCard(70_000).summary).toBe("단어 배지를 모두 모았어요!");
  });

  it("실제 콘텐츠: 영어 단원·서재·뉴스 지문 단계가 마일리지에 잡힌다", () => {
    const map = stageWordMap([...loadAllNodes(), ...loadExtraNodes()]);
    expect([...map.keys()].some((k) => k.startsWith("en.e5.lib."))).toBe(true);
    expect([...map.keys()].some((k) => k.includes(".news."))).toBe(true);
    expect([...map.values()].reduce((a, b) => a + b, 0)).toBeGreaterThan(10_000);
  });
});

describe("풀이 기록 읽기 (T250, Codex 지적)", () => {
  it("한 번에 읽는 줄 수를 넘어도 쪽마다 끝까지 읽는다", async () => {
    const { englishAttempts } = await import("@/lib/english/mileage-server");
    const { FakeSupabase } = await import("./fake-supabase");
    const fake = new FakeSupabase();
    for (let i = 0; i < 2300; i++) fake.insertRow("attempts", { child_id: "kid", node_id: `en.e5.n${i % 7}`, stage: "concept", created_at: new Date(1_800_000_000_000 + i * 1000).toISOString() });
    fake.insertRow("attempts", { child_id: "kid", node_id: "m.e5.x", stage: "concept", created_at: new Date(1_800_000_000_000).toISOString() });
    fake.insertRow("attempts", { child_id: "other", node_id: "en.e5.n1", stage: "concept", created_at: new Date(1_800_000_000_000).toISOString() });
    const rows = await englishAttempts(fake as unknown as import("@supabase/supabase-js").SupabaseClient, "kid");
    expect(rows).toHaveLength(2300);
  });
});
