import { WritingListView } from "@/components/writing/WritingListView";
import type { Writing } from "@/lib/writing/writings";
import sample from "../../../../content/meta/writing-sample.json";

/** 보호자 "글 모아 보기" 점검용 (T155). 예시 글은 content/meta/writing-sample.json (실제 아이 기록 아님) */
const SAMPLE: Writing[] = sample.writings;

export default function DevWritingPage() {
  return <WritingListView nickname="별명" writings={SAMPLE} backHref="/dev/ui" />;
}
