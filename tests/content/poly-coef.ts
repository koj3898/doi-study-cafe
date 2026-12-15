import type { Fraction } from "@/lib/content/types";
import { R, W, add, div, evalTex, mul, sub, type Env } from "./tex-eval";

/**
 * x 에 대한 다항식(TeX)의 계수를 정확히 구한다(T104~).
 * x = 0, 1, …, deg 에서 값을 계산해 뉴턴 차분으로 계수를 되살린다. 나머지 문자는 env.
 * 반환: [상수항, x 의 계수, x² 의 계수, …]
 */
export function coefs(tex: string, deg = 6, env: Env = {}, v = "x"): Fraction[] {
  const ys = Array.from({ length: deg + 1 }, (_, k) =>
    evalTex(tex, { ...env, [v]: k }),
  );
  // 뉴턴 전진 차분 → 하강 계승 기저 → 거듭제곱 기저
  const diffs: Fraction[] = [];
  let row = ys;
  for (let k = 0; k <= deg; k++) {
    diffs.push(row[0]);
    row = row.slice(1).map((y, i) => sub(y, row[i]));
  }
  let result: Fraction[] = Array(deg + 1).fill(W(0));
  let basis: Fraction[] = [W(1)]; // x(x−1)⋯(x−k+1)
  let fact = W(1);
  diffs.forEach((d, k) => {
    if (k > 0) {
      fact = mul(fact, W(k));
      const next: Fraction[] = Array(basis.length + 1).fill(W(0));
      basis.forEach((c, i) => {
        next[i + 1] = add(next[i + 1], c);
        next[i] = sub(next[i], mul(c, W(k - 1)));
      });
      basis = next;
    }
    const scale = div(d, fact);
    basis.forEach((c, i) => (result[i] = add(result[i], mul(scale, c))));
  });
  // 차수보다 높은 항이 없는지 한 점 더 확인
  const check = evalTex(tex, { ...env, [v]: deg + 3 });
  let val = W(0);
  result.forEach((c, i) => (val = add(val, mul(c, R((deg + 3) ** i)))));
  if (check[0] !== val[0] || check[1] !== val[1])
    throw new Error(`차수 ${deg} 를 넘는 식: ${tex}`);
  while (result.length > 1 && result[result.length - 1][0] === 0)
    result = result.slice(0, -1);
  return result;
}

/** 계수를 정수로 */
export const coefInt = (tex: string, k: number, env: Env = {}, v = "x") => {
  const c = coefs(tex, 6, env, v)[k] ?? W(0);
  if (c[1] !== 1) throw new Error(`정수 아님: ${tex}`);
  return c[0];
};
