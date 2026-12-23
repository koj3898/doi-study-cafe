// 임시 측정용 (T274). PR 전에 지운다.
import { createClient } from "@supabase/supabase-js";
import { connection } from "next/server";
import { loadAllNodes, loadExtraNodes } from "@/lib/content/loader";
import { readSupabaseEnv } from "@/lib/db/env";

const ms = (t: number) => Math.round(performance.now() - t);

export async function GET(req: Request) {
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
  // Supabase 서버까지 한 번 왕복하는 시간 (키 없이 health 주소, 첫 번째는 연결 맺기 포함)
  const host = new URL(req.url).searchParams.get("host") ?? "";
  if (/^[a-z0-9]+\.supabase\.co$/.test(host)) {
    const rtt: number[] = [];
    for (let i = 0; i < 6; i++) {
      const t = performance.now();
      await fetch(`https://${host}/auth/v1/health`, { cache: "no-store" }).then((r) => r.arrayBuffer());
      rtt.push(ms(t));
    }
    out.supabaseHostRttMs = rtt;
  }
  return Response.json(out, { headers: { "cache-control": "no-store" } });
}
