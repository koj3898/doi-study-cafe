import katex from "katex";
import "katex/dist/katex.min.css";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

function Tex({ tex, display }: { tex: string; display: boolean }) {
  const html = katex.renderToString(display ? tex : `\\displaystyle ${tex}`, { displayMode: display, throwOnError: false });
  return display ? <div dangerouslySetInnerHTML={{ __html: html }} /> : <span dangerouslySetInnerHTML={{ __html: html }} />;
}

/**
 * 마크다운 + 수식($...$, $$...$$)을 보여 준다. 콘텐츠 JSON의 md/prompt 표시용.
 * 표(| --- |)와 ~~취소선~~도 그린다(T264, remark-gfm). 한글 글의 "~하다" 같은 물결표 하나는 취소선으로 읽지 않는다.
 * 아이 화면에서 밖으로 나가지 않게 링크는 글자로만 보여 준다.
 */
export function MathText({ md, className = "" }: { md: string; className?: string }) {
  return (
    <div className={`[&_p]:my-1 [&_strong]:text-brand-dark [&_.katex]:text-[1.15em] ${className}`}>
      <ReactMarkdown
        remarkPlugins={[[remarkGfm, { singleTilde: false }], remarkMath]}
        components={{
          code({ className: cls, children }) {
            const tex = String(children);
            if (cls?.includes("math-display")) return <Tex tex={tex} display />;
            if (cls?.includes("math-inline")) return <Tex tex={tex} display={false} />;
            return <code className={cls}>{children}</code>;
          },
          pre({ children }) {
            return <>{children}</>;
          },
          table({ children }) {
            return (
              <div className="my-3 overflow-x-auto" data-testid="md-table">
                <table className="border-collapse text-left">{children}</table>
              </div>
            );
          },
          th({ children }) {
            return <th className="border-2 border-line bg-retry-soft px-3 py-2 font-bold">{children}</th>;
          },
          td({ children }) {
            return <td className="border-2 border-line px-3 py-2">{children}</td>;
          },
          a({ children }) {
            return <span>{children}</span>;
          },
        }}
      >
        {md}
      </ReactMarkdown>
    </div>
  );
}
