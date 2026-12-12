import "server-only";
import { createClient } from "@/lib/db/server";

export type Profile = { id: string; nickname: string; role: "child" | "parent" };

/** 로그인한 사용자의 프로필. 로그인 안 했거나 프로필이 없으면 null */
export async function getCurrentProfile(): Promise<{ profile: Profile; client: Awaited<ReturnType<typeof createClient>> } | null> {
  const client = await createClient();
  const { data: auth } = await client.auth.getUser();
  if (!auth.user) return null;
  const { data } = await client.from("profiles").select("id, nickname, role").eq("id", auth.user.id).maybeSingle();
  return data ? { profile: data as Profile, client } : null;
}
