import type { Fraction } from "@/lib/content/types";

/**
 * 단원 평가 정답 검증용 정확한 유리수 계산(중학교 식 문제, T86~).
 * 수, 소수, \frac{식}{식}, + − × ÷, 거듭제곱(지수에 식·문자도), ( ) [ ] \{ \}, |절댓값|, 한 글자 문자(변수), 생략된 곱셈을 읽는다.
 */

const gcd = (a: number, b: number): number =>
  b === 0 ? Math.abs(a) : gcd(b, a % b);
export const R = (n: number, d = 1): Fraction => {
  if (d === 0) throw new Error("0으로 나눔");
  const g = gcd(n, d) * (d < 0 ? -1 : 1);
  return [n / g || 0, d / g];
};
export const add = (a: Fraction, b: Fraction) =>
  R(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
export const sub = (a: Fraction, b: Fraction) =>
  R(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
export const mul = (a: Fraction, b: Fraction) => R(a[0] * b[0], a[1] * b[1]);
export const div = (a: Fraction, b: Fraction) => R(a[0] * b[1], a[1] * b[0]);
export const neg = (a: Fraction): Fraction => R(-a[0], a[1]);
export const W = (n: number) => R(n);
export const eq = (a: Fraction, b: Fraction) => a[0] === b[0] && a[1] === b[1];
export const cmp = (a: Fraction, b: Fraction) => a[0] * b[1] - b[0] * a[1];
export const dec = (s: string): Fraction => {
  const minus = s.startsWith("-") || s.startsWith("−");
  const [i, f = ""] = s.replace(/^[-−]/, "").split(".");
  const v = R(Number(i + f), 10 ** f.length);
  return minus ? neg(v) : v;
};

export type Env = Record<string, Fraction | number>;
type Tok = Fraction | string;

function braced(s: string, i: number): [string, number] {
  let depth = 0;
  for (let k = i; k < s.length; k++) {
    if (s[k] === "{") depth++;
    else if (s[k] === "}" && --depth === 0) return [s.slice(i + 1, k), k + 1];
  }
  throw new Error(`중괄호 짝 없음: ${s}`);
}

const SIMPLE: [string, string][] = [
  ["\\times", "*"],
  ["\\div", "/"],
  ["\\{", "("],
  ["\\}", ")"],
  ["(", "("],
  ["[", "("],
  [")", ")"],
  ["]", ")"],
  ["+", "+"],
  ["-", "-"],
  ["|", "|"],
];

function tokens(src: string, env: Env): Tok[] {
  const s = src
    .replace(/\$/g, "")
    .replace(/\\left|\\right/g, "")
    .replace(/−/g, "-");
  const out: Tok[] = [];
  for (let i = 0; i < s.length; ) {
    const rest = s.slice(i);
    const num = rest.match(/^\d+(\.\d+)?/);
    const pow = rest.match(/^\^(?:\{(\d+)\}|(\d))/);
    if (/^\s/.test(rest)) i++;
    else if (rest.startsWith("\\frac")) {
      const [a, k] = braced(s, i + 5);
      const [b, k2] = braced(s, k);
      out.push(div(evalTex(a, env), evalTex(b, env)));
      i = k2;
    } else if (num) {
      out.push(dec(num[0]));
      i += num[0].length;
    } else if (pow) {
      out.push(`^${pow[1] ?? pow[2]}`);
      i += pow[0].length;
    } else if (rest.startsWith("^{") || /^\^[a-z]/.test(rest)) {
      // 지수에 식이나 문자가 온 경우(T95~): 값을 구해 0 이상의 정수 지수로 쓴다
      const [inner, k] = rest[1] === "{" ? braced(s, i + 1) : [rest[1], i + 2];
      const e = evalTex(inner, env);
      if (e[1] !== 1 || e[0] < 0)
        throw new Error(`지수가 0 이상의 정수가 아님: ${src}`);
      out.push(`^${e[0]}`);
      i = k;
    } else if (SIMPLE.some(([k]) => rest.startsWith(k))) {
      const [k, tok] = SIMPLE.find(([key]) => rest.startsWith(key))!;
      out.push(tok);
      i += k.length;
    } else if (/[a-z]/.test(rest[0])) {
      const v = env[rest[0]];
      if (v === undefined) throw new Error(`값 없는 문자 ${rest[0]}: ${src}`);
      out.push(typeof v === "number" ? W(v) : v);
      i++;
    } else throw new Error(`식 해석 실패: ${src} @ ${rest}`);
  }
  return out;
}

export function evalTex(src: string, env: Env = {}): Fraction {
  const t = tokens(src, env);
  let p = 0;
  const startsAtom = (x: Tok | undefined) => Array.isArray(x) || x === "(";
  const expr = (): Fraction => {
    let v = term();
    while (t[p] === "+" || t[p] === "-")
      v = t[p++] === "+" ? add(v, term()) : sub(v, term());
    return v;
  };
  // 생략된 곱셈으로 붙은 단항식(4x^4y^2)은 × ÷ 보다 먼저 한 덩어리로 묶는다(교과서 관례).
  const term = (): Fraction => {
    let v = implicit();
    while (t[p] === "*" || t[p] === "/")
      v = t[p++] === "*" ? mul(v, implicit()) : div(v, implicit());
    return v;
  };
  const implicit = (): Fraction => {
    let v = unary();
    while (startsAtom(t[p])) v = mul(v, power());
    return v;
  };
  const unary = (): Fraction => {
    if (t[p] === "+" || t[p] === "-") {
      const minus = t[p++] === "-";
      const v = unary();
      return minus ? neg(v) : v;
    }
    return power();
  };
  const power = (): Fraction => {
    const base = atom();
    const x = t[p];
    if (typeof x !== "string" || !x.startsWith("^")) return base;
    p++;
    let v = W(1);
    for (let k = 0; k < Number(x.slice(1)); k++) v = mul(v, base);
    return v;
  };
  const atom = (): Fraction => {
    const x = t[p++];
    if (Array.isArray(x)) return x;
    if (x === "(" || x === "|") {
      const v = expr();
      if (t[p++] !== (x === "(" ? ")" : "|"))
        throw new Error(`괄호 짝 없음: ${src}`);
      return x === "|" ? R(Math.abs(v[0]), v[1]) : v;
    }
    throw new Error(`식 해석 실패: ${src}`);
  };
  const v = expr();
  if (p !== t.length) throw new Error(`식 끝까지 못 읽음: ${src}`);
  return v;
}

/** x 에 대한 일차식이면 [x 의 계수, 상수항], 아니면 null */
export function linear(src: string, v = "x"): [Fraction, Fraction] | null {
  try {
    const [e0, e1, e2] = [0, 1, 2].map((x) => evalTex(src, { [v]: x }));
    if (!eq(add(sub(e2, mul(W(2), e1)), e0), W(0))) return null;
    return [sub(e1, e0), e0];
  } catch {
    return null;
  }
}

/** 문장 속 $...$ 식들 */
export const maths = (s: string) =>
  [...s.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
/** $...$ 밖의 부호 있는 수(−, +, 소수 포함) */
export const nums = (s: string) =>
  [...s.replace(/\$[^$]*\$/g, " ").matchAll(/[−+-]?\d+(?:\.\d+)?/g)].map((m) =>
    dec(m[0].replace("+", "")),
  );

/** 일차방정식 "좌변 = 우변" 을 문자 v 에 대해 푼다(다른 문자는 env). 일차가 아니면 오류 */
export function solveLinear(
  equation: string,
  v = "x",
  env: Env = {},
): Fraction {
  const [left, right] = equation.split(" = ");
  const f = (t: number) =>
    sub(evalTex(left, { ...env, [v]: t }), evalTex(right, { ...env, [v]: t }));
  const [f0, f1, f2] = [f(0), f(1), f(2)];
  if (!eq(add(sub(f2, mul(W(2), f1)), f0), W(0)) || eq(f1, f0))
    throw new Error(`일차방정식 아님: ${equation}`);
  return div(neg(f0), sub(f1, f0));
}
