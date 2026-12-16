import { WritingListView } from "@/components/writing/WritingListView";
import type { Writing } from "@/lib/writing/writings";

/** 보호자 "글 모아 보기" 점검용 (T155, 예시 글, 실제 아이 기록 아님) */
const SAMPLE: Writing[] = [
  {
    nodeId: "k.sample.theme",
    nodeTitle: "용돈은 어떻게 쓰면 좋을까?",
    stageLabel: "반대편 생각",
    prompt: "다 써도 된다고 생각하는 사람은 어떤 까닭을 들까? 그 까닭에 대한 내 대답도 써 봐.",
    text: "다 써도 된다는 사람은 지금 필요한 것을 사는 것도 중요하다고 말할 것 같다.\n하지만 나는 갑자기 필요한 일이 생길 수 있어서 조금은 모아 두는 게 좋다고 대답하고 싶다.",
    chars: 88,
    checked: ["반대 입장의 까닭을 썼다", "그 까닭에 대한 내 대답을 썼다"],
    rubricTotal: 3,
    createdAt: "2027-03-10T01:30:00.000Z",
  },
  {
    nodeId: "k.sample.theme",
    nodeTitle: "용돈은 어떻게 쓰면 좋을까?",
    stageLabel: "내 생각 쓰기",
    prompt: "용돈은 받는 대로 다 써도 될까, 일부는 꼭 모아야 할까? 내 생각과 까닭을 써 봐.",
    text: "나는 용돈의 일부는 꼭 모아야 한다고 생각한다. 왜냐하면 사고 싶은 큰 물건이 생겼을 때 모은 돈으로 살 수 있기 때문이다.",
    chars: 66,
    checked: ["내 생각이 첫 문장에 드러난다"],
    rubricTotal: 3,
    createdAt: "2027-03-10T01:20:00.000Z",
  },
];

export default function DevWritingPage() {
  return <WritingListView nickname="별명" writings={SAMPLE} backHref="/dev/ui" />;
}
