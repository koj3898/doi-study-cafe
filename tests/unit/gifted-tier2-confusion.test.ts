import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import { giftedStage, type NodeKind, type Problem, type Subject } from "@/lib/content/types";
import { deepenOffer, stageLabel } from "@/lib/content/stage-labels";
import { grade, type Response } from "@/lib/engine/grade";
import { newProgress, type NodeProgress } from "@/lib/engine/mastery";
import { TIER_LABEL, nextTierAccess, tierData, tierPassed } from "@/lib/learn/gifted";
import { createSupabaseProgressStore } from "@/lib/progress/supabase-store";
import { FakeSupabase } from "./fake-supabase";

/**
 * T253: 국어 '대화에서 생략된 내용 짐작하기'에서 아이가 도전 문제를 풀었다고 했는데 영재 문제가 잠겨 있던 일.
 * 운영 기록(2026-12-17): 생각 넓히기(1층) 통과 뒤 2층 기록은 없고, 심화(deepen) d1·d2 를 두 번 더 풀었다.
 * 심화 제안 화면이 "🚀 도전 문제에 도전해 볼래?"라서 2층 "🚀 도전 문제"와 이름·아이콘이 같았다.
 */
const node = loadNode("k.e5.guess.omitted");
const NOW = new Date("2026-12-17T21:00:00+09:00");

/** 문제의 정답을 응답으로 만든다 (choice·order·text 만) */
function correctResponse(p: Problem): Response {
  const a = p.answer;
  if (a.kind === "choice") return { kind: "choice", selected: a.correct };
  if (a.kind === "order") return { kind: "order", sequence: a.correct };
  if (a.kind === "text") return { kind: "text", value: a.accept[0]! };
  throw new Error(`이 테스트가 다루지 않는 답 형식: ${a.kind}`);
}

describe("국어 2층 도전 문제는 채점·기록이 정상이다 (기록 누락 가설 배제)", () => {
  const data = tierData(node, 2)!;
  it("2층 세 문제 모두 정답이면 correct 로 채점되고 층을 통과한다", () => {
    const solved = data.problems.filter((p) => grade(p, correctResponse(p)).status === "correct").map((p) => p.id);
    expect(solved).toEqual(data.problems.map((p) => p.id));
    expect(tierPassed(data, solved)).toBe(true);
  });
  it("2층 기록은 attempts 에 stage=gifted2 로 남고, 통과하면 gifted_tier 가 2가 된다", async () => {
    const fake = new FakeSupabase();
    const store = createSupabaseProgressStore({ client: fake as unknown as SupabaseClient, childId: "c", now: () => NOW });
    for (const p of data.problems) {
      await store.recordAttempt({ nodeId: node.id, stage: giftedStage(2), problemId: p.id, response: correctResponse(p), result: "correct", hintLevel: 0, durationMs: 1, createdAt: NOW.toISOString() });
    }
    expect(fake.tables.attempts?.map((a) => a.stage)).toEqual(["gifted2", "gifted2", "gifted2"]);
    await store.completeGiftedTier({ nodeId: node.id, tier: 2, passed: true });
    expect(fake.tables.node_progress?.[0]?.gifted_tier).toBe(2);
  });
});

describe("심화 제안 화면은 영재 2층 '도전 문제'와 헷갈리지 않는다", () => {
  const kinds: [Subject | undefined, NodeKind | undefined][] = [
    [undefined, undefined],
    ["math", undefined],
    ["science", undefined],
    ["korean", undefined],
    ["korean", "theme"],
    ["english", undefined],
    ["english", "theme"],
  ];
  it.each(kinds)("%s/%s: 제목에 '도전 문제'가 없고, 아이콘이 2층 아이콘과 다르다", (subject, kind) => {
    const offer = deepenOffer(subject, kind);
    expect(offer.title).not.toContain("도전 문제");
    expect(offer.title).toContain(stageLabel("deepen", subject, kind).label);
    expect(offer.icon).toBe(stageLabel("deepen", subject, kind).icon);
    expect(offer.icon).not.toBe(TIER_LABEL[2].icon);
  });
  it("국어 개념 노드는 단계 이름 '더 생각해 보기'로 부른다", () => {
    expect(deepenOffer("korean").title).toBe("더 생각해 보기 문제도 풀어 볼래?");
  });
});

describe("층을 통과한 뒤 다음 층이 정말 열리는지 (마침 화면 안내)", () => {
  // 오늘 이 노드 진도: 숙달도 100, 배우는 중, 응용 연속 통과 1회, 1층 통과
  const today: NodeProgress = { ...newProgress(node.id, true), mastery: 100, status: "learning", currentStage: "creative", consecutivePasses: 1, deepenDone: true, giftedTier: 1 };

  it("1층 통과 뒤 2층은 열린다", () => {
    expect(nextTierAccess(node, 1, { ...today, giftedTier: 0 })).toEqual({ tier: 2, access: { open: true } });
  });
  it("2층을 통과해도 아직 익히지 않은 개념이면 3층은 잠겨 있고, 그 까닭을 알려 준다", () => {
    expect(nextTierAccess(node, 2, today)).toEqual({ tier: 3, access: { open: false, reason: "이 개념을 익히면 열려요." } });
  });
  it("익힌 개념이면 2층 통과 뒤 3층이 열린다", () => {
    expect(nextTierAccess(node, 2, { ...today, status: "mastered" })).toEqual({ tier: 3, access: { open: true } });
  });
  it("진도를 모르는 미리보기에서도 통과한 층 다음을 계산한다", () => {
    expect(nextTierAccess(node, 1, undefined)).toEqual({ tier: 2, access: { open: true } });
  });
  it("마지막 층 다음은 없다", () => {
    expect(nextTierAccess(node, 3, { ...today, status: "mastered", giftedTier: 3 })).toBeNull();
  });
});
