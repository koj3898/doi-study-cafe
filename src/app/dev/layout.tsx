import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { getCurrentProfile } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/db/env";

/**
 * /dev/* 점검 화면은 보호자 계정만 연다.
 * Supabase 연결 전(로컬 개발·CI)에는 누구나 볼 수 있다.
 */
export default function DevLayout({ children }: LayoutProps<"/dev">) {
  return (
    <Suspense fallback={<main className="flex flex-1 items-center justify-center text-2xl">불러오는 중…</main>}>
      <ParentOnly>{children}</ParentOnly>
    </Suspense>
  );
}

async function ParentOnly({ children }: { children: ReactNode }) {
  if (isSupabaseConfigured()) {
    const me = await getCurrentProfile();
    if (me?.profile.role !== "parent") notFound();
  }
  return <>{children}</>;
}
