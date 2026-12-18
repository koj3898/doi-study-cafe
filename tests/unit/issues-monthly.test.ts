import { describe, expect, it } from "vitest";
import type { ConceptNode } from "@/lib/content/types";
import { newProgress } from "@/lib/engine/mastery";
import { issueCard } from "@/lib/home/cards";
import { currentMonthKst, isPublished, isStale, issueBundles, issueMonth, monthLabel } from "@/lib/issues/monthly";

const node = (id: string, grade: ConceptNode["grade"]): ConceptNode =>
  ({ id, version: "0.1", subject: "korean", grade, domain: "reading", kind: "theme", title: id, summary: "요약", prerequisites: [], estimatedMinutes: 30, stages: {} }) as unknown as ConceptNode;

describe("이달의 생각거리 (T198)", () => {
  it("id 끝에서 발행 달을 읽고 이름표를 만든다", () => {
    expect(issueMonth("k.e5.issue.2027-01")).toBe("2027-01");
    expect(issueMonth("k.e5.lib.oz")).toBeUndefined();
    expect(monthLabel("2027-01")).toBe("2027년 1월");
  });

  it("발행 달에서 12개월이 넘으면 '상황이 달라졌을 수 있어요' 대상", () => {
    expect(isStale("2027-01", new Date(2028, 0, 15))).toBe(false);
    expect(isStale("2027-01", new Date(2028, 1, 1))).toBe(true);
  });

  it("최신 달부터 묶고, 묶음 안은 초등 → 중등, 상태와 이어 하기 주소", () => {
    const nodes = [node("k.m1.issue.2027-01", "m1"), node("k.e5.issue.2027-01", "e5"), node("k.m1.issue.2027-02", "m1"), node("k.e5.issue.2027-02", "e5")];
    const p = { ...newProgress("k.e5.issue.2027-01", true), currentStage: "apply" as const, lastStudiedAt: "2027-01-05T00:00:00Z" };
    const bundles = issueBundles(nodes, new Date(2028, 5, 1), [p]);
    expect(bundles.map((b) => [b.month, b.stale])).toEqual([
      ["2027-02", true],
      ["2027-01", true],
    ]);
    expect(bundles[1].issues.map((i) => [i.level, i.state, i.href])).toEqual([
      ["elementary", "reading", "/learn/k.e5.issue.2027-01?stage=apply"],
      ["middle", "new", "/learn/k.m1.issue.2027-01"],
    ]);
  });

  it("미리 만든 묶음은 그달 1일(한국 시간)부터 보이고, 이미 올라간 2027년 1·2월호는 늘 보인다", () => {
    expect(currentMonthKst(new Date("2027-02-28T14:59:00Z"))).toBe("2027-02");
    expect(currentMonthKst(new Date("2027-02-28T15:00:00Z"))).toBe("2027-03");
    const dec = new Date("2026-12-18T12:00:00Z");
    expect(isPublished("2027-01", dec)).toBe(true);
    expect(isPublished("2027-02", dec)).toBe(true);
    expect(isPublished("2027-03", dec)).toBe(false);
    const nodes = ["2027-01", "2027-02", "2027-03", "2027-12"].flatMap((m) => [node(`k.e5.issue.${m}`, "e5"), node(`k.m1.issue.${m}`, "m1")]);
    expect(issueBundles(nodes, dec).map((b) => b.month)).toEqual(["2027-02", "2027-01"]);
    expect(issueBundles(nodes, new Date("2027-02-28T15:00:00Z")).map((b) => b.month)).toEqual(["2027-03", "2027-02", "2027-01"]);
    expect(issueBundles(nodes, new Date("2027-12-01T00:00:00Z"))[0].month).toBe("2027-12");
  });

  it("홈 국어 탭 카드는 최신 묶음이 있을 때만", () => {
    expect(issueCard(undefined)).toBeUndefined();
    expect(issueCard("2027년 1월")).toMatchObject({ href: "/issues", title: "이달의 생각거리 (2027년 1월)" });
  });
});
