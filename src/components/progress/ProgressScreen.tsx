"use client";

import Link from "next/link";
import { useLayoutEffect, useState } from "react";
import { ChildNav } from "@/components/nav/ChildNav";
import { LevelBadge } from "@/components/rewards/LevelBadge";
import { ListenButton } from "@/components/ui/ListenButton";
import { GIFTED_TIERS, type StageName } from "@/lib/content/types";
import { stageLabels } from "@/lib/content/stage-labels";
import { TIER_LABEL } from "@/lib/learn/gifted";
import { findMapNode, nodeAction, type MapNode } from "@/lib/learn/tools";
import type { ProgressView } from "@/lib/learn/views";
import { scopeQuery } from "@/lib/content/scope";
import { ScopeTabs } from "@/components/nav/ScopeTabs";

const STATUS: Record<MapNode["status"] | "due" | "ready", { label: string; icon: string; card: string; chip: string }> = {
  locked: { label: "잠김", icon: "🔒", card: "border-line bg-line/40 text-ink-soft", chip: "bg-line" },
  // T259: 열렸지만 아직 한 문제도 안 푼 개념
  ready: { label: "시작 전", icon: "🌱", card: "border-dashed border-data bg-white", chip: "bg-line/60" },
  learning: { label: "배우는 중", icon: "✏️", card: "border-data bg-white", chip: "bg-retry-soft" },
  mastered: { label: "익힘", icon: "⭐", card: "border-success bg-white", chip: "bg-success-soft" },
  review: { label: "익힘", icon: "⭐", card: "border-success bg-white", chip: "bg-success-soft" },
  due: { label: "복습할 때", icon: "⏰", card: "border-number bg-white", chip: "bg-blue-50" },
};
const DAYS = ["월", "화", "수", "목", "금", "토", "일"];

function look(n: MapNode) {
  return STATUS[n.due ? "due" : n.status === "learning" && !n.started ? "ready" : n.status];
}

/** 단계 점. 더 생각해 보기를 통과했으면 학습 중이어도 마지막 점을 채운다 (T254) */
function StageDots({ done, stages, deepenDone }: { done: number; stages: readonly StageName[]; deepenDone: boolean }) {
  const lit = (s: StageName, i: number) => i < done || (s === "deepen" && deepenDone);
  const count = stages.filter(lit).length;
  return (
    <span className="flex gap-1" aria-label={`${stages.length}단계 중 ${count}단계 지남`}>
      {stages.map((s, i) => (
        <span key={s} aria-hidden="true" className={`size-3 rounded-full ${lit(s, i) ? "bg-success" : "bg-line"}`} />
      ))}
    </span>
  );
}

