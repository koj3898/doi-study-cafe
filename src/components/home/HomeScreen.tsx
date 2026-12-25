"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type PointerEvent } from "react";
import { BigButton } from "@/components/ui/BigButton";
import { ListenButton } from "@/components/ui/ListenButton";
import { stageLabel } from "@/lib/content/stage-labels";
import type { GiftedTier } from "@/lib/content/types";
import { TIER_LABEL } from "@/lib/learn/gifted";
import { LevelBadge } from "@/components/rewards/LevelBadge";
import { TodayGoal } from "./TodayGoal";
import { cardHref, chooseNode, moveCard, type CardKind, type HomeCard, type HomeData } from "@/lib/home/cards";
import { ChildNav } from "@/components/nav/ChildNav";
import { ScopeTabs } from "@/components/nav/ScopeTabs";
import { vocative } from "@/lib/home/greeting";

const KIND: Record<CardKind, { label: string; icon: string; color: string; soft: string }> = {
  resume: { label: "이어 하기", icon: "⏯️", color: "border-brand", soft: "bg-retry-soft" },
  new: { label: "새 개념", icon: "🌱", color: "border-success", soft: "bg-success-soft" },
  review: { label: "복습", icon: "🔁", color: "border-number", soft: "bg-blue-50" },
  challenge: { label: "도전", icon: "🚀", color: "border-change", soft: "bg-purple-50" },
  gifted: { label: "영재 심화", icon: "🏔️", color: "border-change", soft: "bg-purple-50" },
};

const DRAG_THRESHOLD = 12;

/** 고른 학교급이 아직 안 열렸을 때 (T112): 부정적인 말 없이 어떻게 열리는지 알려 준다 */
function LockedScope({ label }: { label: string }) {
  const text = `${label} 개념은 앞에서 배우는 개념을 익히면 하나씩 열려요. 나의 진도에서 어떤 개념이 기다리고 있는지 볼 수 있어.`;
  return (
    <section aria-label="아직 열리지 않음" className="flex items-center gap-4 rounded-[var(--radius-card)] border-2 border-line bg-white p-6">
      <span aria-hidden="true" className="text-5xl">🔒</span>
      <p className="flex-1 text-2xl">{text}</p>
      <ListenButton text={text} />
    </section>
  );
}

/** 과목·학교급을 바꾸면 카드 순서(화면 상태)를 새로 시작한다 (T112) */
export function HomeScreen(props: { data: HomeData; together?: boolean }) {
  const s = props.data.scope?.current;
  return <HomeScreenBody key={s ? `${s.subject}.${s.school}` : "all"} {...props} />;
}

