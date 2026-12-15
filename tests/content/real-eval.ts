/**
 * 단원 평가·개념 노드 정답 검증용 실수 계산기(중3~, 근호가 있는 식).
 * 수, 소수, \sqrt{식}, \frac{식}{식}, + − × ÷, 거듭제곱(^2, ^{식}), ( ),
 * 한 글자 문자(env), 생략된 곱셈을 읽는다. 결과는 실수라 비교할 때 오차를 둔다.
 */
export type REnv = Record<string, number>;

function braced(s: string, i: number): [string, number] {
  let depth = 0;
  for (let k = i; k < s.length; k++) {
    if (s[k] === "{") depth++;
    else if (s[k] === "}" && --depth === 0) return [s.slice(i + 1, k), k + 1];
  }
  throw new Error(`중괄호 짝 없음: ${s}`);
}

type Tok = number | string;

function tokens(src: string, env: REnv): Tok[] {
  const s = src
    .replace(/\$/g, "")
    .replace(/\\left|\\right/g, "")
    .replace(/−/g, "-");
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === " ") i++;
    else if (s.startsWith("\\sqrt", i)) {
      const [inner, j] = braced(s, i + 5);
      out.push(Math.sqrt(realEval(inner, env)));
      i = j;
    } else if (s.startsWith("\\frac", i)) {
      const [a, j] = braced(s, i + 5);
      const [b, k] = braced(s, j);
      out.push(realEval(a, env) / realEval(b, env));
      i = k;
    } else if (s.startsWith("\\times", i)) {
      out.push("*");
      i += 6;
    } else if (s.startsWith("\\div", i)) {
      out.push("/");
      i += 4;
    } else if (s.startsWith("\\cdot", i) && !s.startsWith("\\cdots", i)) {
      out.push("*");
      i += 5;
    } else if (/[0-9.]/.test(c)) {
      const m = s.slice(i).match(/^\d*\.?\d+/)!;
      out.push(Number(m[0]));
      i += m[0].length;
    } else if (c === "^") {
      if (s[i + 1] === "{") {
        const [e, j] = braced(s, i + 1);
        out.push("^", realEval(e, env));
        i = j;
      } else {
        out.push("^", Number(s[i + 1]));
        i += 2;
      }
    } else if ("+-*/()".includes(c)) {
      out.push(c);
      i++;
    } else if (/[a-zA-Z]/.test(c)) {
      if (!(c in env)) throw new Error(`모르는 문자 ${c}: ${src}`);
      out.push(env[c]);
      i++;
    } else throw new Error(`읽을 수 없는 글자 '${c}': ${src}`);
  }
  return out;
}

export function realEval(src: string, env: REnv = {}): number {
  const t = tokens(src, env);
  let p = 0;
  const peek = () => t[p];
  const atomStart = (x: Tok | undefined) => typeof x === "number" || x === "(";
  function expr(): number {
    let v = term();
    while (peek() === "+" || peek() === "-") {
      const op = t[p++];
      const r = term();
      v = op === "+" ? v + r : v - r;
    }
    return v;
  }
  function term(): number {
    let v = unary();
    while (peek() === "*" || peek() === "/") {
      const op = t[p++];
      const r = unary();
      v = op === "*" ? v * r : v / r;
    }
    return v;
  }
  function unary(): number {
    if (peek() === "-") {
      p++;
      return -unary();
    }
    if (peek() === "+") {
      p++;
      return unary();
    }
    let v = power();
    while (atomStart(peek())) v *= power(); // 생략된 곱셈
    return v;
  }
  function power(): number {
    const b = atom();
    if (peek() === "^") {
      p++;
      const e = t[p++];
      if (typeof e !== "number") throw new Error(`지수: ${src}`);
      return b ** e;
    }
    return b;
  }
  function atom(): number {
    const x = t[p++];
    if (typeof x === "number") return x;
    if (x === "(") {
      const v = expr();
      if (t[p++] !== ")") throw new Error(`괄호: ${src}`);
      return v;
    }
    throw new Error(`식 해석 실패: ${src}`);
  }
  const v = expr();
  if (p !== t.length) throw new Error(`식 끝까지 못 읽음: ${src}`);
  return v;
}

/** 실수가 정수에 가까우면 그 정수 */
export function nearInt(x: number): number {
  const r = Math.round(x);
  if (Math.abs(x - r) > 1e-9) throw new Error(`정수가 아님: ${x}`);
  return r;
}
