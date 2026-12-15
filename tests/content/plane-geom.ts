/** 단원 평가 도형 문제 검증용 좌표 계산(실수). T100~ */
import { expect } from "vitest";

export type V = [number, number];
export const rad = (d: number) => (d * Math.PI) / 180;
export const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
export const mul = (a: V, k: number): V => [a[0] * k, a[1] * k];
export const dist = (a: V, b: V) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const dir = (deg: number): V => [Math.cos(rad(deg)), Math.sin(rad(deg))];
/** ∠PQR (도) */
export function angle(P: V, Q: V, R: V) {
  const u = sub(P, Q);
  const v = sub(R, Q);
  const c = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v));
  return (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;
}
/** 두 직선 P + s·d, Q + t·e 의 교점 */
export function cross(P: V, d: V, Q: V, e: V): V {
  const det = d[0] * -e[1] - d[1] * -e[0];
  const r = sub(Q, P);
  const s = (r[0] * -e[1] - r[1] * -e[0]) / det;
  return add(P, mul(d, s));
}
export function area(pts: V[]) {
  let s = 0;
  pts.forEach((a, k) => {
    const b = pts[(k + 1) % pts.length];
    s += a[0] * b[1] - b[0] * a[1];
  });
  return Math.abs(s) / 2;
}
/** 각 B, C 가 주어진 삼각형 (B 원점, C (1, 0)) */
export function triByAngles(b: number, c: number): [V, V, V] {
  const B: V = [0, 0];
  const C: V = [1, 0];
  return [cross(B, dir(b), C, dir(180 - c)), B, C];
}
/** 세 변 BC = a, CA = b, AB = c 인 삼각형 */
export function triBySides(a: number, b: number, c: number): [V, V, V] {
  const x = (c * c - b * b + a * a) / (2 * a);
  return [
    [x, Math.sqrt(c * c - x * x)],
    [0, 0],
    [a, 0],
  ];
}
export function incenter([A, B, C]: [V, V, V]): V {
  const [a, b, c] = [dist(B, C), dist(C, A), dist(A, B)];
  return mul(add(add(mul(A, a), mul(B, b)), mul(C, c)), 1 / (a + b + c));
}
export function circumcenter([A, B, C]: [V, V, V]): V {
  const mAB = mul(add(A, B), 0.5);
  const mBC = mul(add(B, C), 0.5);
  const perp = (v: V): V => [-v[1], v[0]];
  return cross(mAB, perp(sub(B, A)), mBC, perp(sub(C, B)));
}
/** 실수 결과가 자연수인지 확인하고 돌려준다 */
export const whole = (x: number, id: string) => {
  const r = Math.round(x);
  expect(Math.abs(x - r), `${id}: ${x}`).toBeLessThan(1e-6);
  return r;
};
export const dot = (u: V, v: V) => u[0] * v[0] + u[1] * v[1];
/** 증가하는 함수 f 가 0 이 되는 x (lo < x < hi) */
export function bisect(f: (x: number) => number, lo: number, hi: number) {
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) < 0) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
