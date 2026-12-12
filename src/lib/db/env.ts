/**
 * Supabase 주소를 정리한다. 배포 화면에 붙여 넣다 생기는 흔한 실수
 * (앞뒤 공백·따옴표, https:// 빠짐, 끝의 / 나 /rest/v1)를 바로잡는다.
 * 그래도 주소 모양이 아니면 null.
 */
export function normalizeSupabaseUrl(raw: string | undefined): string | null {
  if (!raw) return null;
  let value = raw.trim().replace(/^["']|["']$/g, "").trim();
  if (!value) return null;
  if (!/^https?:\/\//i.test(value)) value = `https://${value}`;
  try {
    const url = new URL(value);
    if (!url.hostname.includes(".")) return null;
    return url.origin;
  } catch {
    return null;
  }
}

function cleanKey(raw: string | undefined): string | null {
  const value = raw?.trim().replace(/^["']|["']$/g, "").trim();
  return value ? value : null;
}

/** 정리된 연결값. 하나라도 없거나 잘못되면 null. */
export function readSupabaseEnv(): { url: string; anonKey: string } | null {
  const url = normalizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = cleanKey(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  return url && anonKey ? { url, anonKey } : null;
}

export function supabaseEnv() {
  const env = readSupabaseEnv();
  if (!env) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY 가 없거나 주소 형식이 잘못되었습니다 (.env.local 또는 Vercel 환경 변수 확인).",
    );
  }
  return env;
}

/** Supabase 연결값이 있는지. 없으면 로그인 없이 미리보기로 동작한다. */
export function isSupabaseConfigured(): boolean {
  return readSupabaseEnv() !== null;
}
