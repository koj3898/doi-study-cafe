/**
 * 상자그림의 다섯 수 (T268, [9수04-08]).
 * 자료를 작은 것부터 늘어놓고 중앙값(제2사분위수)으로 아래쪽·위쪽 절반을 나눈다.
 * 자료의 개수가 홀수이면 가운데 값은 어느 절반에도 넣지 않는다. 아래쪽 절반의 중앙값이 제1사분위수, 위쪽 절반의 중앙값이 제3사분위수.
 */
export type FiveNumber = { min: number; q1: number; median: number; q3: number; max: number };

export function medianOf(sorted: readonly number[]): number {
  const n = sorted.length;
  if (n === 0) return NaN;
  const mid = Math.floor(n / 2);
  return n % 2 === 1 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

export function fiveNumber(values: readonly number[]): FiveNumber {
  const s = [...values].sort((a, b) => a - b);
  const n = s.length;
  if (n === 0) return { min: NaN, q1: NaN, median: NaN, q3: NaN, max: NaN };
  const half = Math.floor(n / 2);
  const lower = s.slice(0, half);
  const upper = s.slice(n % 2 === 1 ? half + 1 : half);
  return { min: s[0]!, q1: n === 1 ? s[0]! : medianOf(lower), median: medianOf(s), q3: n === 1 ? s[0]! : medianOf(upper), max: s[n - 1]! };
}

/** 사분위수 범위 (제3사분위수 − 제1사분위수) */
export const iqr = (values: readonly number[]) => {
  const f = fiveNumber(values);
  return f.q3 - f.q1;
};

/** "3, 5, 8" 처럼 쉼표·띄어쓰기로 적은 수를 읽는다. 수가 아닌 것은 뺀다 */
export function parseValues(text: string): number[] {
  return text
    .split(/[\s,，]+/)
    .filter((t) => t !== "")
    .map((t) => Number(t))
    .filter((v) => Number.isFinite(v));
}
