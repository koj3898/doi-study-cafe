import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { MatchAnswer, OrderAnswer, Problem } from "@/lib/content/types";
import { grade, type Response } from "@/lib/engine/grade";
import { matchDisplay, orderDisplay, seededPermutation } from "@/lib/learn/shuffle";
import { publicAnswer } from "@/lib/learn/unit-test";

/** 저장소 content/ 의 모든 순서·짝 맞추기 문제 (학습 노드·단원 평가·도전·서재·생각거리 등 파일 종류를 가리지 않고) */
type Found = { file: string; id: string; answer: OrderAnswer | MatchAnswer };
function collect(dir: string, out: Found[] = []): Found[] {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) collect(p, out);
    else if (e.name.endsWith(".json")) {
      const walk = (o: unknown) => {
        if (Array.isArray(o)) return o.forEach(walk);
        if (!o || typeof o !== "object") return;
        const rec = o as Record<string, unknown>;
        const a = rec.answer as { kind?: string } | undefined;
        if (a && (a.kind === "order" || a.kind === "match")) out.push({ file: p, id: String(rec.id), answer: a as OrderAnswer | MatchAnswer });
        Object.values(rec).forEach(walk);
      };
      walk(JSON.parse(readFileSync(p, "utf8")));
    }
  }
  return out;
}
const all = collect(join(process.cwd(), "content"));
const orders = all.filter((f): f is Found & { answer: OrderAnswer } => f.answer.kind === "order");
const matches = all.filter((f): f is Found & { answer: MatchAnswer } => f.answer.kind === "match");

/** 아이가 화면에서 본 자리(0부터)로 정답 칸을 가리키는 무늬. 이 무늬가 몰리면 자리로 답을 외울 수 있다 */
const orderPattern = (a: OrderAnswer, shown: number[]) => a.correct.map((c) => shown.indexOf(c)).join(",");
const matchPattern = (a: MatchAnswer, shown: number[]) => a.correct.map((c) => shown.indexOf(c)).join(",");
const topShare = (patterns: string[]) => {
  const count = new Map<string, number>();
  for (const p of patterns) count.set(p, (count.get(p) ?? 0) + 1);
  return Math.max(...count.values()) / patterns.length;
};
const isPerm = (p: number[], n: number) => [...p].sort((x, y) => x - y).every((v, i) => v === i) && p.length === n;
const prob = (answer: OrderAnswer | MatchAnswer) => ({ id: "x", type: answer.kind, prompt: "", answer }) as Problem;

describe("보기 섞기 도구 (T337)", () => {
  it("같은 씨앗이면 언제나 같은 차례, 0..n-1 을 하나씩 모두 담는다", () => {
    const a = seededPermutation(6, "씨앗");
    expect(seededPermutation(6, "씨앗")).toEqual(a);
    expect(isPerm(a, 6)).toBe(true);
    expect(seededPermutation(1, "x")).toEqual([0]);
    expect(seededPermutation(0, "x")).toEqual([]);
  });

  it("거르는 차례는 다시 섞고, 끝내 못 피하면 마지막 차례를 돌려준다", () => {
    const first = seededPermutation(3, "s");
    const avoid = seededPermutation(3, "s", (p) => p.join() === first.join());
    expect(avoid).not.toEqual(first);
    expect(isPerm(avoid, 3)).toBe(true);
    expect(isPerm(seededPermutation(3, "s", () => true), 3)).toBe(true);
  });

  it("서버가 정해 보낸 차례(shown)가 있으면 그대로 쓴다. 정답을 모르면 거르지 않고 섞기만 한다", () => {
    const a: OrderAnswer = { kind: "order", items: ["가", "나", "다"], correct: [1, 2, 0] };
    expect(orderDisplay({ ...a, correct: [], shown: [2, 0, 1] })).toEqual([2, 0, 1]);
    expect(isPerm(orderDisplay({ ...a, correct: [] }), 3)).toBe(true);
    // 올바른 차례가 아닌 shown 은 믿지 않는다
    expect(isPerm(orderDisplay({ ...a, correct: [], shown: [0] }), 3)).toBe(true);
    expect(isPerm(orderDisplay({ ...a, correct: [], shown: [0, 0, 1] }), 3)).toBe(true);
    // 정답을 아는 화면은 shown 이 있어도 스스로 구한다 (정답 순서 그대로인 shown 이 끼어들 수 없다)
    expect(orderDisplay({ ...a, shown: [1, 2, 0] })).toEqual(orderDisplay(a));
    expect(orderDisplay(a)).not.toEqual([1, 2, 0]);
  });
});

