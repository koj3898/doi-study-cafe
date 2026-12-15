/** T110~ 상관관계 테스트 도우미: 지문의 순서쌍을 읽어 산점도의 점으로 다룬다 */
export type Pt = [number, number];
/** 지문의 (3, 7), (−5, 18) 같은 순서쌍을 모두 읽는다 */
export const pairs = (s: string): Pt[] =>
  [
    ...s
      .replaceAll("−", "-")
      .matchAll(/\((-?\d+(?:\.\d+)?), (-?\d+(?:\.\d+)?)\)/g),
  ].map((m) => [Number(m[1]), Number(m[2])]);
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
/** (x − x의 평균)(y − y의 평균) 들 */
export const devProducts = (ps: Pt[]) => {
  const mx = avg(ps.map((p) => p[0]));
  const my = avg(ps.map((p) => p[1]));
  return ps.map(([x, y]) => (x - mx) * (y - my));
};
/** 피어슨 상관계수 (교과 밖이지만 판정 기준으로만 쓴다) */
export const pearson = (ps: Pt[]) => {
  const mx = avg(ps.map((p) => p[0]));
  const my = avg(ps.map((p) => p[1]));
  const sxy = ps.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0);
  const sxx = ps.reduce((s, [x]) => s + (x - mx) ** 2, 0);
  const syy = ps.reduce((s, [, y]) => s + (y - my) ** 2, 0);
  return sxy / Math.sqrt(sxx * syy);
};
/** 0 양의 상관관계, 1 음의 상관관계, 2 상관관계가 없다 (애매하면 실패) */
export const relation = (ps: Pt[]) => {
  const r = pearson(ps);
  if (r > 0.7) return 0;
  if (r < -0.7) return 1;
  if (Math.abs(r) < 0.3) return 2;
  throw new Error(`상관관계가 애매함: r = ${r}`);
};
/** 모든 점이 한 직선 위에 있으면 [기울기, y절편] */
export const line = (ps: Pt[]): [number, number] | null => {
  const [[x0, y0], [x1, y1]] = ps;
  const a = (y1 - y0) / (x1 - x0);
  const b = y0 - a * x0;
  return ps.every(([x, y]) => Math.abs(a * x + b - y) < 1e-9) ? [a, b] : null;
};
/** 하나를 빼면 나머지가 한 직선 위에 놓이는 점 (하나뿐이어야 한다) */
export const outlier = (ps: Pt[]) => {
  const hits = ps.filter((_, i) => line(ps.filter((__, k) => k !== i)));
  if (hits.length !== 1) throw new Error(`벗어난 점이 ${hits.length}개`);
  return hits[0];
};
