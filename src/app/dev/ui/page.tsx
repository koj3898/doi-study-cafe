import { BigButton } from "@/components/ui/BigButton";
import { Card } from "@/components/ui/Card";
import { FEEDBACK_TEXT, FeedbackBubble } from "@/components/ui/FeedbackBubble";
import { ListenButton, ReadModeProvider } from "@/components/ui/ListenButton";
import { MathText } from "@/components/ui/MathText";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { StageStepper } from "@/components/ui/StageStepper";
import type { FeedbackKey } from "@/lib/engine/grade";
import { VisualRenderer } from "@/components/visual/VisualRenderer";
import { loadNode } from "@/lib/content/loader";
import type { PassageBlock, VisualBlock } from "@/lib/content/types";
import { FractionDemo } from "./FractionDemo";
import { SignedDemo } from "./SignedDemo";
import { ScienceDemo } from "./ScienceDemo";
import scienceSample from "../../../../content/meta/science-ui-sample.json";
import koreanSample from "../../../../content/meta/korean-ui-sample.json";
import englishSample from "../../../../content/meta/english-ui-sample.json";
import { IntroBlocks } from "@/components/learn/IntroBlocks";
import { SCIENCE_STAGE_ORDER, type Problem } from "@/lib/content/types";

export const metadata = { title: "UI 견본 | DOI STUDY CAFE" };

const sampleMd = "$\\frac{6}{8}$ 을 분수 막대로 나타냈어. 두 조각씩 묶으면 **분모가 4인 분수**로 어떻게 쓸 수 있을까?";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-2xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

