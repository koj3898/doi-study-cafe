import { ParentFriends } from "@/components/together/ParentFriends";

/** 보호자 친구 관리 화면 점검용 (예시 데이터) */
export default function DevParentFriendsPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 p-8">
      <h1 className="text-3xl font-bold">보호자</h1>
      <ParentFriends
        kids={[
          {
            id: "c-doi",
            nickname: "도이",
            challengeEnabled: true,
            friends: [
              { id: "c-moon", nickname: "달" },
              { id: "c-star", nickname: "별" },
            ],
            openInvites: [{ code: "K7MP2QXA", expiresAt: "2027-03-12T09:00:00+09:00" }],
          },
        ]}
      />
    </main>
  );
}
