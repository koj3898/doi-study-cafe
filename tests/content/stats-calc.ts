/** T109~ 통계 테스트 도우미: 대푯값과 산포도를 정의대로 계산한다 */
export const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
export const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
};
/** 최빈값이 하나뿐이면 그 값, 아니면 null */
export const mode = (xs: number[]) => {
  const c = new Map<number, number>();
  for (const x of xs) c.set(x, (c.get(x) ?? 0) + 1);
  const top = Math.max(...c.values());
  const ms = [...c].filter(([, v]) => v === top).map(([k]) => k);
  return ms.length === 1 ? ms[0] : null;
};
/** 편차의 제곱의 평균 */
export const variance = (xs: number[]) => {
  const m = mean(xs);
  return xs.reduce((s, x) => s + (x - m) ** 2, 0) / xs.length;
};
export const sd = (xs: number[]) => Math.sqrt(variance(xs));
export const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
/** 지문의 "자료 3, 9, 1" 처럼 쉼표로 이어진 수를 읽는다 (n 번째 묶음) */
export const data = (s: string, k = 0) => {
  const all = [
    ...s
      .replaceAll("−", "-")
      .matchAll(/(-?\d+(?:\.\d+)?(?:, -?\d+(?:\.\d+)?)+)/g),
  ];
  return all[k][1].split(", ").map(Number);
};
/** x 가 a√b 일 때 b 가 가장 작은 (a, b) */
export function surd(x: number): [number, number] {
  for (let b = 1; b <= 1000; b++)
    for (let a = 1; a <= 300; a++)
      if (Math.abs(a * Math.sqrt(b) - x) < 1e-9) return [a, b];
  throw new Error(`a√b 꼴 아님: ${x}`);
}
