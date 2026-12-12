import { randomInt } from "node:crypto";

/** 헷갈리는 글자(0·O·1·I·L)를 뺀 31자 */
export const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/** 8자리 친구 초대 코드 (암호학적 난수) */
export function newInviteCode(rand: (max: number) => number = randomInt): string {
  let s = "";
  for (let i = 0; i < 8; i += 1) s += CODE_ALPHABET[rand(CODE_ALPHABET.length)];
  return s;
}

/** 사람이 입력한 코드 정리: 공백·하이픈 제거, 대문자 */
export function normalizeCode(input: string): string {
  return input.replace(/[\s-]/g, "").toUpperCase();
}

/** 받침에 맞춰 "와/과" 붙이기 (별 → 별과, 도이 → 도이와) */
export function withWa(word: string): string {
  const c = word.charCodeAt(word.length - 1);
  const batchim = c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 !== 0;
  return `${word}${batchim ? "과" : "와"}`;
}

export type RedeemStatus = "ok" | "invalid" | "used" | "expired" | "own" | "already" | "full" | "not_guardian";

/** redeem_friend_invite 결과를 보호자에게 보여 줄 문장으로 */
export function redeemMessage(status: RedeemStatus | string, friendNickname?: string | null): { error?: string; message?: string } {
  switch (status) {
    case "ok":
      return { message: `${withWa(friendNickname ?? "친구")} 친구가 되었어요. 이제 주간 도전을 함께 볼 수 있어요.` };
    case "used":
      return { error: "이미 사용된 코드예요. 친구 보호자에게 새 코드를 받아 주세요." };
    case "expired":
      return { error: "48시간이 지나 쓸 수 없는 코드예요. 새 코드를 받아 주세요." };
    case "own":
      return { error: "내가 만든 코드는 입력할 수 없어요. 친구 보호자에게 전해 주세요." };
    case "already":
      return { error: "이미 친구예요." };
    case "full":
      return { error: "친구는 아이 한 명당 10명까지예요." };
    case "not_guardian":
      return { error: "내 아이 계정을 골라 주세요." };
    default:
      return { error: "코드를 찾지 못했어요. 8자리를 다시 확인해 주세요." };
  }
}
