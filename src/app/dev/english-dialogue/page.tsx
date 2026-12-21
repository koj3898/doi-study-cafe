import { DialogueSession } from "@/components/english/DialogueSession";
import { dialogueFor, dialoguesFor } from "@/lib/english/dialogue";
import { loadDialogueBook } from "@/lib/english/dialogue-content";

export const metadata = { title: "상황 영어 대화 점검 | DOI STUDY CAFE" };

export default function DevDialoguePage() {
  const book = loadDialogueBook();
  const dialogue = dialogueFor(book, "e5", undefined);
  return <DialogueSession dialogue={dialogue} choices={dialoguesFor(book, "e5")} baseHref="/dev/english-dialogue?id=" exitHref="/dev/english-dialogue" />;
}
