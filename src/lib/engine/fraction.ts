import type { Fraction } from "@/lib/content/types";

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x;
}

/** 분자는 0 이상 정수, 분모는 1 이상 정수 */
export function isValidFraction(value: unknown): value is Fraction {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    Number.isInteger(value[0]) &&
    Number.isInteger(value[1]) &&
    value[0] >= 0 &&
    value[1] >= 1
  );
}

/** 부호 있는 분수: 분자는 정수(음수 가능), 분모는 1 이상 정수 (T41) */
export function isSignedFraction(value: unknown): value is Fraction {
  return Array.isArray(value) && value.length === 2 && Number.isInteger(value[0]) && Number.isInteger(value[1]) && value[1] >= 1;
}

export function isEquivalent(a: Fraction, b: Fraction): boolean {
  return a[0] * b[1] === b[0] * a[1];
}

export function isSame(a: Fraction, b: Fraction): boolean {
  return a[0] === b[0] && a[1] === b[1];
}

export function isSimplest(f: Fraction): boolean {
  return gcd(f[0], f[1]) === 1;
}