function HomeScreenBody({ data, together = false }: { data: HomeData; together?: boolean }) {
  const router = useRouter();
  const [cards, setCards] = useState<HomeCard[]>(data.cards);
  // 학습을 마치고 홈으로 돌아오면 서버가 새 카드를 보내지만, cacheComponents 는 숨겨 둔 홈의 상태를 그대로 되살린다.
  // 새 카드가 오면 화면 상태(카드 순서)를 새 카드로 바꿔, 끝낸 개념이 "시작 전"으로 남지 않게 한다 (T339).
  // 뒤로 가기로 같은 데이터가 돌아오면 아이가 바꾼 순서를 그대로 둔다.
  const [seen, setSeen] = useState(data.cards);
  if (seen !== data.cards) {
    setSeen(data.cards);
    setCards(data.cards);
  }
  const [picking, setPicking] = useState(false);
  const drag = useRef<{ from: number; x: number; y: number; moved: boolean } | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);

  const greeting = `${vocative(data.nickname)}, 오늘은 뭘 해 볼까?`;
  const first = cards[0];

  const indexAt = (x: number, y: number) => {
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-card-idx]");
    return el ? Number(el.dataset.cardIdx) : null;
  };

  const onPointerDown = (idx: number) => (e: PointerEvent<HTMLElement>) => {
    drag.current = { from: idx, x: e.clientX, y: e.clientY, moved: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < DRAG_THRESHOLD) return;
    d.moved = true;
    setDragOver(indexAt(e.clientX, e.clientY));
  };
  const onPointerUp = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    drag.current = null;
    setDragOver(null);
    if (!d) return;
    if (!d.moved) {
      // 누르기만 하면 그 카드를 맨 앞(오늘 처음 할 것)으로
      setCards((c) => moveCard(c, d.from, 0));
      return;
    }
    const to = indexAt(e.clientX, e.clientY);
    if (to !== null) setCards((c) => moveCard(c, d.from, to));
  };

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
      <header className="flex flex-wrap items-center gap-4">
        <h1 className="text-3xl font-bold">{greeting}</h1>
        <ListenButton text={greeting} />
        {data.streak > 0 && (
          <span className="ml-auto rounded-full bg-retry-soft px-4 py-2 text-xl font-bold" aria-label={`${data.streak}일 연속 공부`}>
            🔥 {data.streak}일 연속
          </span>
        )}
        <Link
          href="/settings/voice"
          aria-label="듣기 목소리 고르기"
          className={`flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-line bg-white text-xl ${data.streak > 0 ? "" : "ml-auto"}`}
        >
          <span aria-hidden="true">⚙️</span>
        </Link>
      </header>

      {data.scope && <ScopeTabs tabs={data.scope} />}

      {data.levelUp && (
        <section aria-label="학습 레벨 올라감" className="flex items-center gap-4 rounded-[var(--radius-card)] border-2 border-success bg-success-soft p-5">
          <span className="text-5xl" aria-hidden="true">🎉</span>
          <p className="flex-1 text-2xl font-bold">{data.levelUp}</p>
          <ListenButton text={data.levelUp} />
        </section>
      )}

      {data.suggestion && (
        <div className="flex items-center gap-3 rounded-[var(--radius-card)] bg-success-soft px-5 py-4">
          <p className="flex-1 text-xl">{data.suggestion}</p>
          <ListenButton text={data.suggestion} />
        </div>
      )}

      {data.reward && <LevelBadge level={data.reward.level} available={data.reward.available} />}

      {data.today && <TodayGoal today={data.today} />}

      {(
        [
          [data.englishCheck, "english-check-card"],
          [data.englishDaily, "english-daily-card"],
          [data.englishDialogue, "english-dialogue-card"],
          [data.englishStory, "english-story-card"],
          [data.englishNews, "english-news-card"],
          [data.englishLibrary, "english-library-card"],
          [data.englishMileage, "english-mileage-card"],
          [data.englishPenpal, "english-penpal-card"],
          [data.englishDiary, "english-diary-card"],
          [data.englishStem, "english-stem-card"],
          [data.koreanIssue, "korean-issue-card"],
          [data.koreanLibrary, "korean-library-card"],
        ] as const
      ).map(([c, testId]) =>
        c ? (
          <Link
            key={testId}
            href={c.href}
            data-testid={testId}
            className="flex min-h-24 items-center gap-5 rounded-[var(--radius-card)] border-4 border-brand bg-retry-soft p-5 shadow-sm active:scale-[0.99]"
          >
            <span className="text-5xl" aria-hidden="true">{c.icon}</span>
            <span className="flex flex-1 flex-col gap-1">
              <span className="text-2xl font-bold">{c.title}</span>
              <span className="text-lg text-ink-soft">{c.summary}</span>
            </span>
            <span className="text-3xl" aria-hidden="true">▶</span>
          </Link>
        ) : null,
      )}

      {cards.length > 0 ? (
        <section aria-label="오늘의 추천" className="flex flex-col gap-3">
          <p className="text-lg text-ink-soft">카드를 누르면 맨 앞으로 와요. 끌어서 순서를 바꿀 수도 있어요.</p>
          <ol className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {cards.map((card, idx) => {
              const k = KIND[card.kind];
              return (
                <li key={`${card.kind}-${card.nodeId}`}>
                  <button
                    type="button"
                    data-card-idx={idx}
                    aria-label={`${idx + 1}번째: ${k.label} ${card.title}`}
                    onPointerDown={onPointerDown(idx)}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    onPointerCancel={() => {
                      drag.current = null;
                      setDragOver(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setCards((c) => moveCard(c, idx, 0));
                      }
                    }}
                    className={`flex min-h-56 w-full touch-none select-none flex-col gap-3 rounded-[var(--radius-card)] border-4 bg-white p-6 text-left shadow-sm transition ${k.color} ${idx === 0 ? "ring-4 ring-brand/40" : "opacity-90"} ${dragOver === idx ? "scale-105" : ""}`}
                  >
                    <span className="flex items-center justify-between">
                      <span className={`rounded-full px-3 py-1 text-lg font-bold ${k.soft}`}>
                        <span aria-hidden="true">{k.icon}</span> {k.label}
                      </span>
                      <span className="text-2xl font-bold text-ink-soft" aria-hidden="true">
                        {idx === 0 ? "▶ 먼저" : idx + 1}
                      </span>
                    </span>
                    <span className="text-2xl font-bold">{card.title}</span>
                    <span className="text-lg text-ink-soft">{card.summary}</span>
                    {card.kind === "resume" && card.stage && (
                      <span className="mt-auto text-lg font-semibold text-brand-dark">
                        {stageLabel(card.stage, card.subject, card.nodeKind).icon} {stageLabel(card.stage, card.subject, card.nodeKind).label} 단계부터
                      </span>
                    )}
                    {card.kind === "gifted" && card.tier && (
                      <span className="mt-auto text-lg font-semibold text-brand-dark">
                        {TIER_LABEL[card.tier as GiftedTier].icon} {TIER_LABEL[card.tier as GiftedTier].label} 도전
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      ) : data.scopeLocked ? (
        <LockedScope label={data.scope?.schools.find((l) => l.id === data.scope?.current.school)?.label ?? ""} />
      ) : (
        <p className="text-2xl">오늘 추천은 다 했어! 아래에서 하고 싶은 개념을 골라 볼까?</p>
      )}

      <div className="flex flex-wrap items-center gap-6">
        <button
          type="button"
          onClick={() => setPicking((v) => !v)}
          aria-expanded={picking}
          className="min-h-12 rounded-full border-2 border-line bg-white px-6 text-xl"
        >
          🔍 다른 개념 고르기
        </button>
      </div>

      {picking && (
        <section aria-label="개념 목록" className="rounded-[var(--radius-card)] border border-line bg-white p-4">
          {data.choices.length === 0 ? (
            <p className="text-lg">아직 고를 수 있는 개념이 없어요.</p>
          ) : (
            <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {data.choices.map((c) => (
                <li key={c.nodeId}>
                  <button
                    type="button"
                    onClick={() => {
                      setCards((cur) => chooseNode(cur, c));
                      setPicking(false);
                    }}
                    className="flex min-h-14 w-full items-center gap-3 rounded-xl border-2 border-line px-4 text-left text-xl"
                  >
                    <span aria-hidden="true">{c.status !== "learning" ? "⭐" : c.started ? "✏️" : "🌱"}</span>
                    {c.title}
                    <span className="ml-auto text-base text-ink-soft">{c.status !== "learning" ? "익힘" : c.started ? "배우는 중" : "시작 전"}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <div className="mt-auto flex justify-center">
        <BigButton icon="▶" disabled={!first} onClick={() => first && router.push(cardHref(first))}>
          {first?.kind === "resume" ? "이어 하기" : "시작"}
        </BigButton>
      </div>
      <ChildNav current="home" together={together} />
    </main>
  );
}