describe("저장소 순서·짝 맞추기 문제를 화면에서 섞기 (T337)", () => {
  it("문제를 모두 찾았다. 콘텐츠에는 화면 차례(shown)를 쓰지 않는다", () => {
    expect(orders.length).toBeGreaterThan(1000);
    expect(matches.length).toBeGreaterThan(1500);
    expect(all.filter((f) => "shown" in f.answer).map((f) => f.id)).toEqual([]);
  });

  it("새로고침·다시 풀기에도 같은 문제는 같은 자리, 그리고 언제나 올바른 섞기", () => {
    for (const { answer } of orders) {
      const shown = orderDisplay(answer);
      expect(isPerm(shown, answer.items.length)).toBe(true);
      expect(orderDisplay(structuredClone(answer))).toEqual(shown);
    }
    for (const { answer } of matches) {
      const shown = matchDisplay(answer);
      expect(isPerm(shown, answer.right.length)).toBe(true);
      expect(matchDisplay(structuredClone(answer))).toEqual(shown);
    }
  });

  it("순서 맞추기 카드는 정답 순서 그대로 보이지 않는다 (문장 만들기는 단어로 비교)", () => {
    const solvedLooking = orders.filter(({ answer }) => {
      const shown = orderDisplay(answer);
      return shown.every((v, i) => answer.items[v] === answer.items[answer.correct[i]!]);
    });
    expect(solvedLooking.map((f) => f.id)).toEqual([]);
  });

  it("단원 평가로 보내는 shown 은 정답을 아는 학습 화면의 차례와 같고, 정답 순서는 보내지 않는다", () => {
    for (const { answer } of orders) {
      const pub = publicAnswer(answer);
      if (pub.kind !== "order") throw new Error("order");
      expect(pub.correct).toEqual([]);
      expect(pub.shown).toEqual(orderDisplay(answer));
      expect(orderDisplay(pub)).toEqual(orderDisplay(answer));
    }
  });

  it("화면은 원래 번호로 답을 보내므로 채점 엔진은 그대로 맞힌다. 화면에 보인 차례 그대로 누르면 틀린다 (화면 자리와 번호의 연결은 E2E 가 카드 이름으로 눌러 확인)", () => {
    for (const { answer } of orders) {
      const shown = orderDisplay(answer);
      // 아이는 화면 자리 k 의 카드를 누르고, 화면은 그 카드의 원래 번호 shown[k] 를 보낸다
      const taps = answer.correct.map((c) => shown.indexOf(c));
      const right: Response = { kind: "order", sequence: taps.map((k) => shown[k]!) };
      expect(grade(prob(answer), right).status).toBe("correct");
      // 화면에 보인 차례 그대로 누르면 (정답 순서가 아니므로) 틀린다
      expect(grade(prob(answer), { kind: "order", sequence: shown }).status).toBe("wrong");
    }
    for (const { answer } of matches) {
      const shown = matchDisplay(answer);
      const right: Response = { kind: "match", pairs: answer.correct.map((c) => shown[shown.indexOf(c)]!) };
      expect(grade(prob(answer), right).status).toBe("correct");
    }
  });

  it("섞은 뒤에는 정답 자리 무늬가 한쪽에 몰리지 않는다 (과목·학교급·모양별, 문제가 넉넉한 묶음에서 가장 흔한 무늬가 고르게 섞였을 때의 몫 + 우연 폭 안)", () => {
    // 모양별로 나올 수 있는 무늬 수: 순서 n장은 n! - 1 (정답 순서 그대로는 뺌), 짝 맞추기 왼쪽 l·오른쪽 m 은 m!/(m-l)!
    const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
    const groups = new Map<string, { kinds: number; patterns: string[] }>();
    const add = (key: string, kinds: number, pattern: string) => {
      const g = groups.get(key) ?? { kinds, patterns: [] };
      g.patterns.push(pattern);
      groups.set(key, g);
    };
    const where = (file: string) => file.slice(file.indexOf("content")).split(/[\\/]/).slice(1, 3).join("/");
    for (const { file, answer } of orders) {
      const n = answer.items.length;
      add(`${where(file)}/order${answer.sentence ? "-sentence" : ""}/${n}`, fact(n) - 1, orderPattern(answer, orderDisplay(answer)));
    }
    for (const { file, answer } of matches) {
      const l = answer.left.length;
      const m = answer.right.length;
      add(`${where(file)}/match/${l}x${m}`, fact(m) / fact(m - l), matchPattern(answer, matchDisplay(answer)));
    }
    const skewed = [...groups]
      // 무늬 수에 비해 문제가 적으면 우연히 겹치는 무늬가 흔해 판단하지 않는다 (무늬 수 × 5 이상, 20문제 이상만)
      .filter(([, g]) => g.patterns.length >= Math.max(20, 5 * g.kinds))
      .filter(([, g]) => {
        const p = 1 / g.kinds;
        return topShare(g.patterns) > p + 3.5 * Math.sqrt((p * (1 - p)) / g.patterns.length);
      })
      .map(([k, g]) => `${k} ${(topShare(g.patterns) * 100).toFixed(0)}%`);
    expect(skewed).toEqual([]);
    // 섞기 전(콘텐츠 차례 그대로)에는 몰려 있었다: 영어 고등 순서 맞추기는 [1,2,0] 이 대부분
    const before = orders.filter((f) => f.file.includes("english/high") && !f.answer.sentence && f.answer.items.length === 3).map((f) => f.answer.correct.join(","));
    expect(topShare(before)).toBeGreaterThan(0.5);
  });
});
