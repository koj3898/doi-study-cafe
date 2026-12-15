import type { Env } from "./tex-eval";
import { coefs } from "./poly-coef";

/** "좌변 = 우변" 을 (좌변) − (우변) 의 x 에 대한 계수로 [상수항, x, x², …] (T105~) */
export function eqCoefs(eqTex: string, env: Env = {}, v = "x") {
  const [l, r] = eqTex.split(" = ");
  return coefs(`(${l}) - (${r ?? "0"})`, 6, env, v).map((f) => f[0] / f[1]);
}

const at = (c: number[], x: number) => c.reduce((s, k, i) => s + k * x ** i, 0);

/** 정수 해를 모두 대입해 찾는다 */
export function intRoots(
  eqTex: string,
  env: Env = {},
  lo = -200,
  hi = 200,
  v = "x",
) {
  const c = eqCoefs(eqTex, env, v);
  const out: number[] = [];
  for (let x = lo; x <= hi; x++) if (Math.abs(at(c, x)) < 1e-9) out.push(x);
  return out;
}

function bisect(f: (x: number) => number, lo: number, hi: number) {
  for (let k = 0; k < 200; k++) {
    const m = (lo + hi) / 2;
    if (f(lo) * f(m) <= 0) hi = m;
    else lo = m;
  }
  return (lo + hi) / 2;
}

/**
 * 실수 해를 이분법으로 찾는다(서로 다른 해, 작은 순). 근의 공식은 쓰지 않는다.
 * 이차 이하는 꼭짓점 양쪽에서 부호가 바뀌는지 보고, 더 높은 차수는 촘촘히 훑는다.
 */
export function realRoots(eqTex: string, env: Env = {}, v = "x"): number[] {
  const c = eqCoefs(eqTex, env, v);
  const f = (x: number) => at(c, x);
  const B = 1e5;
  let xs: number[] = [];
  if (c.length === 2) xs = [bisect(f, -B, B)];
  else if (c.length === 3) {
    const x0 = -c[1] / (2 * c[2]);
    const y0 = f(x0);
    if (Math.abs(y0) < 1e-12) xs = [x0];
    else if (Math.sign(y0) !== Math.sign(c[2]))
      xs = [bisect(f, x0 - B, x0), bisect(f, x0, x0 + B)];
  } else {
    const step = 0.01;
    for (let x = -100; x < 100; x += step) {
      if (Math.abs(f(x)) < 1e-12) xs.push(x);
      else if (f(x) * f(x + step) < 0) xs.push(bisect(f, x, x + step));
    }
  }
  xs.sort((p, q) => p - q);
  const out: number[] = [];
  for (const x of xs)
    if (!out.length || Math.abs(x - out[out.length - 1]) > 1e-6) out.push(x);
  return out.map((x) => Math.round(x * 1e9) / 1e9);
}

/**
 * 매개변수(a, k 등)에 대해 일차인 방정식의 계수를 빠르게 구한다.
 * 0 과 단위 벡터에서 계수를 구해 일차 결합하고, 한 점에서 직접 계산과 맞는지 확인한다.
 */
export function affineCoefs(eqTex: string, names: string[]) {
  const zero = Object.fromEntries(names.map((n) => [n, 0]));
  const base = eqCoefs(eqTex, zero);
  const dirs = names.map((n) =>
    eqCoefs(eqTex, { ...zero, [n]: 1 }).map((c, i) => c - (base[i] ?? 0)),
  );
  const len = Math.max(base.length, ...dirs.map((d) => d.length));
  const f = (vals: number[]) =>
    Array.from({ length: len }, (_, i) =>
      vals.reduce((s, v, k) => s + v * (dirs[k][i] ?? 0), base[i] ?? 0),
    );
  const probe = names.map((_, k) => 3 + 2 * k);
  const direct = eqCoefs(
    eqTex,
    Object.fromEntries(names.map((n, k) => [n, probe[k]])),
  );
  const fast = f(probe);
  if (!direct.every((c, i) => Math.abs(c - fast[i]) < 1e-9))
    throw new Error(`매개변수에 대해 일차가 아님: ${eqTex}`);
  return f;
}

/** 계수로 정수 해 찾기 */
export function intRootsOf(c: number[], lo = -200, hi = 200) {
  const out: number[] = [];
  for (let x = lo; x <= hi; x++) if (Math.abs(at(c, x)) < 1e-9) out.push(x);
  return out;
}

/** 계수로 실수 해의 개수(이차 이하) */
export function rootCount(c: number[]) {
  while (c.length > 1 && c[c.length - 1] === 0) c = c.slice(0, -1);
  if (c.length === 2) return 1;
  if (c.length !== 3) throw new Error("이차 이하만");
  const x0 = -c[1] / (2 * c[2]);
  const y0 = at(c, x0);
  if (Math.abs(y0) < 1e-12) return 1;
  return Math.sign(y0) !== Math.sign(c[2]) ? 2 : 0;
}
