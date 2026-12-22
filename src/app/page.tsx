import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { Suspense } from "react";
import { HomeScreen } from "@/components/home/HomeScreen";
import { levelUpText } from "@/lib/assess/feedback";
import { adaptiveFor, snapshotLevels } from "@/lib/assess/server";
import { getCurrentProfile } from "@/lib/auth/session";
import { loadFeedbackText } from "@/lib/content/feedback";
import { loadAllNodes, loadExtraNodes, loadIssueNodes, loadLibraryNodes } from "@/lib/content/loader";
import { SCOPE_COOKIE, scopeFromCookie, scopeFromQuery } from "@/lib/content/scope";
import { isSupabaseConfigured } from "@/lib/db/env";
import { createServiceClient } from "@/lib/db/server";
import { loadProgress } from "@/lib/progress/supabase-store";
import { loadPhonicsCheck } from "@/lib/english/phonics-content";
import { loadPhonicsState } from "@/lib/english/phonics-server";
import { dailyCardInfo, loadDailyState } from "@/lib/english/daily-server";
import { storyCardInfo } from "@/lib/english/story";
import { loadStoryBook } from "@/lib/english/story-content";
import { loadStoryState } from "@/lib/english/story-server";
import { loadMileage } from "@/lib/english/mileage-server";
import { loadPenpalRows } from "@/lib/english/penpal-server";
import { englishCheckCard, englishDailyCard, englishDialogueCard, englishDiaryCard, englishMileageCard, englishPenpalCard, englishStemCard, englishStoryCard, englishLibraryCard, englishNewsCard, issueCard, libraryCard } from "@/lib/home/cards";
import { issueBundles } from "@/lib/issues/monthly";
import { guestHomeData, loadHomeData } from "@/lib/home/data";
import { loadRewardStatus, syncRewards } from "@/lib/rewards/server";
import { awardTeamBadge, hasTogether, loadTogether } from "@/lib/together/server";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<main className="flex flex-1 items-center justify-center text-2xl">불러오는 중…</main>}>
      <HomeLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function HomeLoader({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  await connection(); // 오늘 날짜로 추천을 계산하므로 요청 시점에 그린다
  const nodes = loadAllNodes();
  // 고른 과목·학교급 (T112): 주소 → 이 기기의 쿠키 → (없으면) 지금 배우는 곳
  const requested = [scopeFromQuery(await searchParams), scopeFromCookie((await cookies()).get(SCOPE_COOKIE)?.value)];
  if (!isSupabaseConfigured()) return <HomeScreen data={guestHomeData(nodes, new Date(), requested)} />;

  const me = await getCurrentProfile();
  if (!me) redirect("/login");
  if (me.profile.role === "parent") redirect("/parent");
  // 학습 레벨을 하루 한 줄 기록하고(올랐으면 축하), 그 레벨로 오늘의 추천을 맞춘다.
  // 기록 표가 아직 없으면(운영 DB 적용 전) 기록 없이 판정만 한다
  const admin = createServiceClient();
  const snap = await snapshotLevels(admin, me.profile.id, nodes).catch((e: unknown) => {
    console.error("학습 레벨 기록 실패", e);
    return null;
  });
  const adaptive = snap ?? (await adaptiveFor(me.client, me.profile.id, nodes).catch(() => null));
  const data = await loadHomeData(me.client, me.profile, nodes, new Date(), adaptive ? { level: adaptive.level, auto: adaptive.settings.autoAdjust, newCount: adaptive.newCount } : undefined, requested);
  await syncRewards(admin, me.profile.id, [...nodes, ...loadExtraNodes()]); // 놓친 포인트(익힘 등)를 채운다 (고전 서재 T197·생각거리 T198 포함)
  const together = await hasTogether(me.client);
  // 같이 도전 화면을 안 열어도 이번 주·지난주 팀 목표 배지를 놓치지 않게 한다
  if (together) await awardTeamBadge(admin, me.profile.id, await loadTogether(me.client));
  const status = await loadRewardStatus(me.client, me.profile.id);
  // 영어 탭이면 소리·철자 진단·보충 카드 안내 (T243)
  const onEnglish = data.scope?.current.subject === "english";
  const englishCheck = onEnglish ? englishCheckCard(await loadPhonicsState(me.client, me.profile.id, loadPhonicsCheck())) : undefined;
  // 영어 탭이면 오늘의 영어 5분 (T242)
  const englishDaily = onEnglish ? englishDailyCard(dailyCardInfo(await loadDailyState(me.client, me.profile.id, nodes), nodes, new Date())) : undefined;
  // 영어 탭이면 상황 대화 (T246)
  const englishDialogue = onEnglish ? englishDialogueCard() : undefined;
  // 영어 탭이면 매일 3분 영어 이야기 (T249)
  const storyState = onEnglish ? await loadStoryState(me.client, me.profile.id, nodes) : undefined;
  const englishStory = storyState ? englishStoryCard(storyCardInfo(loadStoryBook(), storyState.level, storyState.rows, new Date())) : undefined;
  // 영어 탭이면 읽은 단어 마일리지 (T250)
  const englishMileage = storyState ? englishMileageCard(await loadMileage(me.client, me.profile.id, [...nodes, ...loadExtraNodes()], storyState.rows, loadStoryBook())) : undefined;
  // 영어 탭이면 가상 펜팔 (T251)
  const englishPenpal = onEnglish ? englishPenpalCard((await loadPenpalRows(me.client, me.profile.id)).length) : undefined;
  // 영어 탭이면 저장하지 않는 한 줄 영어 일기 (T247)
  const englishDiary = onEnglish ? englishDiaryCard : undefined;
  // 영어 탭이면 이미 배운 수학·과학을 영어로 다시 만나기 (T248)
  const englishStem = onEnglish ? englishStemCard : undefined;
  // 영어 탭이면 영어 서재 카드 (T244)
  const englishLibrary = onEnglish ? await libraryCardFor("english", me.client, me.profile.id) : undefined;
  // 영어 탭이면 이달의 영어 뉴스 카드 (T245)
  const englishNews = onEnglish ? englishNewsCard(issueBundles(loadIssueNodes().filter((n) => n.subject === "english"), new Date())[0]?.label) : undefined;
  // 국어 탭이면 고전 서재 카드 (T197)
  const onKorean = data.scope?.current.subject === "korean";
  const koreanLibrary = onKorean ? await libraryCardFor("korean", me.client, me.profile.id) : undefined;
  // 국어 탭이면 이달의 생각거리 카드 (T198)
  const koreanIssue = onKorean ? issueCard(issueBundles(loadIssueNodes().filter((n) => n.subject === "korean"), new Date())[0]?.label) : undefined;
  const text = loadFeedbackText();
  const levelUp = snap?.change === "up" ? levelUpText(text, snap.level) : undefined;
  const suggestion = snap?.change === "down" ? text.levelDownSuggest : undefined;
  return (
    <HomeScreen
      data={{ ...data, reward: { level: status.level, available: status.available }, ...(englishCheck ? { englishCheck } : {}), ...(englishDaily ? { englishDaily } : {}), ...(englishDialogue ? { englishDialogue } : {}), ...(englishStory ? { englishStory } : {}), ...(englishMileage ? { englishMileage } : {}), ...(englishPenpal ? { englishPenpal } : {}), ...(englishDiary ? { englishDiary } : {}), ...(englishStem ? { englishStem } : {}), ...(englishLibrary ? { englishLibrary } : {}), ...(englishNews ? { englishNews } : {}), ...(koreanLibrary ? { koreanLibrary } : {}), ...(koreanIssue ? { koreanIssue } : {}), ...(levelUp ? { levelUp } : {}), ...(suggestion ? { suggestion } : {}) }}
      together={together}
    />
  );
}

/** 과목별 서재 카드: 국어 고전 서재(T197)·영어 서재(T244). 다 읽은 책 수를 함께 보여 준다 */
async function libraryCardFor(subject: "korean" | "english", client: Parameters<typeof loadProgress>[0]["client"], childId: string) {
  const books = loadLibraryNodes().filter((b) => b.subject === subject);
  const ids = new Set(books.map((b) => b.id));
  const progress = await loadProgress({ client, childId }).catch(() => []);
  const done = progress.filter((p) => ids.has(p.nodeId) && (p.status === "mastered" || p.status === "review")).length;
  return subject === "english" ? englishLibraryCard(books.length, done) : libraryCard(books.length, done);
}
