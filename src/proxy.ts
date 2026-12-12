import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { readSupabaseEnv } from "@/lib/db/env";

/**
 * Supabase 로그인 세션 쿠키를 요청마다 갱신한다.
 * 연결값이 없거나 갱신이 실패해도 화면은 계속 열리게 한다(원인은 서버 로그에 남긴다).
 */
export async function proxy(request: NextRequest) {
  const env = readSupabaseEnv();
  if (!env) {
    if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
      console.error("[proxy] NEXT_PUBLIC_SUPABASE_URL 형식이 잘못되었거나 ANON_KEY 가 비어 있습니다.");
    }
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });
  try {
    const supabase = createServerClient(env.url, env.anonKey, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (toSet) => {
          toSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });
    await supabase.auth.getUser();
  } catch (error) {
    console.error("[proxy] Supabase 세션 갱신 실패", error);
    return NextResponse.next({ request });
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|svg|ico)$).*)"],
};
