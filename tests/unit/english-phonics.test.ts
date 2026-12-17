import { describe, expect, it } from "vitest";
import { grade, type Response } from "@/lib/engine/grade";
import { CHECK_TEST_ID, PHONICS_AREAS, checkProblems, phonicsIssues, phonicsState, practiceTestId, publicCheck, scoreCheck, scorePractice, type ResultRow } from "@/lib/english/phonics";
import { loadPhonicsCheck } from "@/lib/english/phonics-content";
import { englishCheckCard } from "@/lib/home/cards";

const check = loadPhonicsCheck();
const all = check.areas.flatMap((a) => [...a.check, ...a.practice]);

/** 정답 응답 */
function right(id: string): Response {
  const p = all.find((x) => x.id === id)!;
  if (p.answer.kind === "choice") return { kind: "choice", selected: [...p.answer.correct] };
  if (p.answer.kind === "text") return { kind: "text", value: p.answer.accept[0]! };
  throw new Error(p.id);
}
/** 틀린 응답 (고르기: 다른 보기, 받아쓰기: 다른 단어) */
function wrong(id: string): Response {
  const p = all.find((x) => x.id === id)!;
  if (p.answer.kind === "choice") return { kind: "choice", selected: [(p.answer.correct[0]! + 1) % p.answer.options.length] };
  return { kind: "text", value: "zzz" };
}
const answers = (ids: string[], bad: string[] = []) => Object.fromEntries(ids.map((id) => [id, bad.includes(id) ? wrong(id) : right(id)]));

describe("소리·철자 진단 콘텐츠 (T243)", () => {
  it("형식: 6영역, 진단 3·연습 6(고르기 4 + 받아쓰기 2), id 중복 없음", () => {
    expect(phonicsIssues(check)).toEqual([]);
    expect(check.areas.map((a) => a.id)).toEqual([...PHONICS_AREAS]);
    expect(checkProblems(check)).toHaveLength(18);
  });

  it.each(all.map((p) => [p.id, p] as const))("%s: 정답은 맞음, 다른 보기는 틀림, 듣기 단어와 정답이 같다", (_id, p) => {
    expect(grade(p, right(p.id)).status).toBe("correct");
    if (p.answer.kind === "choice") {
      const { options, correct } = p.answer;
      expect(correct).toHaveLength(1);
      expect(options).toHaveLength(3);
      expect(new Set(options.map((o) => o.toLowerCase())).size).toBe(3);
      for (let i = 0; i < options.length; i++) if (i !== correct[0]) expect(grade(p, { kind: "choice", selected: [i] }).status).toBe("wrong");
      // 첫소리 영역은 듣기 단어의 첫 글자, 나머지는 듣기 단어 그 자체가 정답
      const target = p.id.includes("-letters-") ? p.audio![0] : p.audio;
      expect(options[correct[0]!]).toBe(target);
    } else {
      expect(p.answer.kind).toBe("text");
      if (p.answer.kind === "text") {
        expect(p.answer.lang).toBe("en");
        expect(p.answer.accept).toEqual([p.audio]);
        expect(grade(p, { kind: "text", value: ` ${p.audio!.toUpperCase()}. ` }).status).toBe("correct");
      }
    }
  });

  it("정답 자리가 한쪽으로 몰리지 않는다", () => {
    const pos = all.flatMap((p) => (p.answer.kind === "choice" ? p.answer.correct : []));
    for (const i of [0, 1, 2]) expect(pos.filter((x) => x === i).length).toBeGreaterThanOrEqual(8);
  });

  it("브라우저로 보내는 콘텐츠에는 정답이 없다", () => {
    const pub = publicCheck(check);
    for (const a of pub.areas)
      for (const p of [...a.check, ...a.practice]) {
        if (p.answer.kind === "text") expect(p.answer.accept).toEqual([]);
        expect(p.solution).toBeUndefined();
      }
    // 고르기는 보기 순서만 남는다 (정답 번호 대신 0..n)
    const c = pub.areas[0]!.check[1]!;
    expect(c.answer.kind === "choice" && c.answer.correct).toEqual([0]);
  });
});

describe("진단 판정 (T243)", () => {
  const ids = checkProblems(check).map((p) => p.id);

  it("영역마다 3문제를 모두 맞히면 건너뛰고, 하나라도 틀리면 보충", () => {
    const r = scoreCheck(check, answers(ids, ["c-short-2", "c-sight-1", "c-sight-3"]));
    expect(r.correct).toBe(15);
    expect(r.areas.filter((a) => !a.strong).map((a) => a.id)).toEqual(["short", "sight"]);
    expect(r.areas.find((a) => a.id === "sight")).toMatchObject({ correct: 1, total: 3 });
  });

  it("답하지 않은 문제는 틀린 것으로 센다", () => {
    const r = scoreCheck(check, {});
    expect(r.correct).toBe(0);
    expect(r.areas.every((a) => !a.strong)).toBe(true);
  });

  it("보충 카드는 6문제 중 5문제 이상이면 끝", () => {
    const pids = check.areas.find((a) => a.id === "long")!.practice.map((p) => p.id);
    expect(scorePractice(check, "long", answers(pids, ["p-long-5"]))?.passed).toBe(true);
    expect(scorePractice(check, "long", answers(pids, ["p-long-1", "p-long-6"]))?.passed).toBe(false);
  });
});

describe("진단 상태 (T243)", () => {
  const row = (test_id: string, correct: number, created_at: string, items: unknown = []): ResultRow => ({ test_id, correct, created_at, items });
  const checkRow = (created_at: string, weak: string[]) =>
    row(
      CHECK_TEST_ID,
      0,
      created_at,
      check.areas.flatMap((a) => a.check.map((p, i) => ({ id: p.id, area: a.id, correct: !(weak.includes(a.id) && i === 0) }))),
    );

  it("진단 전", () => {
    expect(phonicsState(check, [])).toEqual({ checked: false, weak: [], done: [], remaining: [] });
    expect(englishCheckCard(phonicsState(check, []))?.href).toBe("/english/check");
  });

  it("가장 최근 진단이 기준이고, 그 뒤에 5개 이상 맞힌 보충 카드만 끝난 것으로 본다", () => {
    const rows = [
      checkRow("2026-12-17T01:00:00Z", ["letters"]),
      row(practiceTestId("short"), 6, "2026-12-17T01:30:00Z"), // 최근 진단보다 앞: 세지 않음
      checkRow("2026-12-17T02:00:00Z", ["short", "long"]),
      row(practiceTestId("long"), 4, "2026-12-17T02:10:00Z"), // 4개: 아직
      row(practiceTestId("long"), 5, "2026-12-17T02:20:00Z"),
    ];
    const s = phonicsState(check, rows);
    expect(s).toEqual({ checked: true, weak: ["short", "long"], done: ["long"], remaining: ["short"] });
    expect(englishCheckCard(s)).toMatchObject({ href: "/english/check/short", title: "보충 카드 1장 남았어요" });
  });

  it("보충이 다 끝나면 홈 카드가 없다", () => {
    expect(englishCheckCard(phonicsState(check, [checkRow("2026-12-17T02:00:00Z", [])]))).toBeUndefined();
  });
});
