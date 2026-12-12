import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LearnWithStore } from "@/components/learn/LearnWithStore";
import { loadFeedbackText } from "@/lib/content/feedback";
import { loadAllNodes, loadNode } from "@/lib/content/loader";

export function generateStaticParams() {
  return loadAllNodes().map((n) => ({ nodeId: n.id }));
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
      <LearnWithStore node={node} feedbackText={loadFeedbackText()} catalog={loadAllNodes().map((n) => ({ id: n.id, title: n.title }))} />
    </Suspense>
  );
}
