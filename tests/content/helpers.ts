import { loadNode } from "@/lib/content/loader";
import { STAGE_ORDER, type ConceptNode, type Problem } from "@/lib/content/types";
import { grade, type Response } from "@/lib/engine/grade";
import { tierData } from "@/lib/learn/gifted";

/** 콘텐츠 정답 검증용 도구: Claude가 쓴 정답을 컴퓨터로 다시 세어 확인한다. */
export const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
export const lcm = (a: number, b: number): number => (a / gcd(a, b)) * b;
export const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
export const count = (xs: number[], f: (x: number) => boolean) => xs.filter(f).length;
export const divisors = (n: number) => range(1, n).filter((k) => n % k === 0);
export const sorted = (xs: number[]) => [...xs].sort((a, b) => a - b);

export function problemFinder(nodeId: string) {
  const node: ConceptNode = loadNode(nodeId);
  const all: Problem[] = [
    ...STAGE_ORDER.flatMap((s) => node.stages[s].problems),
    ...(node.gifted?.tiers.flatMap((t) => tierData(node, t.tier)?.problems ?? []) ?? []),
  ];
  const p = (id: string): Problem => {
    const found = all.find((x) => x.id === id);
    if (!found) throw new Error(`${nodeId} ${id} 없음`);
    return found;
  };
  return { node, all, p };
}

export const numberOf = (p: Problem) => (p.answer.kind === "number" ? p.answer.value : Number.NaN);
export const setOf = (p: Problem) => (p.answer.kind === "number-set" ? sorted(p.answer.values) : []);
export const correctChoice = (p: Problem) => (p.answer.kind === "choice" ? p.answer.correct : []);
export const optionsOf = (p: Problem) => (p.answer.kind === "choice" ? p.answer.options : []);
export const status = (p: Problem, r: Response) => grade(p, r).status;