export default function UiGallery() {
  const node = loadNode("m.e5.frac.simplify");
  // 부호 있는 답 견본은 콘텐츠의 실제 문제를 쓴다(화면 코드에 정답을 두지 않음).
  const signedNumber = loadNode("m.m1.int.add-sub").stages.concept.problems.find((p) => p.id === "c3")!;
  const signedFraction = loadNode("m.m1.int.mul-div").stages.principle.problems.find((p) => p.id === "p2")!;
  const nodeVisuals: VisualBlock[] = [
    ...node.stages.concept.intro.filter((b): b is VisualBlock => b.type === "visual"),
    ...node.stages.concept.problems.flatMap((p) => (p.visual ? [p.visual] : [])),
  ];
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-10 p-8">
      <h1 className="text-3xl font-bold">공통 UI 견본</h1>

      <Section title="영역 색">
        <div className="grid grid-cols-4 gap-4">
          {[
            ["수와 연산", "bg-number"],
            ["변화와 관계", "bg-change"],
            ["도형과 측정", "bg-geometry"],
            ["자료와 가능성", "bg-data"],
          ].map(([label, bg]) => (
            <div key={label} className={`${bg} rounded-2xl p-4 text-center font-semibold text-white`}>{label}</div>
          ))}
        </div>
      </Section>

      <Section title="단계 표시 (StageStepper)">
        <StageStepper current="reallife" passed={["concept", "principle"]} />
      </Section>

      <Section title="주 행동 버튼 (BigButton)">
        <div className="flex gap-4">
          <BigButton icon="▶">시작</BigButton>
          <BigButton disabled>확인</BigButton>
        </div>
      </Section>

      <Section title="지문 (MathText + ListenButton)">
        <Card className="flex items-start gap-4">
          <MathText md={sampleMd} className="flex-1 text-xl" />
          <ListenButton text={sampleMd} />
        </Card>
      </Section>

      <Section title="분수 입력 (FractionInput)">
        <Card>
          <FractionDemo />
        </Card>
      </Section>

      <Section title="부호 있는 답 입력 (T41)">
        <Card>
          <SignedDemo numberProblem={signedNumber} fractionProblem={signedFraction} />
        </Card>
      </Section>

      <Section title="피드백 (FeedbackBubble)">
        <div className="grid grid-cols-2 gap-3">
          {(Object.keys(FEEDBACK_TEXT) as FeedbackKey[]).map((k) => (
            <FeedbackBubble key={k} feedbackKey={k} />
          ))}
        </div>
      </Section>

      <Section title="시각 도구: 분수 막대 (묶기)">
        <Card data-testid="demo-fraction-bar">
          <VisualRenderer block={{ type: "visual", tool: "fraction-bar", config: { bars: [[6, 8], [3, 4]], groupable: true, interactive: true } }} />
        </Card>
      </Section>

      <Section title="시각 도구: 수직선 (끌어 놓기)">
        <Card data-testid="demo-number-line">
          <VisualRenderer block={{ type: "visual", tool: "number-line", config: { min: 0, max: 2, divisions: 4, marks: [[3, 4]], draggable: true } }} />
        </Card>
      </Section>

      <Section title="시각 도구: 넓이 모형 (겹쳐 보기)">
        <Card data-testid="demo-area-model">
          <VisualRenderer block={{ type: "visual", tool: "area-model", config: { rows: 3, cols: 4, shadedRows: 2, shadedCols: 3, overlay: { rows: 3, cols: 2 }, interactive: true } }} />
        </Card>
        <Card data-testid="demo-area-plain">
          <VisualRenderer block={{ type: "visual", tool: "area-model", config: { rows: 3, cols: 4 } }} />
        </Card>
      </Section>

      <Section title="시각 도구: 모눈 도형 (대칭)">
        <Card data-testid="demo-grid-figure">
          <VisualRenderer block={{ type: "visual", tool: "grid-figure", config: { rows: 4, cols: 6, cells: [[0, 2], [1, 1], [1, 2], [2, 2]], axes: [{ dir: "vertical", at: 3 }], interactive: true } }} />
        </Card>
      </Section>

      <Section title="시각 도구: 모눈 도형 (전개도)">
        <Card data-testid="demo-grid-net">
          <VisualRenderer block={{ type: "visual", tool: "grid-figure", config: { rows: 3, cols: 4, cells: [[0, 1], [1, 0], [1, 1], [1, 2], [1, 3], [2, 1]], labels: [[0, 1, "1"], [1, 0, "2"], [1, 1, "3"], [1, 2, "4"], [1, 3, "5"], [2, 1, "6"]] } }} />
        </Card>
      </Section>

      <Section title="시각 도구: 띠그래프·원그래프">
        <Card data-testid="demo-percent-band">
          <VisualRenderer block={{ type: "visual", tool: "percent-graph", config: { kind: "band", ticks: true, items: [{ label: "운동", percent: 40 }, { label: "독서", percent: 25 }, { label: "게임", percent: 20 }, { label: "기타", percent: 15, show: false }] } }} />
        </Card>
        <Card data-testid="demo-percent-circle">
          <VisualRenderer block={{ type: "visual", tool: "percent-graph", config: { kind: "circle", ticks: true, items: [{ label: "사과", percent: 35 }, { label: "배", percent: 30 }, { label: "귤", percent: 20 }, { label: "포도", percent: 15 }] } }} />
        </Card>
      </Section>

      <Section title="시각 도구: 좌표평면 (T44)">
        <Card data-testid="demo-coord-plane">
          <VisualRenderer block={{ type: "visual", tool: "coord-plane", config: { xMin: -5, xMax: 5, yMin: -5, yMax: 5, points: [{ x: 2, y: 3, label: "A" }, { x: -3, y: -1, label: "B" }], curves: [{ kind: "inverse", a: 4 }] } }} />
        </Card>
        <Card data-testid="demo-coord-life">
          <VisualRenderer block={{ type: "visual", tool: "coord-plane", config: { xMin: 0, xMax: 60, yMin: 0, yMax: 3000, xStep: 10, yStep: 500, xLabel: "시간(분)", yLabel: "거리(m)", polylines: [{ points: [[0, 0], [20, 1500], [30, 1500], [60, 3000]] }] } }} />
        </Card>
        <Card data-testid="demo-coord-figure">
          <VisualRenderer block={{ type: "visual", tool: "coord-plane", config: { xMin: 0, xMax: 10, yMin: 0, yMax: 6, grid: false, axes: false, polylines: [{ points: [[0, 1], [10, 5]] }, { points: [[1, 5], [9, 1]] }], points: [{ x: 5, y: 3, label: "O" }], texts: [{ x: 8, y: 3.3, text: "40°" }] } }} />
        </Card>
      </Section>

      <Section title="과학 (T113·T116): 6단계 표시줄, 결과표, 순서·짝 맞추기, 장면 그림">
        <Card data-testid="science-stepper">
          <StageStepper current="reallife" passed={["concept", "principle"]} order={SCIENCE_STAGE_ORDER} subject="science" />
        </Card>
        <Card data-testid="demo-data-table">
          <VisualRenderer block={scienceSample.table as VisualBlock} />
        </Card>
        <Card>
          <ScienceDemo problems={[scienceSample.order, scienceSample.match] as Problem[]} />
        </Card>
        <Card data-testid="demo-science-scene">
          <VisualRenderer block={scienceSample.scene as VisualBlock} />
        </Card>
      </Section>

      <Section title="국어 (T155): 단계 표시줄, 지문, 짧은 답·근거 고르기·긴 글">
        <Card data-testid="korean-stepper">
          <StageStepper current="reallife" passed={["concept", "principle"]} order={SCIENCE_STAGE_ORDER} subject="korean" />
        </Card>
        <Card data-testid="korean-theme-stepper">
          <StageStepper current="apply" passed={["concept", "principle", "reallife"]} order={SCIENCE_STAGE_ORDER} subject="korean" kind="theme" />
        </Card>
        <Card data-testid="demo-passage">
          <IntroBlocks blocks={[koreanSample.passage as PassageBlock]} />
        </Card>
        <Card>
          <ScienceDemo prefix="korean" problems={[koreanSample.text, koreanSample.highlight, koreanSample.essay] as Problem[]} />
        </Card>
      </Section>

      <Section title="영어 (T200): 단계 표시줄, 지문·단어 상자, 듣고 고르기·받아쓰기·문장 만들기·따라 말하기">
        <ReadModeProvider subject="english">
          <Card data-testid="english-stepper">
            <StageStepper current="reallife" passed={["concept", "principle"]} order={SCIENCE_STAGE_ORDER} subject="english" />
          </Card>
          <Card data-testid="english-theme-stepper">
            <StageStepper current="apply" passed={["concept", "principle", "reallife"]} order={SCIENCE_STAGE_ORDER} subject="english" kind="theme" />
          </Card>
          <Card data-testid="demo-english-passage">
            <IntroBlocks blocks={[englishSample.passage as PassageBlock]} />
          </Card>
          <Card>
            <ScienceDemo prefix="english" problems={[englishSample.listen, englishSample.dictation, englishSample.sentence, englishSample.speak] as Problem[]} />
          </Card>
        </ReadModeProvider>
      </Section>

      <Section title="예시 노드(약분)의 시각 자료 그대로">
        {nodeVisuals.map((block, i) => (
          <Card key={i}>
            <VisualRenderer block={block} />
          </Card>
        ))}
      </Section>

      <Section title="진행 막대 (ProgressBar)">
        <ProgressBar value={65} label="약분 숙달도" />
        <ProgressBar value={2} max={3} label="오늘 할 일" color="var(--color-geometry)" />
      </Section>
    </main>
  );
}
