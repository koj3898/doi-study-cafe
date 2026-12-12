/**
 * 계정 규칙 (T07)
 * - 아이: 보호자가 만든 별명 + 4자리 PIN. Supabase 인증에는 내부용 이메일·비밀번호로 바꿔 저장한다.
 * - 보호자: 이메일 + 비밀번호. 가입은 PARENT_EMAILS 에 적힌 이메일만 허용한다.
 */
export const NICKNAME_MAX = 20;

export function normalizeNickname(raw: string): string {
  return raw.normalize("NFC").trim().replace(/\s+/g, " ");
}

export function nicknameError(raw: string): string | null {
  const n = normalizeNickname(raw);
  if (n.length === 0) return "별명을 적어 주세요.";
  if (n.length > NICKNAME_MAX) return `별명은 ${NICKNAME_MAX}자까지 쓸 수 있어요.`;
  return null;
}

export function isValidPin(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}

/** 아이 계정의 내부 이메일. 실제로 메일을 보내지 않는다. */
export function childAuthEmail(childId: string): string {
  return `child-${childId}@kids.doi-study-cafe.local`;
}

/** Supabase 비밀번호 최소 길이(6자)를 맞추기 위한 변환 */
export function childAuthPassword(pin: string): string {
  if (!isValidPin(pin)) throw new Error("PIN은 숫자 4자리여야 합니다.");
  return `doi-pin-${pin}`;
}

/** PARENT_EMAILS="a@x.com, b@y.com" 에 있는 이메일만 보호자로 가입할 수 있다 */
export function isAllowedParentEmail(email: string, allowList: string | undefined): boolean {
  const list = (allowList ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.trim().toLowerCase());
}
