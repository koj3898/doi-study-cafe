// 임시 측정용 (T274). PR 전에 지운다.
import { createClient } from "@supabase/supabase-js";
import { connection } from "next/server";
import { loadAllNodes, loadExtraNodes } from "@/lib/content/loader";
import { readSupabaseEnv } from "@/lib/db/env";

const ms = (t: number) => Math.round(performance.now() - t);

export async function GET() {
  await connection();
  const out: Record<string, unknown> = { region: process.env.VERCEL_REGION ?? "local" };
  const content: number[] = [];
  for (let i = 0; i < 3; i++) {
    const t = performance.now();
    loadAllNodes();
    loadExtraNodes();
    content.push(ms(t));
  }
  out.contentLoadMs = content;
  const env = readSupabaseEnv();
  if (env) {
    const db = createClient(env.url, env.anonKey, { auth: { persistSession: false } });
    const rtt: number[] = [];
    for (let i = 0; i < 6; i++) {
      const t = performance.now();
      await db.from("profiles").select("id").limit(1);
      rtt.push(ms(t));
    }
    out.supabaseQueryMs = rtt;
  }
  return Response.json(out, { headers: { "cache-control": "no-store" } });
}
