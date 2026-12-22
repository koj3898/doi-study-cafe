import { describe, expect, it } from "vitest";
import { loadAllNodes } from "@/lib/content/loader";
import type { ConceptNode } from "@/lib/content/types";
import { childAuthEmail, childAuthPassword, isAllowedParentEmail, isValidPin, nicknameError, normalizeNickname } from "@/lib/auth/accounts";
import { newProgress } from "@/lib/engine/mastery";
import { buildCards, buildChoices, cardHref, chooseNode, englishDiaryCard, englishStemCard, moveCard } from "@/lib/home/cards";
import { fixtureHomeData } from "@/lib/home/fixtures";
import { vocative } from "@/lib/home/greeting";
import { localDay, streakDays } from "@/lib/home/streak";

const node = (id: string, title = id) => ({ id, title, summary: `${title} 요약`, prerequisites: [] }) as unknown as ConceptNode;
const NOW = new Date("2027-03-10T09:00:00+09:00");

describe("계정 규칙", () => {
  it("PIN은 숫자 4자리", () => {
    expect(["1234", "0000"].every(isValidPin)).toBe(true);
    expect(["123", "12345", "12a4", ""].some(isValidPin)).toBe(false);
  });
  it("별명은 앞뒤 공백을 지우고 1~20자", () => {
    expect(normalizeNickname("  도  이 ")).toBe("도 이");
    expect(nicknameError("   ")).toMatch(/적어/);
    expect(nicknameError("가".repeat(21))).toMatch(/20자/);
    expect(nicknameError("도이")).toBeNull();
  });
  it("아이 인증 정보는 내부 이메일과 6자 이상 비밀번호로 바뀐다", () => {
    expect(childAuthEmail("abc")).toBe("child-abc@kids.doi-study-cafe.local");
    expect(childAuthPassword("1234").length).toBeGreaterThanOrEqual(6);
    expect(() => childAuthPassword("12")).toThrow();
  });
  it("보호자 가입은 허용 목록의 이메일만", () => {
    expect(isAllowedParentEmail(" Mom@Example.com ", "dad@example.com, mom@example.com")).toBe(true);
    expect(isAllowedParentEmail("x@example.com", "mom@example.com")).toBe(false);
    expect(isAllowedParentEmail("x@example.com", undefined)).toBe(false);
  });
});

describe("연속 학습일 (한국 시간 기준)", () => {
  const kst = (s: string) => new Date(`${s}+09:00`).toISOString();
  it("오늘까지 이어진 날 수", () => {
    expect(streakDays([kst("2027-03-10T08:00:00"), kst("2027-03-09T20:00:00"), kst("2027-03-08T07:00:00")], NOW)).toBe(3);
  });
  it("오늘 아직 안 했으면 어제까지를 센다", () => {
    expect(streakDays([kst("2027-03-09T20:00:00"), kst("2027-03-08T07:00:00")], NOW)).toBe(2);
  });
  it("하루 빠지면 끊긴다", () => {
    expect(streakDays([kst("2027-03-10T08:00:00"), kst("2027-03-08T07:00:00")], NOW)).toBe(1);
    expect(streakDays([], NOW)).toBe(0);
  });
  it("자정 직후는 한국 날짜로 센다", () => {
    expect(localDay(new Date("2027-03-09T15:30:00Z"), "Asia/Seoul")).toBe("2027-03-10");
  });
});

describe("홈 카드", () => {
  const nodes = [node("a", "약분"), node("b", "통분"), node("c", "크기 비교")];
  it("새 개념 · 복습 · 도전 순서, 빈 칸과 없는 노드는 숨김", () => {
    expect(buildCards({ newConcept: "c", challenge: "a" }, nodes).map((c) => [c.kind, c.nodeId])).toEqual([
      ["new", "c"],
      ["challenge", "a"],
    ]);
    expect(buildCards({ review: "zz" }, nodes)).toEqual([]);
  });
  it("한 줄 영어 일기 카드는 비저장 원칙과 전용 경로를 알린다 (T247)", () => {
    expect(englishDiaryCard.href).toBe("/english/diary");
    expect(englishDiaryCard.summary).toContain("저장하지 않아요");
  });
  it("수학·과학 영어 카드는 점수 없는 미니 수업으로 연결한다 (T248)", () => {
    expect(englishStemCard.href).toBe("/english/stem");
    expect(englishStemCard.summary).toContain("이미 아는 개념");
  });
  it("도전 카드는 익힌 개념의 심화 단계로 바로 간다 (T254)", () => {
    const [fresh, challenge] = buildCards({ newConcept: "c", challenge: "a" }, nodes);
    expect(challenge && cardHref(challenge)).toBe("/learn/a?stage=deepen");
    expect(fresh && cardHref(fresh)).toBe("/learn/c");
  });
  it("다른 개념 목록은 잠긴 노드를 빼고 학습 순서대로", () => {
    const progress = [{ ...newProgress("c", true) }, { ...newProgress("b", false) }, { ...newProgress("a", true), status: "mastered" as const }];
    expect(buildChoices(progress, nodes, ["a", "b", "c"]).map((c) => [c.nodeId, c.status])).toEqual([
      ["a", "mastered"],
      ["c", "learning"],
    ]);
  });
  it("끌어서 순서 바꾸기", () => {
    expect(moveCard(["x", "y", "z"], 2, 0)).toEqual(["z", "x", "y"]);
    expect(moveCard(["x", "y", "z"], 0, 9)).toEqual(["y", "z", "x"]);
    const same = ["x"];
    expect(moveCard(same, 0, 0)).toBe(same);
    expect(moveCard(same, 5, 0)).toBe(same);
  });
  it("다른 개념을 고르면 첫 카드로, 같은 노드 카드는 빠진다", () => {
    const cards = buildCards({ newConcept: "a", review: "b" }, nodes);
    const next = chooseNode(cards, { nodeId: "b", title: "통분", summary: "", status: "mastered", started: true });
    expect(next.map((c) => [c.kind, c.nodeId])).toEqual([
      ["review", "b"],
      ["new", "a"],
    ]);
    expect(chooseNode([], { nodeId: "c", title: "크기 비교", summary: "", status: "learning", started: false })[0]?.kind).toBe("new");
  });
  it("호격 조사: 받침 있으면 아, 없으면 야", () => {
    expect(vocative("도윤")).toBe("도윤아");
    expect(vocative("도이")).toBe("도이야");
    expect(vocative("Sam")).toBe("Sam야");
  });
});

describe("점검용 진도 상태 3가지", () => {
  const real = loadAllNodes();
  it("처음 시작: 새 개념 카드 1장, 연속 0일", () => {
    const d = fixtureHomeData("new", real, NOW);
    expect(d.cards.map((c) => c.kind)).toEqual(["new"]);
    expect(d.streak).toBe(0);
  });
  it("학습 중: 이어 하기 카드(T10), 연속 3일", () => {
    const d = fixtureHomeData("learning", real, NOW);
    expect(d.cards.map((c) => c.kind)).toEqual(["resume"]);
    expect(d.cards[0].stage).toBe("reallife");
    expect(d.streak).toBe(3);
  });
  it("복습 있음: 복습 카드가 나오고 목록에 익힘 노드", () => {
    const d = fixtureHomeData("review", real, NOW);
    expect(d.cards.map((c) => c.kind)).toContain("review");
    expect(d.choices.some((c) => c.status === "mastered")).toBe(true);
  });
});
