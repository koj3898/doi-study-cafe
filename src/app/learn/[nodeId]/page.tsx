import { notFound } from "next/navigation";
import { LearnWithStore } from "@/components/learn/LearnWithStore";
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
  return <LearnWithStore node={node} />;
}
