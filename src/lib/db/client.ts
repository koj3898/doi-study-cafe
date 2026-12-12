import { createBrowserClient } from "@supabase/ssr";
import { supabaseEnv } from "./env";

/** 브라우저(화면)에서 쓰는 Supabase 클라이언트. anon 키만 사용한다. */
export function createClient() {
  const { url, anonKey } = supabaseEnv();
  return createBrowserClient(url, anonKey);
}
