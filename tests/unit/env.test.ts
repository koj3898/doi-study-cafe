import { afterEach, describe, expect, it, vi } from "vitest";
import { isSupabaseConfigured, normalizeSupabaseUrl, readSupabaseEnv, supabaseEnv } from "@/lib/db/env";

describe("normalizeSupabaseUrl", () => {
  it.each([
    ["https://abc.supabase.co", "https://abc.supabase.co"],
    ["abc.supabase.co", "https://abc.supabase.co"],
    ["  https://abc.supabase.co/  ", "https://abc.supabase.co"],
    ['"https://abc.supabase.co"', "https://abc.supabase.co"],
    ["https://abc.supabase.co/rest/v1/", "https://abc.supabase.co"],
    ["http://localhost.test:54321", "http://localhost.test:54321"],
  ])("%s → %s", (raw, expected) => {
    expect(normalizeSupabaseUrl(raw)).toBe(expected);
  });

  it.each([undefined, "", "   ", "sb_publishable_xyz", "https://", "not a url"])("잘못된 값 %s → null", (raw) => {
    expect(normalizeSupabaseUrl(raw)).toBeNull();
  });
});

describe("readSupabaseEnv", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("주소와 키를 정리해 돌려준다", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "abc.supabase.co/");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", " 'sb_publishable_k' ");
    expect(readSupabaseEnv()).toEqual({ url: "https://abc.supabase.co", anonKey: "sb_publishable_k" });
    expect(isSupabaseConfigured()).toBe(true);
    expect(supabaseEnv().url).toBe("https://abc.supabase.co");
  });

  it("주소가 잘못되면 미설정으로 본다", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "sb_publishable_k");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "sb_publishable_k");
    expect(readSupabaseEnv()).toBeNull();
    expect(isSupabaseConfigured()).toBe(false);
    expect(() => supabaseEnv()).toThrow(/형식/);
  });

  it("키가 비어 있으면 미설정", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://abc.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "  ");
    expect(readSupabaseEnv()).toBeNull();
  });
});
