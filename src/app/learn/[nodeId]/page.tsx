import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FreshOnPush } from "@/components/nav/FreshOnPush";
import { LearnWithStore } from "@/components/learn/LearnWithStore";
import { loadFeedbackText } from "@/lib/content/feedback";
import { loadLearnableNodes, loadNode } from "@/lib/content/loader";

export function generateStaticParams() {
  // 고전 서재 작품(T197)도 같은 학습 화면에서 연다
  return loadLearnableNodes().map((n) => ({ nodeId: n.id }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[nodeId]">) {
  const { nodeId } = await params;
  try {
    return { title: `${loadNode(nodeId).title} | DOI STUDY CAFE` };
  } catch {
    return { title: "DOI STUDY CAFE" };
  }
}

export default async function LearnPage({ params }: PageProps<"/learn/[nodeId]">) {
  const { nodeId } = await params;
  let node;
  try {
    node = loadNode(nodeId);
  } catch {
    notFound();
  }
  return (
    <Suspense fallback={<main className="flex flex-1 items-center justify-center text-2xl">불러오는 중…</main>}>
      <FreshOnPush>
        <LearnWithStore node={node} feedbackText={loadFeedbackText()} catalog={loadLearnableNodes().map((n) => ({ id: n.id, title: n.title }))} />
      </FreshOnPush>
    </Suspense>
  );
}
