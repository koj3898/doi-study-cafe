import { removeFriend, setChallenge } from "@/app/actions/friends";
import { withWa } from "@/lib/together/invite";
import { InviteForm, RedeemForm } from "./ParentFriendForms";

export type KidFriends = {
  id: string;
  nickname: string;
  challengeEnabled: boolean;
  friends: { id: string; nickname: string }[];
  openInvites: { code: string; expiresAt: string }[];
};

const btn = "min-h-12 rounded-full border-2 border-line px-5 text-lg";

const fmt = (iso: string) =>
  new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(iso));

/** 보호자 화면: 친구와 주간 도전 (T12 §1·§3) */
export function ParentFriends({ kids }: { kids: KidFriends[] }) {
  if (kids.length === 0) return null;
  return (
    <section aria-label="친구와 주간 도전" className="flex flex-col gap-5">
      <h2 className="text-2xl font-bold">친구와 주간 도전</h2>
      <p className="text-lg text-ink-soft">
        친구는 보호자끼리 맺습니다. 코드를 만들어 친구 보호자에게 직접 전해 주세요(48시간, 한 번만). 친구에게는 별명과 이번 주 노력(공부한 날, 마친 개념, 다시
        도전, 트랙 도전)만 보이고 레벨·포인트·정답률은 보이지 않습니다.
      </p>
      {kids.map((k) => (
        <div key={k.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-xl font-bold">{k.nickname}</h3>
            <span className="text-lg text-ink-soft">주간 도전 {k.challengeEnabled ? "켜짐" : "꺼짐"}</span>
            <form action={setChallenge} className="ml-auto">
              <input type="hidden" name="childId" value={k.id} />
              <input type="hidden" name="on" value={k.challengeEnabled ? "false" : "true"} />
              <button type="submit" className={btn}>
                {k.challengeEnabled ? "주간 도전 끄기" : "주간 도전 켜기"}
              </button>
            </form>
          </div>
          {k.friends.length === 0 ? (
            <p className="text-lg text-ink-soft">아직 친구가 없습니다.</p>
          ) : (
            <ul aria-label={`${k.nickname}의 친구`} className="flex flex-col gap-2">
              {k.friends.map((f) => (
                <li key={f.id} className="flex items-center gap-3 text-xl">
                  🤝 {f.nickname}
                  <form action={removeFriend} className="ml-auto">
                    <input type="hidden" name="childId" value={k.id} />
                    <input type="hidden" name="friendId" value={f.id} />
                    <button type="submit" className={btn} aria-label={`${withWa(f.nickname)} 친구 끊기`}>
                      친구 끊기
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
          {k.openInvites.length > 0 && (
            <p className="text-lg text-ink-soft">
              아직 안 쓴 코드: {k.openInvites.map((i) => `${i.code} (${fmt(i.expiresAt)}까지)`).join(", ")}
            </p>
          )}
          <InviteForm childId={k.id} nickname={k.nickname} />
        </div>
      ))}
      <RedeemForm kids={kids.map((k) => ({ id: k.id, nickname: k.nickname }))} />
    </section>
  );
}
