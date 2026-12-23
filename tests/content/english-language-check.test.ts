import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { stageOf, type StageName } from "@/lib/content/types";

/** T273 영어 기본 어휘([별표 3])·권장 언어 형식([별표 4]) 대조 기록이 콘텐츠와 맞는지 확인한다. */
const meta = (name: string) => JSON.parse(readFileSync(path.join(process.cwd(), "content/meta", name), "utf8"));
const vocab = meta("english-basic-vocab.json") as { words: Record<string, "e" | "m" | "h"> };
const check = meta("english-language-check.json") as {
  recommendedShare: number;
  vocabulary: Record<string, Record<string, { distinctWords: number; inListDistinct: number; inListRunning: number }>>;
  targetWordsOutsideList: Record<string, string[]>;
  advancedForms: { node: string; form: string; recommendedStart: string }[];
};

type Block = { type: string; md?: string; glossary?: { word: string }[] };
const introText = (id: string) =>
  (["concept", "principle"] as StageName[])
    .flatMap((s) => stageOf(loadNode(id), s).intro as Block[])
    .map((b) => b.md ?? "")
    .join("\n");
const glossary = (id: string) =>
  (stageOf(loadNode(id), "concept").intro as Block[]).flatMap((b) => b.glossary ?? []).map((g) => g.word.toLowerCase());

describe("T273 영어 기본 어휘·언어 형식 대조", () => {
  it("기본 어휘 목록은 세 단계(초·중·그 밖)를 모두 담는다", () => {
    const count = { e: 0, m: 0, h: 0 };
    for (const level of Object.values(vocab.words)) count[level] += 1;
    expect(count.e).toBeGreaterThanOrEqual(800);
    expect(count.m).toBeGreaterThanOrEqual(1200);
    expect(count.h).toBeGreaterThanOrEqual(1000);
    expect(vocab.words["apple"]).toBe("e");
  });

  it("쓰인 횟수 기준으로는 모든 묶음이 권장 비율 이상이다", () => {
    for (const [school, groups] of Object.entries(check.vocabulary))
      for (const [group, v] of Object.entries(groups)) expect(v.inListRunning, `${school} ${group}`).toBeGreaterThanOrEqual(check.recommendedShare);
  });

  it("목록 밖 학습 낱말은 그 노드의 낱말 풀이에 있고 기본 어휘 목록에는 없다", () => {
    for (const [id, words] of Object.entries(check.targetWordsOutsideList)) {
      const g = glossary(id);
      for (const w of words) {
        expect(g, `${id} ${w}`).toContain(w);
        expect(vocab.words[w], `${id} ${w}`).toBeUndefined();
      }
    }
  });

  it("고등학교 시작 권장 문법을 가르치는 노드에는 심화 표시가 있다", () => {
    expect(check.advancedForms).toHaveLength(4);
    for (const f of check.advancedForms) {
      expect(f.recommendedStart).toBe("high");
      expect(introText(f.node), f.node).toContain("🌟 **심화**");
    }
  });
});
