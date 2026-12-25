import type { MatchAnswer, OrderAnswer } from "@/lib/content/types";

/**
 * 보기 섞기 (T338): 순서·짝 맞추기 문제의 카드를 화면에서만 섞어 보인다.
 * 콘텐츠의 정답이 [1, 2, 0] 처럼 한쪽 자리에 몰려 있어도 아이가 "자리"로 답을 외울 수 없게 한다.
 *
 * - 섞는 순서는 보기 글로 정해지는 고정 순서다. 같은 문제는 새로고침해도, 틀려서 다시 풀어도 같은 자리에 보인다
 *   (서버 그림과 브라우저 그림도 같아 화면이 깜빡이지 않는다).
 * - 아이의 답(response)은 언제나 콘텐츠의 원래 번호로 보낸다. 그래서 채점 엔진은 바꾸지 않는다.
 */

/** FNV-1a 32비트: 글을 씨앗 수로 바꾼다 */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32: 씨앗에서 0 이상 1 미만의 수를 차례로 만든다 */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MAX_TRIES = 64;

/**
 * 0..n-1 을 씨앗 글로 섞은 순서. reject 가 참인 순서는 다시 섞는다.
 * 같은 씨앗이면 언제나 같은 순서를 돌려준다. 64번 모두 걸러지면(모든 카드 글이 같을 때뿐) 마지막 순서를 그대로 쓴다.
 */
export function seededPermutation(n: number, seed: string, reject?: (perm: number[]) => boolean): number[] {
  const base = Array.from({ length: n }, (_, i) => i);
  if (n < 2) return base;
  const next = rng(hash(seed));
  let perm = base;
  for (let t = 0; t < MAX_TRIES; t++) {
    perm = [...base];
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [perm[i], perm[j]] = [perm[j], perm[i]];
    }
    if (!reject?.(perm)) return perm;
  }
  return perm;
}

const isPermutation = (p: number[], n: number) => p.length === n && [...p].sort((x, y) => x - y).every((v, i) => v === i);

const sameWords = (a: OrderAnswer, perm: number[]) => perm.every((v, i) => a.items[v] === a.items[a.correct[i]]);

/**
 * 순서 맞추기 카드를 화면에 놓을 차례 (items 번호). 정답 순서 그대로 보이는 차례는 쓰지 않는다
 * (문장 만들기는 같은 단어가 둘일 수 있어 단어 글로 비교한다).
 * 단원 평가처럼 정답을 브라우저로 보내지 않을 때는 서버가 미리 구한 shown 을 쓴다.
 */
export function orderDisplay(a: OrderAnswer): number[] {
  const known = a.correct.length === a.items.length;
  // 서버가 보낸 shown 은 정답을 모를 때(단원 평가 화면)만, 0..n-1 을 하나씩 담은 차례일 때만 믿는다
  if (!known && a.shown && isPermutation(a.shown, a.items.length)) return a.shown;
  return seededPermutation(a.items.length, `order\u0000${a.items.join("\u0000")}`, known ? (p) => sameWords(a, p) : undefined);
}

/** 짝 맞추기 오른쪽 보기를 화면에 놓을 차례 (right 번호) */
export function matchDisplay(a: Pick<MatchAnswer, "left" | "right">): number[] {
  return seededPermutation(a.right.length, `match\u0000${a.left.join("\u0000")}\u0001${a.right.join("\u0000")}`);
}
