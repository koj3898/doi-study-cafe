"use client";

import { StorySession } from "@/components/english/StorySession";
import { publicStory, scoreStory, type Story, type StoryLevel } from "@/lib/english/story";

/** 화면 점검용: 서버 대신 이 자리에서 채점한다 (기록 없음) */
export function DevStory({ day, story, level }: { day: string; story: Story; level: StoryLevel }) {
  return (
    <StorySession
      key={story.id}
      day={day}
      story={publicStory(story)}
      level={level}
      levelHrefBase={`/dev/english-story?day=${day}&level=`}
      exitHref="/dev/english-story"
      submit={async (_day, _id, response) => ({ status: "done", result: scoreStory(story, response) })}
    />
  );
}
