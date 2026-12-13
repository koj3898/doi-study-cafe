import type { ConceptNode } from "@/lib/content/types";

/** T60 올림피아드 정답 검증용 도구 (분수·완전 탐색) */
export type Fr = { n: number; d: number };
const g = (a: number, b: number): number => (b === 0 ? Math.abs(a) : g(b, a % b));
export function fr(n: number, d = 1): Fr {
  if (d < 0) [n, d] = [-n, -d];
  const k = g(n, d) || 1;
  return { n: n / k, d: d / k };
}
export const Fr = {
  add: (x: Fr, y: Fr) => fr(x.n * y.d + y.n * x.d, x.d * y.d),
  sub: (x: Fr, y: Fr) => fr(x.n * y.d - y.n * x.d, x.d * y.d),
  mul: (x: Fr, y: Fr) => fr(x.n * y.n, x.d * y.d),
  div: (x: Fr, y: Fr) => fr(x.n * y.d, x.d * y.n),
  pow: (x: Fr, k: number) => Array.from({ length: k }).reduce<Fr>((s) => fr(s.n * x.n, s.d * x.d), fr(1)),
  lt: (x: Fr, y: Fr) => x.n * y.d < y.n * x.d,
  eq: (x: Fr, y: Fr) => x.n === y.n && x.d === y.d,
};

export const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

export function permutations<T>(xs: T[], k = xs.length): T[][] {
  if (k === 0) return [[]];
  return xs.flatMap((x, i) => permutations([...xs.slice(0, i), ...xs.slice(i + 1)], k - 1).map((rest) => [x, ...rest]));
}
export function combinations<T>(xs: T[], k: number): T[][] {
  if (k === 0) return [[]];
  return xs.flatMap((x, i) => combinations(xs.slice(i + 1), k - 1).map((rest) => [x, ...rest]));
}
export function product<T>(xs: T[], k: number): T[][] {
  return k === 0 ? [[]] : product(xs, k - 1).flatMap((rest) => xs.map((x) => [...rest, x]));
}
export const divisorCount = (n: number) => range(1, n).filter((k) => n % k === 0).length;
export const gcd = (a: number, b: number): number => g(a, b);

/** 4층 문제의 정답 값: number → 수, fraction → Fr, number-set → 정렬한 배열, choice → 정답 번호 배열 */
export function answerOf(node: ConceptNode, id: string): unknown {
  const p = node.gifted?.tiers.find((t) => t.tier === 4)?.problems.find((x) => x.id === id);
  if (!p) throw new Error(`${node.id} 4층 ${id} 없음`);
  const ans = p.answer;
  switch (ans.kind) {
    case "number":
      return ans.value;
    case "fraction":
      return fr(ans.value[0], ans.value[1]);
    case "number-set":
      return [...ans.values].sort((x, y) => x - y);
    case "choice":
      return ans.correct;
    default:
      throw new Error(`${id}: 4층에서 쓰지 않는 정답 형식 ${ans.kind}`);
  }
}
