import katex from "katex";
import "katex/dist/katex.min.css";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";

function Tex({ tex, display }: { tex: string; display: boolean }) {
  const html = katex.renderToString(display ? tex : `\\displaystyle ${tex}`, { displayMode: display, throwOnError: false });
  return display ? <div dangerouslySetInnerHTML={{ __html: html }} /> : <span dangerouslySetInnerHTML={{ __html: html }} />;
}

/** 마크다운 + 수식($...$, $$...$$)을 보여 준다. 콘텐츠 JSON의 md/prompt 표시용. */
export function MathText({ md, className = "" }: { md: string; className?: string }) {
  return (
    <div className={`[&_p]:my-1 [&_strong]:text-brand-dark [&_.katex]:text-[1.15em] ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkMath]}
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
        }}
      >
        {md}
      </ReactMarkdown>
    </div>
  );
}
