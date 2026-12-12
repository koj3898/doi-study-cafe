import { Suspense } from "react";
import { signOut } from "@/app/actions/auth";
import { CreateChildForm, ParentAuthForms } from "@/components/home/ParentForms";
import { getCurrentProfile } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/db/env";

export const metadata = { title: "보호자 | DOI STUDY CAFE" };

export default function ParentPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 p-8">
      <h1 className="text-3xl font-bold">보호자</h1>
      <Suspense fallback={<p className="text-xl">불러오는 중…</p>}>
        <ParentContent />
      </Suspense>
    </main>
  );
}

async function ParentContent() {
  if (!isSupabaseConfigured()) {
    return <p className="text-xl">Supabase가 아직 연결되지 않았습니다. docs/supabase.md 를 따라 설정해 주세요.</p>;
  }
  const me = await getCurrentProfile();
  if (!me) return <ParentAuthForms />;
  if (me.profile.role !== "parent") {
    return (
      <form action={signOut}>
        <p className="text-xl">아이 계정으로 로그인되어 있어요.</p>
        <button type="submit" className="mt-4 min-h-12 rounded-full border-2 border-line px-6 text-xl">로그아웃</button>
      </form>
    );
  }
  const { data: kids } = await me.client.from("profiles").select("id, nickname").eq("guardian_id", me.profile.id).order("created_at");
  return (
    <div className="flex flex-col gap-8">
      <section>
        <h2 className="text-2xl font-bold">아이 계정</h2>
        {kids && kids.length > 0 ? (
          <ul className="mt-2 list-disc pl-6 text-xl">
            {(kids as { id: string; nickname: string }[]).map((k) => (
              <li key={k.id}>{k.nickname}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-lg text-ink-soft">아직 없습니다.</p>
        )}
      </section>
      <CreateChildForm />
      <form action={signOut}>
        <button type="submit" className="min-h-12 rounded-full border-2 border-line px-6 text-xl">로그아웃</button>
      </form>
    </div>
  );
}