/** 노드 시트의 "영재 심화" 줄 (T11 §5) */
function GiftedRow({ node, readOnly }: { node: MapNode; readOnly: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-lg font-semibold">영재 심화</p>
      <ol className="grid grid-cols-3 gap-2" aria-label="영재 심화 층">
        {GIFTED_TIERS.slice(0, node.giftedTiers).map((t) => {
          const { icon, label } = TIER_LABEL[t];
          const passed = t <= node.giftedTier;
          const open = t <= node.giftedOpen;
          const body = (
            <>
              <span aria-hidden="true">{passed ? "🏅" : open ? icon : "🔒"}</span>
              {label}
            </>
          );
          return (
            <li key={t}>
              {open && !readOnly ? (
                <Link
                  href={`/learn/${node.nodeId}/gifted?tier=${t}`}
                  aria-label={`${label}${passed ? " (통과)" : ""} 도전하기`}
                  className="flex min-h-14 flex-col items-center justify-center rounded-2xl border-2 border-change bg-white text-lg font-semibold"
                >
                  {body}
                </Link>
              ) : (
                <span
                  aria-label={`${label}: ${passed ? "통과" : open ? "열림" : "아직 잠김"}`}
                  className={`flex min-h-14 flex-col items-center justify-center rounded-2xl border-2 text-lg ${passed ? "border-success bg-success-soft" : "border-line bg-line/40 text-ink-soft"}`}
                >
                  {body}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function NodeSheet({ node, readOnly, onClose }: { node: MapNode; readOnly: boolean; onClose: () => void }) {
  const l = look(node);
  const action = readOnly ? null : nodeAction(node);
  const opened = node.status === "locked" ? 0 : Math.max(node.stagesDone, node.stages.indexOf(node.currentStage));
  const labels = stageLabels(node.subject, node.kind);
  return (
    <div role="dialog" aria-modal="true" aria-label={node.title} className="fixed inset-0 z-20 flex items-end justify-center bg-ink/30" onClick={onClose}>
      <div className="flex w-full max-w-3xl flex-col gap-5 rounded-t-[var(--radius-card)] bg-paper p-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start gap-3">
          <div className="flex flex-1 flex-col gap-2">
            <span className={`w-fit rounded-full px-3 py-1 text-lg font-bold ${l.chip}`}>
              <span aria-hidden="true">{l.icon}</span> {l.label}
            </span>
            <h2 className="text-3xl font-bold">{node.title}</h2>
            <p className="text-xl text-ink-soft">{node.summary}</p>
          </div>
          <ListenButton text={`${node.title}. ${node.summary}`} />
          <button type="button" onClick={onClose} aria-label="닫기" className="flex size-12 items-center justify-center rounded-full border-2 border-line bg-white text-xl">
            ✕
          </button>
        </div>

        {node.status === "locked" ? (
          <p className="rounded-2xl bg-line/50 p-4 text-xl">🔑 먼저 {node.needs.join(", ")}를 익히면 열려요.</p>
        ) : (
          <>
            <div className="flex items-center gap-3 text-lg">
              숙달도
              <div className="h-3 flex-1 overflow-hidden rounded-full bg-line" role="progressbar" aria-label="숙달도" aria-valuemin={0} aria-valuemax={100} aria-valuenow={node.mastery}>
                <div className="h-full rounded-full bg-success" style={{ width: `${node.mastery}%` }} />
              </div>
              <span className="font-bold">{node.mastery}</span>
            </div>
            <ol className={`grid gap-2 ${node.stages.length > 5 ? "grid-cols-3 sm:grid-cols-6" : "grid-cols-5"}`} aria-label="단계 고르기">
              {node.stages.map((s, i) => {
                // 더 생각해 보기: 앞 단계를 다 지났거나, 이미 통과했으면 열린다 (T254)
                const done = i < node.stagesDone || (s === "deepen" && node.deepenDone);
                const open = i <= opened || (s === "deepen" && (node.stagesDone >= node.stages.length - 1 || node.deepenDone));
                const { icon, label } = labels[s];
                return (
                  <li key={s}>
                    {open && !readOnly ? (
                      <Link
                        href={s === "concept" ? `/learn/${node.nodeId}` : `/learn/${node.nodeId}?stage=${s}`}
                        className="flex min-h-14 flex-col items-center justify-center rounded-2xl border-2 border-line bg-white text-lg font-semibold"
                        aria-label={`${label} 단계부터 하기`}
                      >
                        <span aria-hidden="true">{done ? "✓" : icon}</span>
                        {label}
                      </Link>
                    ) : (
                      <span className="flex min-h-14 flex-col items-center justify-center rounded-2xl border-2 border-line bg-line/40 text-lg text-ink-soft">
                        <span aria-hidden="true">{open ? icon : "🔒"}</span>
                        {label}
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </>
        )}

        {node.giftedTiers > 0 && node.status !== "locked" && <GiftedRow node={node} readOnly={readOnly} />}

        {action && (
          <Link href={action.href} className="mx-auto flex min-h-16 items-center gap-3 rounded-full bg-brand px-10 text-2xl font-bold text-white shadow-md">
            <span aria-hidden="true">▶</span> {action.label}
          </Link>
        )}
      </div>
    </div>
  );
}

/** 5칸 막대: 지금 몇 단계인지 (T411) */
function LevelDots({ rank }: { rank: number }) {
  return (
    // 바로 옆에 "n단계 이름"이 글로 있으니 화면 읽기에서는 건너뛴다
    <span className="flex gap-1" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`h-3 w-5 rounded-full ${i <= rank ? "bg-brand" : "bg-line"}`} />
      ))}
    </span>
  );
}

export function ProgressScreen({ view, together = false }: { view: ProgressView; together?: boolean }) {
  // 연 개념은 id 만 기억하고 그림은 늘 지금 받은 view 에서 찾는다 (T339).
  // 노드 객체를 그대로 기억하면, 학습을 마치고 돌아왔을 때 예전 숙달도·잠금이 그대로 보인다.
  const [openId, setOpenId] = useState<string | null>(null);
  const open = openId === null ? null : findMapNode(view.groups, openId);
  // 이 화면을 떠나면(시트의 시작하기·다른 메뉴) 시트를 닫는다. cacheComponents 는 떠난 화면을 숨겨 두었다가
  // 돌아올 때 상태 그대로 다시 보여 주므로, 닫지 않으면 돌아왔을 때 학습 전에 열어 둔 시트가 떠 있다 (T339).
  useLayoutEffect(() => () => setOpenId(null), []);
  const title = view.readOnly ? `${view.nickname}의 진도` : "나의 진도";
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <header className="flex items-center gap-3">
        {view.readOnly && (
          <Link href="/parent" aria-label="보호자 화면으로" className="flex size-12 items-center justify-center rounded-full border-2 border-line bg-white text-xl">
            ←
          </Link>
        )}
        <h1 className="text-3xl font-bold">🗺️ {title}</h1>
        <ListenButton text={title} />
        {!view.readOnly && (
          <Link href={`/challenge?${scopeQuery(view.scope.current)}`} className="ml-auto flex min-h-12 items-center gap-2 rounded-full border-2 border-line bg-white px-5 text-lg font-semibold">
            <span aria-hidden="true">🏆</span> 단원 도전
          </Link>
        )}
        {!view.readOnly && (
          <Link href="/unit-test" className="flex min-h-12 items-center gap-2 rounded-full border-2 border-line bg-white px-5 text-lg font-semibold">
            <span aria-hidden="true">📝</span> 단원 평가
          </Link>
        )}
      </header>

      <section className="flex flex-col gap-3" aria-label="레벨">
        <LevelBadge level={view.level} available={view.available} />
        <p className="text-lg text-ink-soft">🏅 받은 배지 {view.badges}개</p>
      </section>

      {view.levels.length > 0 && (
        <section className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-white p-6" aria-label="학습 레벨">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="text-2xl font-bold">📈 나의 학습 레벨</h2>
            {/* 아래 개념 지도에서 고른 과목·학교급의 레벨이다 (T411) */}
            <p className="text-lg text-ink-soft">{view.levelScope}</p>
          </div>
          <ul className="flex flex-col gap-3">
            {view.levels.map((l) => (
              <li
                key={l.domain}
                className={`flex min-h-12 flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border-2 px-4 py-2 text-lg ${l.domain === "all" ? "border-brand font-bold" : "border-line"}`}
              >
                <span className="min-w-28 text-ink-soft">{l.name}</span>
                <LevelDots rank={l.rank} />
                <span>
                  <span aria-hidden="true">{l.emoji}</span> {l.step ? `${l.step} ` : ""}
                  {l.levelName}
                </span>
              </li>
            ))}
          </ul>
          {view.levels[0] && (
            <div className="flex items-start gap-3">
              <p className="flex-1 text-xl">🎯 {view.levels[0].goal}</p>
              <ListenButton text={view.levels[0].goal} />
            </div>
          )}
          <details className="rounded-2xl bg-paper px-4">
            <summary className="flex min-h-12 cursor-pointer items-center text-lg font-semibold">📖 단계 뜻 보기</summary>
            <ol className="flex flex-col gap-2 pb-4" aria-label="학습 레벨 단계 뜻">
              {view.levelGuide.map((g) => (
                <li key={g.step} className="flex items-start gap-2 text-lg">
                  <span aria-hidden="true">{g.emoji}</span>
                  <span>
                    <b>
                      {g.step} {g.name}
                    </b>{" "}
                    <span className="text-ink-soft">{g.meaning}</span>
                  </span>
                </li>
              ))}
            </ol>
          </details>
        </section>
      )}

      <section className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-white p-6" aria-label="이번 주">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold">이번 주</h2>
          <ListenButton text={view.week.message} />
        </div>
        {/* 7칸이 카드 폭을 나눠 쓴다: 휴대폰에서도 일요일이 카드 밖으로 나가지 않게 (T411) */}
        <ol className="grid max-w-md grid-cols-7 gap-1 sm:gap-3" aria-label={`이번 주 ${view.week.studiedDays}일 공부`}>
          {view.week.days.map((d, i) => (
            <li key={DAYS[i]} className="flex min-w-0 flex-col items-center gap-1 text-lg">
              <span aria-hidden="true" className={`flex aspect-square w-full max-w-11 items-center justify-center rounded-full text-xl ${d ? "bg-success text-white" : "bg-line"}`}>
                {d ? "✓" : ""}
              </span>
              {DAYS[i]}
            </li>
          ))}
        </ol>
        <p className="text-xl">{view.week.message}</p>
      </section>

      <section className="flex flex-col gap-6" aria-label="개념 지도">
        <h2 className="text-2xl font-bold">개념 지도</h2>
        <ScopeTabs tabs={view.scope} />
        <ul className="flex flex-wrap gap-4 text-lg text-ink-soft" aria-label="색 안내">
          {(["ready", "learning", "mastered", "due", "locked"] as const).map((k) => (
            <li key={k} className="flex items-center gap-2">
              <span aria-hidden="true">{STATUS[k].icon}</span>
              {STATUS[k].label}
            </li>
          ))}
        </ul>
        {view.groups.map((g, gi) => (
          <div key={g.key} className="flex flex-col gap-3">
            {g.section.key !== view.groups[gi - 1]?.section.key && <h3 className="mt-2 text-2xl font-bold">{g.section.label}</h3>}
            <h4 className="text-xl font-bold text-ink-soft">{g.label}</h4>
            <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {g.nodes.map((n, i) => {
                const l = look(n);
                return (
                  <li key={n.nodeId} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setOpenId(n.nodeId)}
                      aria-label={`${n.title}: ${l.label}`}
                      className={`flex min-h-28 w-full flex-col gap-2 rounded-[var(--radius-card)] border-4 p-4 text-left ${l.card}`}
                    >
                      <span className="flex items-center gap-2 text-lg">
                        <span aria-hidden="true">{l.icon}</span>
                        <span className="font-semibold">{l.label}</span>
                        {n.status !== "locked" && (
                          <span className="ml-auto">
                            <StageDots done={n.stagesDone} stages={n.stages} deepenDone={n.deepenDone} />
                          </span>
                        )}
                      </span>
                      <span className="text-xl font-bold">{n.title}</span>
                      {n.giftedTier > 0 && (
                        <span className="text-lg" aria-label={`영재 심화 ${n.giftedTier}층 통과`}>
                          {GIFTED_TIERS.slice(0, n.giftedTier).map((t) => TIER_LABEL[t].icon).join(" ")}
                        </span>
                      )}
                      {n.status !== "locked" && (
                        <span className="h-2 w-full overflow-hidden rounded-full bg-line" aria-hidden="true">
                          <span className="block h-full rounded-full bg-success" style={{ width: `${n.mastery}%` }} />
                        </span>
                      )}
                    </button>
                    {i < g.nodes.length - 1 && <span aria-hidden="true" className="hidden text-ink-soft lg:inline">→</span>}
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </section>

      {view.thinking.length > 0 && (
        <section className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-white p-6" aria-label="생각 힘">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="text-2xl font-bold">🧠 생각 힘</h2>
            {/* 학습 레벨과 같이, 개념 지도에서 고른 과목·학교급만 센다 (T411) */}
            <p className="text-lg text-ink-soft">{view.levelScope}</p>
          </div>
          <p className="text-lg text-ink-soft">영재 심화에서 도전한 문제를 주제별로 모았어.</p>
          <ul className="flex flex-col gap-3">
            {view.thinking.map((t) => (
              <li key={t.tag} className="flex items-center gap-3 text-lg">
                <span className="w-36 font-semibold">{t.label}</span>
                <span className="h-3 flex-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
                  <span className="block h-full rounded-full bg-change" style={{ width: `${Math.min(100, t.solved * 10)}%` }} />
                </span>
                <span>
                  {view.readOnly ? `${t.solved} / ${t.tried}문제 해결` : `${t.solved}문제 해결`}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {open && <NodeSheet node={open} readOnly={view.readOnly} onClose={() => setOpenId(null)} />}
      {!view.readOnly && <ChildNav current="progress" together={together} />}
    </main>
  );
}
