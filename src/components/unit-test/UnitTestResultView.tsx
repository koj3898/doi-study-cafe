"use client";

import Link from "next/link";
import type { UnitTestSubmit } from "@/app/actions/unit-test";
import { Card } from "@/components/ui/Card";
import { ListenButton } from "@/components/ui/ListenButton";
import { MathText } from "@/components/ui/MathText";
import { UNIT_TEST_LEVELS, type UnitTestProblem } from "@/lib/content/types";
import type { Response } from "@/lib/engine/grade";
import { LEVEL_LABEL } from "@/lib/learn/unit-test";

type Props = {
  title: string;
  round: number;
  problems: UnitTestProblem[];
  submitted: Extract<UnitTestSubmit, { status: "done" }>;
  responses: Record<string, Response | undefined>;
};

function cheer(score: number): string {
  if (score >= 90) return "정말 대단해! 이 단원을 탄탄하게 익혔구나.";
  if (score >= 70) return "잘했어! 다시 볼 문제만 확인하면 완벽해질 거야.";
  return "끝까지 풀어 낸 것만으로도 멋져. 다시 볼 문제를 하나씩 같이 확인해 보자.";
}

/** 단원 평가 결과 (T64): 점수, 수준별 결과, 다시 볼 문제의 정답과 풀이. 빨간 X 없이 🔁 로 표시한다 */
export function UnitTestResultView({ title, round, problems, submitted }: Props) {
  const { result, review, bonus } = submitted;
  const byId = new Map(review.map((r) => [r.id, r]));
  const line = `${round}회 ${result.score}점. ${cheer(result.score)}`;
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-6">
      <header className="flex flex-col items-center gap-3 text-center">
        <span className="text-6xl" aria-hidden="true">
          {result.score >= 90 ? "🏅" : result.score >= 70 ? "🌟" : "💪"}
        </span>
        <h1 className="text-3xl font-bold">
          {title} {round}회 · {result.score}점
        </h1>
        <div className="flex items-center gap-3">
          <p className="text-xl">{cheer(result.score)}</p>
          <ListenButton text={line} />
        </div>
        <p className="text-xl">
          {result.total}문제 중 {result.correct}문제 맞힘{bonus > 0 ? ` · 🪙 +${bonus}점` : ""}
        </p>
      </header>

      <section aria-label="수준별 결과" className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {UNIT_TEST_LEVELS.map((l) => (
          <div key={l} className="flex flex-col items-center gap-1 rounded-2xl border border-line bg-white p-3">
            <span className="text-3xl" aria-hidden="true">{LEVEL_LABEL[l].icon}</span>
            <span className="text-lg font-semibold">{LEVEL_LABEL[l].label}</span>
            <span className="text-xl">
              {result.byLevel[l].correct} / {result.byLevel[l].total}
            </span>
          </div>
        ))}
      </section>

      <section aria-label="문제별 결과" className="flex flex-col gap-3">
        <h2 className="text-2xl font-bold">문제별로 보기</h2>
        {problems.map((p, i) => {
          const item = result.items.find((x) => x.id === p.id);
          const rv = byId.get(p.id);
          return (
            <Card key={p.id} className="flex flex-col gap-3">
              <div className="flex items-center gap-3 text-lg">
                <span aria-hidden="true">{item?.correct ? "✅" : "🔁"}</span>
                <span className="font-semibold">
                  {i + 1}번 · {LEVEL_LABEL[p.level].label}
                </span>
                <span className="text-ink-soft">{item?.correct ? "맞았어" : item?.answered ? "다시 볼 문제" : "비워 둔 문제"}</span>
              </div>
              <MathText md={p.prompt} className="text-lg" />
              {!item?.correct && rv && (
                <div className="flex flex-col gap-2 rounded-2xl bg-success-soft p-4 text-lg">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">정답:</span>
                    <MathText md={rv.correctAnswer} />
                  </div>
                  {rv.solution && <MathText md={`📖 ${rv.solution}`} />}
                </div>
              )}
            </Card>
          );
        })}
      </section>

      <div className="flex justify-center">
        <Link href="/unit-test" className="inline-flex min-h-16 items-center gap-3 rounded-full bg-brand px-10 text-2xl font-bold text-white shadow-md">
          <span aria-hidden="true">📝</span> 단원 평가 목록
        </Link>
      </div>
    </main>
  );
}
