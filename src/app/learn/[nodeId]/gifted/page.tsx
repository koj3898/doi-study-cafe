import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FreshOnPush } from "@/components/nav/FreshOnPush";
import { GiftedWithStore } from "@/components/gifted/GiftedWithStore";
import { loadAllNodes } from "@/lib/content/loader";

export function generateStaticParams() {
  return loadAllNodes()
    .filter((n) => n.gifted)
    .map((n) => ({ nodeId: n.id }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[nodeId]/gifted">) {
  const { nodeId } = await params;
  const node = loadAllNodes().find((n) => n.id === nodeId);
  return { title: node ? `${node.title} 영재 심화 | DOI STUDY CAFE` : "DOI STUDY CAFE" };
}

export default async function GiftedPage({ params }: PageProps<"/learn/[nodeId]/gifted">) {
  const { nodeId } = await params;
  const nodes = loadAllNodes();
  const node = nodes.find((n) => n.id === nodeId);
  if (!node?.gifted) notFound();
  const titles = Object.fromEntries(nodes.map((n) => [n.id, n.title]));
  return (
    <Suspense fallback={<main className="flex flex-1 items-center justify-center text-2xl">불러오는 중…</main>}>
      <FreshOnPush>
        <GiftedWithStore node={node} titles={titles} />
      </FreshOnPush>
    </Suspense>
  );
}
