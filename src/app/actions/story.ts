"use server";

import { getCurrentProfile } from "@/lib/auth/session";
import { loadAllNodes } from "@/lib/content/loader";
import { createServiceClient } from "@/lib/db/server";
import type { Response } from "@/lib/engine/grade";
import { acceptableDay } from "@/lib/english/daily";
import { STORY_TEST_ID, scoreStory, storyDoneOn, type StoryResult } from "@/lib/english/story";
import { loadStoryBook } from "@/lib/english/story-content";
import { loadStoryState } from "@/lib/english/story-server";

export type StorySubmit = { status: "locked" } | { status: "done"; result: StoryResult };

/**
 * 매일 3분 영어 이야기 답 제출 (T249): 서버가 이야기 id 로 문제를 찾아 채점 엔진으로 채점한다.
 * 그날 처음 낸 답만 저장한다(다시 낸 답은 채점만). 오늘·어제가 아닌 날짜는 받지 않는다. 포인트·차감 없음.
 */
export async function submitStory(day: string, storyId: string, response: Response | undefined): Promise<StorySubmit> {
  const me = await getCurrentProfile();
  if (!me || me.profile.role !== "child" || !acceptableDay(day, new Date()) || typeof storyId !== "string") return { status: "locked" };
  const story = loadStoryBook().stories.find((s) => s.id === storyId);
  if (!story) return { status: "locked" };
  const result = scoreStory(story, response);
  const state = await loadStoryState(me.client, me.profile.id, loadAllNodes());
  if (!storyDoneOn(state.rows, day)) {
    const { error } = await createServiceClient()
      .from("unit_test_results")
      .insert({
        child_id: me.profile.id,
        test_id: STORY_TEST_ID,
        round: 1,
        score: result.correct ? 100 : 0,
        correct: result.correct ? 1 : 0,
        items: [{ id: story.question.id, story: story.id, day, level: "basic", correct: result.correct, answered: response !== undefined, response: response ?? null }],
      });
    if (error) return { status: "locked" };
  }
  return { status: "done", result };
}
