import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import type { ConceptNode } from "@/lib/content/types";
import { FakeSupabase } from "./fake-supabase";

vi.mock("server-only", () => ({}));
const { guestHomeData, loadHomeData } = await import("@/lib/home/data");

const node = (id: string, prerequisites: string[] = [], grade = "e5") =>
  ({ id, title: id, summary: "", prerequisites, subject: "math", grade }) as unknown as ConceptNode;
const NOW = new Date("2027-03-10T09:00:00+09:00");

describe("홈 데이터", () => {
  it("연결 전 미리보기는 첫 노드만 추천", () => {
    expect(guestHomeData([node("b", ["a"]), node("a")], NOW).cards.map((c) => c.nodeId)).toEqual(["a"]);
  });

  it("로그인한 아이: 추천·목록·연속일", async () => {
    const fake = new FakeSupabase();
    fake.insertRow("attempts", { child_id: "k", created_at: "2027-03-10T08:00:00+09:00" });
    fake.insertRow("attempts", { child_id: "k", created_at: "2027-03-09T08:00:00+09:00" });
    fake.insertRow("attempts", { child_id: "other", created_at: "2027-03-08T08:00:00+09:00" });
    const data = await loadHomeData(fake as unknown as SupabaseClient, { id: "k", nickname: "도이" }, [node("a"), node("b", ["a"])], NOW);
    expect(data).toMatchObject({ nickname: "도이", streak: 2 });
    expect(data.cards.map((c) => c.nodeId)).toEqual(["a"]);
    expect(data.choices.map((c) => c.nodeId)).toEqual(["a"]);
  });

  it("T112: 고른 학교급의 개념으로만 추천하고, 탭에 학교급을 표시한다", () => {
    const nodes = [node("e", [], "e6"), node("m", [], "m1")];
    const elem = guestHomeData(nodes, NOW);
    expect(elem.cards.map((c) => c.nodeId)).toEqual(["e"]);
    expect(elem.scope?.current).toEqual({ subject: "math", school: "elementary" });
    expect(elem.scope?.schools.map((t) => [t.id, t.enabled])).toEqual([
      ["elementary", true],
      ["middle", true],
      ["high", false],
    ]);
    const mid = guestHomeData(nodes, NOW, [{ subject: "math", school: "middle" }]);
    expect(mid.cards.map((c) => c.nodeId)).toEqual(["m"]);
    expect(mid.choices.map((c) => c.nodeId)).toEqual(["m"]);
    expect(mid.scopeLocked).toBe(false);
    // T337: 잠금은 학교급 안에서만 푼다. 초등 선수를 아직 못 익혀도 중등 첫 개념은 열린다
    const open = guestHomeData([node("e", [], "e6"), node("m", ["e"], "m1"), node("m2", ["m"], "m1")], NOW, [{ subject: "math", school: "middle" }]);
    expect(open).toMatchObject({ scopeLocked: false });
    expect(open.cards.map((c) => c.nodeId)).toEqual(["m"]);
    expect(open.choices.map((c) => c.nodeId)).toEqual(["m"]);
    // 콘텐츠 없는 학교급을 고르면 지금 배우는 곳(초등)으로
    expect(guestHomeData(nodes, NOW, [{ subject: "math", school: "high" }]).scope?.current.school).toBe("elementary");
  });

  it("T112: 고른 적이 없으면 지금 배우는 곳으로 연다 (초등을 다 익혔으면 중등)", async () => {
    const fake = new FakeSupabase();
    fake.insertRow("node_progress", { child_id: "k", node_id: "e", status: "mastered", mastery: 90, current_stage: "deepen", consecutive_passes: 2, last_studied_at: "2027-03-01T00:00:00Z", next_review_at: "2027-04-01T00:00:00Z", review_step: 0, deepen_done: true, gifted_tier: 0, mastered_at: "2027-03-01T00:00:00Z" });
    const nodes = [node("e", [], "e6"), node("m", ["e"], "m1")];
    const data = await loadHomeData(fake as unknown as SupabaseClient, { id: "k", nickname: "도이" }, nodes, NOW);
    expect(data.scope?.current.school).toBe("middle");
    expect(data.cards.map((c) => c.nodeId)).toEqual(["m"]);
  });

  it("DB 오류는 알린다", async () => {
    const fake = new FakeSupabase();
    fake.failOn = "select:attempts";
    await expect(loadHomeData(fake as unknown as SupabaseClient, { id: "k", nickname: "도이" }, [node("a")], NOW)).rejects.toThrow("fail");
  });
});
