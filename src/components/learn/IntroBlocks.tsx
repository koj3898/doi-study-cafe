"use client";

import { ListenButton } from "@/components/ui/ListenButton";
import { MathText } from "@/components/ui/MathText";
import { VisualRenderer } from "@/components/visual/VisualRenderer";
import type { IntroBlock, PassageBlock } from "@/lib/content/types";

/** 지문 (T155 국어): 문단마다 번호와 듣기 버튼. 출처나 "공부를 위해 만든 이야기" 표시를 아래에 단다 */
export function Passage({ block }: { block: PassageBlock }) {
  return (
    <article aria-label={block.title ? `지문: ${block.title}` : "지문"} className="flex flex-col gap-4 rounded-2xl border-2 border-line bg-white p-5" data-testid="passage">
      {block.title && (
        <div className="flex items-start gap-3">
          <h2 className="flex-1 text-2xl font-bold">📄 {block.title}</h2>
          <ListenButton text={[block.title, ...block.paragraphs].join(" ")} />
        </div>
      )}
      <ol className="flex flex-col gap-4">
        {block.paragraphs.map((p, i) => (
          <li key={i} className="flex items-start gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-paper text-lg font-bold text-ink-soft" aria-label={`${i + 1}문단`}>
              {i + 1}
            </span>
            <MathText md={p} className="flex-1 text-xl leading-relaxed" />
            <ListenButton text={p} />
          </li>
        ))}
      </ol>
      {(block.made || block.source) && (
        <p className="text-base text-ink-soft">
          {block.made && "✏️ 공부를 위해 만든 이야기예요."}
          {block.made && block.source && " "}
          {block.source && <>출처: {block.source}</>}
        </p>
      )}
    </article>
  );
}

/** 단계 안내 블록: 글(듣기 버튼), 시각 도구, 지문 */
export function IntroBlocks({ blocks }: { blocks: IntroBlock[] }) {
  return (
    <div className="flex flex-col gap-5">
      {blocks.map((b, i) =>
        b.type === "text" ? (
          <div key={i} className="flex items-start gap-3">
            <MathText md={b.md} className="flex-1 text-xl" />
            <ListenButton text={b.md} />
          </div>
        ) : b.type === "passage" ? (
          <Passage key={i} block={b} />
        ) : (
          <VisualRenderer key={i} block={b} />
        ),
      )}
    </div>
  );
}
