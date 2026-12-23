import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { signOut } from "@/app/actions/auth";
import { decideRequest, setRewardActive } from "@/app/actions/rewards";
import { CreateRewardForm } from "@/components/rewards/ParentRewardForms";
import { ParentFriends } from "@/components/together/ParentFriends";
import { loadParentFriends } from "@/lib/together/server";
import { loadRewardStatus } from "@/lib/rewards/server";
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
  // 로그인 쿠키로 아이·보호자 정보를 읽으므로 요청 시점에 그린다. 이것이 없으면 미리 그리기(prefetch) 중에
  // Supabase 가 Date.now() 를 불러 "unstable value" 오류가 난다 (T275)
  await connection();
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
  const { data: kidsData } = await me.client.from("profiles").select("id, nickname").eq("guardian_id", me.profile.id).order("created_at");
  const kids = (kidsData ?? []) as { id: string; nickname: string }[];
  const [statuses, rewardsRes, requestsRes, friends] = await Promise.all([
    Promise.all(kids.map((k) => loadRewardStatus(me.client, k.id))),
    me.client.from("rewards").select("id, title, emoji, cost, active").eq("guardian_id", me.profile.id).order("cost"),
    me.client.from("reward_requests").select("id, child_id, cost, created_at, rewards(title, emoji)").eq("status", "pending").order("created_at"),
    loadParentFriends(me.client, me.profile.id, kids),
  ]);
  const rewards = (rewardsRes.data ?? []) as { id: string; title: string; emoji: string; cost: number; active: boolean }[];
  const pending = (requestsRes.data ?? []) as unknown as { id: string; child_id: string; cost: number; rewards: { title: string; emoji: string } | null }[];
  const nick = new Map(kids.map((k) => [k.id, k.nickname]));
  const btn = "min-h-12 rounded-full border-2 border-line px-5 text-lg";

  return (
    <div className="flex flex-col gap-10">
      <section>
        <h2 className="text-2xl font-bold">아이 계정</h2>
        {kids.length > 0 ? (
          <ul className="mt-2 flex flex-col gap-2 text-xl">
            {kids.map((k, i) => (
              <li key={k.id} className="flex flex-wrap items-center gap-3">
                {k.nickname} · 레벨 {statuses[i]?.level.level} {statuses[i]?.level.name} · 쓸 수 있는 포인트 {statuses[i]?.available}점
                <Link href={`/progress?child=${k.id}`} className="flex min-h-12 items-center rounded-full border-2 border-line bg-white px-4 text-lg font-semibold">
                  🗺️ 진도 보기
                </Link>
                <Link href={`/parent/report?child=${k.id}`} className="flex min-h-12 items-center rounded-full border-2 border-line bg-white px-4 text-lg font-semibold">
                  📊 주간 리포트
                </Link>
                <Link href={`/parent/writing?child=${k.id}`} className="flex min-h-12 items-center rounded-full border-2 border-line bg-white px-4 text-lg font-semibold">
                  ✍️ 글 모아 보기
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-lg text-ink-soft">아직 없습니다.</p>
        )}
      </section>
      <CreateChildForm />

      <ParentFriends kids={friends} />

      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-bold">보상 신청</h2>
        {pending.length === 0 ? (
          <p className="text-lg text-ink-soft">기다리는 신청이 없습니다.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {pending.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 text-xl">
                <span aria-hidden="true">{r.rewards?.emoji}</span>
                {nick.get(r.child_id)} · {r.rewards?.title} · {r.cost}점
                <form action={decideRequest} className="ml-auto flex gap-2">
                  <input type="hidden" name="requestId" value={r.id} />
                  <button type="submit" name="decision" value="approve" className="min-h-12 rounded-full bg-success px-5 text-lg font-bold text-white">
                    승인
                  </button>
                  <button type="submit" name="decision" value="decline" className={btn}>
                    다음에
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-bold">보상 목록</h2>
        <p className="text-lg text-ink-soft">아이가 포인트로 신청할 수 있는 보상입니다. 숨긴 보상은 아이에게 보이지 않습니다.</p>
        <ul className="flex flex-col gap-2">
          {rewards.map((r) => (
            <li key={r.id} className={`flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 text-xl ${r.active ? "" : "opacity-50"}`}>
              <span aria-hidden="true">{r.emoji}</span>
              {r.title} · {r.cost}점
              <form action={setRewardActive} className="ml-auto">
                <input type="hidden" name="rewardId" value={r.id} />
                <input type="hidden" name="active" value={r.active ? "false" : "true"} />
                <button type="submit" className={btn}>
                  {r.active ? "숨기기" : "다시 보이기"}
                </button>
              </form>
            </li>
          ))}
        </ul>
        <CreateRewardForm />
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-bold">이 기기 설정</h2>
        <Link href="/settings/voice" className="flex min-h-12 w-fit items-center rounded-full border-2 border-line bg-white px-4 text-lg font-semibold">
          🔊 듣기 목소리 고르기
        </Link>
      </section>
      <form action={signOut}>
        <button type="submit" className="min-h-12 rounded-full border-2 border-line px-6 text-xl">로그아웃</button>
      </form>
    </div>
  );
}
