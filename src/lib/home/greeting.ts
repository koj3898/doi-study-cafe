/** 별명 뒤 호격 조사: 받침이 있으면 "아", 없으면 "야" (한글이 아니면 "야") */
export function vocative(nickname: string): string {
  const last = nickname.trim().at(-1) ?? "";
  const code = last.charCodeAt(0) - 0xac00;
  if (code < 0 || code > 11171) return `${nickname}야`;
  return code % 28 === 0 ? `${nickname}야` : `${nickname}아`;
}
