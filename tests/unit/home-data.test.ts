import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import type { ConceptNode } from "@/lib/content/types";
import { FakeSupabase } from "./fake-supabase";

vi.mock("server-only", () => ({}));
const { guestHomeData, loadHomeData } = await import("@/lib/home/data");

const node = (id: string, prerequisites: string[] = []) => ({ id, title: id, summary: "", prerequisites }) as unknown as ConceptNode;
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

  it("DB 오류는 알린다", async () => {
    const fake = new FakeSupabase();
    fake.failOn = "select:attempts";
    await expect(loadHomeData(fake as unknown as SupabaseClient, { id: "k", nickname: "도이" }, [node("a")], NOW)).rejects.toThrow("fail");
  });
});
