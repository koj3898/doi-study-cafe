"use client";

import { useEffect, useState } from "react";
import { FractionInput } from "@/components/ui/FractionInput";
import { SignButton } from "@/components/ui/SignButton";
import { MathText } from "@/components/ui/MathText";
import { SpeakAnswer } from "@/components/speech/SpeakAnswer";
import { ProblemAudio } from "@/components/speech/ProblemAudio";
import { useReadMode } from "@/components/ui/ListenButton";
import { choiceSpeech, hasSpeech, speakParts, speechParts } from "@/lib/speech/speak";
import { matchDisplay, orderDisplay } from "@/lib/learn/shuffle";
import type { Fraction, Problem } from "@/lib/content/types";
import { ESSAY_MAX_CHARS, essayLength, type Response } from "@/lib/engine/grade";

type Props = {
  problem: Problem;
  disabled: boolean;
  onChange: (response: Response) => void;
  /** 영어 화면에서 고른 영어 보기·단어 카드를 소리로 읽어 줄지 (T262). 소리·철자 진단처럼 읽으면 답이 드러나는 곳은 false */
  readAloud?: boolean;
};

const keepText = (t: string) => t;

/** 영어 과목 화면(섞어 읽기)에서만, 고른 영어를 영어 목소리로 읽는다 (T262) */
function useSpeakEnglish(enabled: boolean) {
  const on = useReadMode() === "mixed" && enabled;
  // 목소리 목록을 미리 불러 둔다 (크롬 등은 늦게 채운다). 화면의 듣기 버튼이 멈추기를 맡으므로 여기서는 멈추지 않는다
  useEffect(() => {
    if (on && hasSpeech()) void window.speechSynthesis.getVoices();
  }, [on]);
  return (text: string | null) => {
    if (on && text) speakParts(speechParts(text, "en", keepText));
  };
}

/** 문제 종류에 맞는 입력 도구. 문제 문장은 콘텐츠에서만 가져온다. 영어 듣기 문제(T200)는 위에 듣기 버튼을 둔다 */
export function AnswerInput(props: Props) {
  if (!props.problem.audio) return <AnswerField {...props} />;
  return (
    <div className="flex flex-col gap-4">
      <ProblemAudio audio={props.problem.audio} />
      <AnswerField {...props} />
    </div>
  );
}

function AnswerField({ problem, disabled, onChange, readAloud = true }: Props) {
  const { answer } = problem;
  switch (answer.kind) {
    case "fraction":
      return answer.mixed ? (
        <FractionInput mixed signed={answer.signed} disabled={disabled} onChange={(value, mixed) => onChange({ kind: "fraction", value, mixed })} />
      ) : (
        <FractionInput signed={answer.signed} disabled={disabled} onChange={(value) => onChange({ kind: "fraction", value })} />
      );
    case "rule":
      return <FractionInput disabled={disabled} onChange={(value) => onChange({ kind: "fraction", value })} />;
    case "number":
      return answer.signed ? <SignedNumberAnswer disabled={disabled} onChange={onChange} /> : <NumberAnswer disabled={disabled} onChange={onChange} />;
    case "choice":
      return <ChoiceAnswer options={answer.options} multiple={answer.correct.length > 1} audio={problem.audio} readAloud={readAloud} disabled={disabled} onChange={onChange} />;
    case "fraction-set":
      return <FractionSetAnswer disabled={disabled} onChange={onChange} />;
    case "number-set":
      return <NumberSetAnswer disabled={disabled} onChange={onChange} />;
    case "self-check":
      return <SelfCheckAnswer rubric={answer.rubric} disabled={disabled} onChange={onChange} />;
    case "order":
      return answer.sentence ? (
        <SentenceAnswer words={answer.items} shown={orderDisplay(answer)} readAloud={readAloud} disabled={disabled} onChange={onChange} />
      ) : (
        <OrderAnswer items={answer.items} shown={orderDisplay(answer)} readAloud={readAloud} disabled={disabled} onChange={onChange} />
      );
    case "match":
      return <MatchAnswer left={answer.left} right={answer.right} shown={matchDisplay(answer)} disabled={disabled} onChange={onChange} />;
    case "text":
      return <TextAnswer english={answer.lang === "en"} disabled={disabled} onChange={onChange} />;
    case "speak":
      return <SpeakAnswer text={answer.text} disabled={disabled} onChange={onChange} />;
    case "highlight":
      return <HighlightAnswer sentences={answer.sentences} disabled={disabled} onChange={onChange} />;
    case "essay":
      return <EssayAnswer minChars={answer.minChars} maxChars={answer.maxChars ?? ESSAY_MAX_CHARS} rubric={answer.rubric} frame={answer.frame} disabled={disabled} onChange={onChange} />;
  }
}

/** 짧은 답 (T155): 낱말이나 짧은 구절 한 줄. english 면 영어 받아쓰기 칸 (T200: 더 길게, 자동 고침 끔) */
function TextAnswer({ english = false, disabled, onChange }: { english?: boolean; disabled: boolean; onChange: (r: Response) => void }) {
  return (
    <input
      type="text"
      aria-label="답"
      lang={english ? "en" : undefined}
      disabled={disabled}
      autoComplete="off"
      autoCapitalize={english ? "off" : undefined}
      autoCorrect={english ? "off" : undefined}
      spellCheck={english ? false : undefined}
      maxLength={english ? 120 : 60}
      placeholder={english ? "영어로 써 봐 (Type here)" : "여기에 답을 써 봐"}
      className={`h-16 w-full rounded-xl border-2 border-line px-4 text-2xl font-bold ${english ? "max-w-2xl" : "max-w-md"}`}
      onChange={(e) => onChange({ kind: "text", value: e.target.value })}
    />
  );
}

/** 영어 문장 만들기 (T200): 단어 카드를 차례로 누르면 한 줄로 이어져 문장이 된다. 놓인 카드를 누르면 빠진다. 놓은 단어는 소리로 읽는다 (T262).
 * 남은 카드는 섞인 차례(shown, T338)로 보이고, 답은 원래 카드 번호로 보낸다 */
function SentenceAnswer({ words, shown, readAloud, disabled, onChange }: { words: string[]; shown: number[]; readAloud: boolean; disabled: boolean; onChange: (r: Response) => void }) {
  const [sequence, setSequence] = useState<number[]>([]);
  const say = useSpeakEnglish(readAloud);
  const update = (next: number[]) => {
    setSequence(next);
    onChange({ kind: "order", sequence: next });
  };
  const rest = shown.filter((i) => !sequence.includes(i));
  return (
    <div className="flex flex-col gap-4">
      <p className="text-lg text-ink-soft">단어를 차례대로 눌러 문장을 만들어 봐.</p>
      <div className="flex min-h-16 flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-brand bg-retry-soft p-3" role="group" aria-label="내가 만든 문장" lang="en">
        {sequence.length === 0 && <span className="text-xl text-ink-soft">여기에 문장이 만들어져요</span>}
        {sequence.map((i, k) => (
          <button
            key={i}
            type="button"
            disabled={disabled}
            aria-label={`${k + 1}번째 ${words[i]} 빼기`}
            onClick={() => update(sequence.filter((x) => x !== i))}
            className="flex min-h-12 min-w-12 items-center justify-center rounded-xl border-2 border-brand bg-white px-4 text-2xl font-semibold"
          >
            {words[i]}
          </button>
        ))}
      </div>
      {rest.length > 0 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="남은 단어" lang="en">
          {rest.map((i) => (
            <button
              key={i}
              type="button"
              disabled={disabled}
              aria-label={`${words[i]} 놓기`}
              onClick={() => {
                update([...sequence, i]);
                say(choiceSpeech(words[i], []));
              }}
              className="flex min-h-12 min-w-12 items-center justify-center rounded-xl border-2 border-line bg-white px-4 text-2xl"
            >
              {words[i]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** 근거 고르기 (T155): 근거가 되는 문장 카드를 누르면 형광펜처럼 칠해진다. 다시 누르면 지운다 */
function HighlightAnswer({ sentences, disabled, onChange }: { sentences: string[]; disabled: boolean; onChange: (r: Response) => void }) {
  const [selected, setSelected] = useState<number[]>([]);
  const toggle = (i: number) => {
    const next = selected.includes(i) ? selected.filter((x) => x !== i) : [...selected, i].sort((a, b) => a - b);
    setSelected(next);
    onChange({ kind: "highlight", selected: next });
  };
  return (
    <div className="flex flex-col gap-3">
      <p className="text-lg text-ink-soft">🖍️ 근거가 되는 문장을 눌러 칠해 봐. 다시 누르면 지워져.</p>
      <div className="flex flex-col gap-2" role="group" aria-label="문장 고르기">
        {sentences.map((text, i) => {
          const on = selected.includes(i);
          return (
            <button
              key={i}
              type="button"
              role="checkbox"
              aria-checked={on}
              aria-label={`문장 ${i + 1}: ${text}`}
              disabled={disabled}
              onClick={() => toggle(i)}
              className={`flex min-h-12 items-start gap-3 rounded-2xl border-2 px-4 py-3 text-left text-xl ${on ? "border-data bg-[#fff3b0] font-semibold" : "border-line bg-white"}`}
            >
              <span aria-hidden="true" className="shrink-0">{on ? "🖍️" : "▫️"}</span>
              <span className="flex-1">{text}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** 긴 글 (T155): 점수 없이 쓰고 스스로 점검한다. 글자 수를 보여 주고, 문장 틀이 있으면 위에 보인다 */
function EssayAnswer({
  minChars,
  maxChars,
  rubric,
  frame,
  disabled,
  onChange,
}: {
  minChars: number;
  maxChars: number;
  rubric: string[];
  frame?: string;
  disabled: boolean;
  onChange: (r: Response) => void;
}) {
  const [checked, setChecked] = useState<boolean[]>(rubric.map(() => false));
  const [text, setText] = useState("");
  const emit = (t: string, c: boolean[]) => onChange({ kind: "essay", text: t, checked: c });
  const len = essayLength(text);
  return (
    <div className="flex flex-col gap-3">
      <p className="text-lg text-ink-soft">🔒 이름·학교·사는 곳은 쓰지 않아요.</p>
      {frame && (
        <p className="rounded-xl bg-paper px-4 py-3 text-lg">
          <span aria-hidden="true">🧱 </span>문장 틀: <span className="font-semibold">{frame}</span>
        </p>
      )}
      <textarea
        aria-label="내 글"
        disabled={disabled}
        rows={8}
        maxLength={maxChars}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          emit(e.target.value, checked);
        }}
        placeholder="내 생각을 자유롭게 써 봐"
        className="w-full rounded-xl border-2 border-line p-4 text-xl leading-relaxed"
      />
      <p className={`text-lg ${len >= minChars ? "text-success" : "text-ink-soft"}`} aria-live="polite">
        {len >= minChars ? "✅" : "✏️"} {len}자 / {minChars}자 이상 써 보기
      </p>
      <p className="font-semibold">다 썼으면 스스로 확인해 봐</p>
      {rubric.map((item, i) => (
        <label key={i} className="flex min-h-12 items-center gap-3 text-lg">
          <input
            type="checkbox"
            disabled={disabled}
            checked={checked[i]}
            onChange={() => {
              const next = checked.map((v, j) => (j === i ? !v : v));
              setChecked(next);
              emit(text, next);
            }}
            className="size-7 accent-[var(--color-success)]"
          />
          <MathText md={item} className="flex-1" />
        </label>
      ))}
    </div>
  );
}

/** 순서 맞추기 (T113): 카드를 차례대로 누르면 위 줄에 번호와 함께 놓인다. 놓인 카드를 누르면 빠진다.
 * 남은 카드는 섞인 차례(shown, T338)로 보이고, 답은 원래 카드 번호로 보낸다 */
function OrderAnswer({ items, shown, readAloud, disabled, onChange }: { items: string[]; shown: number[]; readAloud: boolean; disabled: boolean; onChange: (r: Response) => void }) {
  const say = useSpeakEnglish(readAloud);
  const [sequence, setSequence] = useState<number[]>([]);
  const update = (next: number[]) => {
    setSequence(next);
    onChange({ kind: "order", sequence: next });
  };
  const rest = shown.filter((i) => !sequence.includes(i));
  return (
    <div className="flex flex-col gap-4">
      <p className="text-lg text-ink-soft">먼저 오는 것부터 차례대로 눌러 봐.</p>
      <ol className="flex flex-col gap-2" aria-label="내가 놓은 순서">
        {sequence.map((i, k) => (
          <li key={i}>
            <button
              type="button"
              disabled={disabled}
              aria-label={`${k + 1}번째 ${items[i]} 빼기`}
              onClick={() => update(sequence.filter((x) => x !== i))}
              className="flex min-h-12 w-full items-center gap-3 rounded-2xl border-2 border-brand bg-retry-soft px-4 text-left text-xl font-semibold"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand text-white">{k + 1}</span>
              <MathText md={items[i]} className="flex-1" />
            </button>
          </li>
        ))}
      </ol>
      {rest.length > 0 && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="group" aria-label="남은 카드">
          {rest.map((i) => (
            <button
              key={i}
              type="button"
              disabled={disabled}
              aria-label={`${items[i]} 놓기`}
              onClick={() => {
                update([...sequence, i]);
                say(choiceSpeech(items[i], []));
              }}
              className="flex min-h-12 items-center rounded-2xl border-2 border-line bg-white px-4 text-left text-xl"
            >
              <MathText md={items[i]} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** 짝 맞추기 (T113): 왼쪽 항목마다 알맞은 짝을 하나씩 고른다.
 * 오른쪽 보기는 섞인 차례(shown, T338)로 보이고, 답은 원래 보기 번호로 보낸다 */
function MatchAnswer({ left, right, shown, disabled, onChange }: { left: string[]; right: string[]; shown: number[]; disabled: boolean; onChange: (r: Response) => void }) {
  const [pairs, setPairs] = useState<number[]>(left.map(() => -1));
  const pick = (i: number, j: number) => {
    const next = pairs.map((v, k) => (k === i ? j : v));
    setPairs(next);
    onChange({ kind: "match", pairs: next });
  };
  return (
    <div className="flex flex-col gap-4">
      {left.map((l, i) => (
        <div key={i} className="flex flex-col gap-2">
          <MathText md={l} className="text-xl font-semibold" />
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={`${l}의 짝`}>
            {shown.map((j) => {
              const r = right[j];
              const on = pairs[i] === j;
              return (
                <button
                  key={j}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-label={`${l} - ${r}`}
                  disabled={disabled}
                  onClick={() => pick(i, j)}
                  className={`min-h-12 rounded-full border-2 px-4 text-lg ${on ? "border-brand bg-retry-soft font-semibold" : "border-line bg-white"}`}
                >
                  <MathText md={r} />
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

/** 수 하나 입력: "25,000"처럼 세 자리마다 쓴 쉼표는 빼고 읽는다. 소수점도 받는다. */
export function parseNumberInput(text: string): number | null {
  // 키보드에 따라 빼기표가 −(유니코드)로 들어온다 (T41)
  const v = text.trim().replace(/^[−–]/, "-");
  if (v === "") return null;
  const plain = /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(v) ? v.replace(/,/g, "") : v;
  const n = Number(plain);
  return Number.isFinite(n) ? n : null;
}

function NumberAnswer({ disabled, onChange }: { disabled: boolean; onChange: (r: Response) => void }) {
  return (
    <input
      type="text"
      inputMode="decimal"
      aria-label="답"
      disabled={disabled}
      className="h-16 w-48 rounded-xl border-2 border-line px-4 text-3xl font-bold"
      onChange={(e) => onChange({ kind: "number", value: parseNumberInput(e.target.value) })}
    />
  );
}

/** 부호 버튼 + 수 입력. 입력칸에 직접 − 를 써도 된다 (부호 버튼과 곱해진다). */
export function applySign(negative: boolean, value: number | null): number | null {
  if (value === null) return null;
  return negative ? -value : value;
}

function SignedNumberAnswer({ disabled, onChange }: { disabled: boolean; onChange: (r: Response) => void }) {
  const [negative, setNegative] = useState(false);
  const [text, setText] = useState("");
  const emit = (neg: boolean, t: string) => onChange({ kind: "number", value: applySign(neg, parseNumberInput(t)) });
  return (
    <div className="flex items-center gap-3">
      <SignButton
        negative={negative}
        disabled={disabled}
        onToggle={() => {
          setNegative(!negative);
          emit(!negative, text);
        }}
      />
      <input
        type="text"
        inputMode="decimal"
        aria-label="답"
        disabled={disabled}
        className="h-16 w-48 rounded-xl border-2 border-line px-4 text-3xl font-bold"
        onChange={(e) => {
          setText(e.target.value);
          emit(negative, e.target.value);
        }}
      />
    </div>
  );
}

/** "1, 2, 4" 처럼 쉼표나 띄어쓰기로 여러 수를 쓴다 */
export function parseNumberList(text: string): number[] | null {
  const parts = text.split(/[,\s]+/).filter(Boolean);
  if (parts.length === 0) return [];
  // 유니코드 빼기표(−, –)도 음수로 읽는다 (T41)
  const nums = parts.map((p) => Number(p.replace(/^[−–]/, "-")));
  return nums.every((n) => Number.isFinite(n)) ? nums : null;
}

function NumberSetAnswer({ disabled, onChange }: { disabled: boolean; onChange: (r: Response) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <input
        type="text"
        inputMode="text"
        aria-label="답 (여러 개는 쉼표로)"
        disabled={disabled}
        placeholder="예: 2, 3, 5"
        className="h-16 w-full max-w-md rounded-xl border-2 border-line px-4 text-2xl font-bold"
        onChange={(e) => {
          const nums = parseNumberList(e.target.value);
          onChange({ kind: "number-set", values: nums ?? [Number.NaN] });
        }}
      />
      <p className="text-base text-ink-soft">답이 여러 개면 쉼표(,)로 나눠 써 줘.</p>
    </div>
  );
}

/** 보기 고르기. 영어 화면에서 영어 보기를 고르면 그 영어를 읽어 준다 (T262) */
function ChoiceAnswer({
  options,
  multiple,
  audio,
  readAloud,
  disabled,
  onChange,
}: {
  options: string[];
  multiple: boolean;
  audio?: string;
  readAloud: boolean;
  disabled: boolean;
  onChange: (r: Response) => void;
}) {
  const [selected, setSelected] = useState<number[]>([]);
  const say = useSpeakEnglish(readAloud);
  const pick = (i: number) => {
    const next = multiple ? (selected.includes(i) ? selected.filter((x) => x !== i) : [...selected, i]) : [i];
    setSelected(next);
    onChange({ kind: "choice", selected: next });
    // 고를 때만 읽는다 (여러 개 고르기에서 지울 때는 읽지 않는다)
    if (next.includes(i)) say(choiceSpeech(options[i], options, audio));
  };
  return (
    <div className="grid grid-cols-2 gap-3" role={multiple ? "group" : "radiogroup"} aria-label="보기">
      {options.map((opt, i) => {
        const on = selected.includes(i);
        const md = /^\d+\/\d+$/.test(opt) ? `$\\frac{${opt.split("/")[0]}}{${opt.split("/")[1]}}$` : opt;
        return (
          <button
            key={i}
            type="button"
            role={multiple ? "checkbox" : "radio"}
            aria-checked={on}
            aria-label={`보기 ${i + 1}: ${opt}`}
            disabled={disabled}
            onClick={() => pick(i)}
            className={`flex min-h-16 items-center justify-center rounded-2xl border-2 px-4 text-2xl font-semibold ${on ? "border-brand bg-retry-soft" : "border-line bg-white"}`}
          >
            <MathText md={md} />
          </button>
        );
      })}
    </div>
  );
}

function FractionSetAnswer({ disabled, onChange }: { disabled: boolean; onChange: (r: Response) => void }) {
  const [draft, setDraft] = useState<Fraction | null>(null);
  const [values, setValues] = useState<Fraction[]>([]);
  const [inputKey, setInputKey] = useState(0);
  const update = (next: Fraction[]) => {
    setValues(next);
    onChange({ kind: "fraction-set", values: next });
  };
  return (
    <div className="flex flex-col gap-3">
      <FractionInput key={inputKey} disabled={disabled} onChange={setDraft} />
      <button
        type="button"
        disabled={disabled || !draft}
        onClick={() => {
          if (!draft) return;
          update([...values, draft]);
          setDraft(null);
          setInputKey((k) => k + 1);
        }}
        className="min-h-12 w-fit rounded-full border-2 border-brand px-6 text-lg font-semibold text-brand-dark disabled:opacity-40"
      >
        ＋ 답 추가
      </button>
      <ul className="flex flex-wrap gap-2" aria-label="찾은 분수">
        {values.map(([n, d], i) => (
          <li key={`${n}/${d}-${i}`}>
            <button
              type="button"
              disabled={disabled}
              aria-label={`${n}/${d} 빼기`}
              onClick={() => update(values.filter((_, j) => j !== i))}
              className="min-h-12 rounded-full bg-success-soft px-4 text-xl font-semibold"
            >
              {n}/{d} ✕
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SelfCheckAnswer({ rubric, disabled, onChange }: { rubric: string[]; disabled: boolean; onChange: (r: Response) => void }) {
  const [checked, setChecked] = useState<boolean[]>(rubric.map(() => false));
  const [text, setText] = useState("");
  const emit = (c: boolean[], t: string) => {
    if (t.trim() === "") onChange({ kind: "self-check", checked: [] });
    else onChange({ kind: "self-check", checked: c });
  };
  return (
    <div className="flex flex-col gap-3">
      <textarea
        aria-label="내 설명"
        disabled={disabled}
        rows={4}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          emit(checked, e.target.value);
        }}
        placeholder="내 말로 설명해 봐"
        className="w-full rounded-xl border-2 border-line p-3 text-lg"
      />
      <p className="font-semibold">다 썼으면 스스로 확인해 봐</p>
      {rubric.map((item, i) => (
        <label key={i} className="flex min-h-12 items-center gap-3 text-lg">
          <input
            type="checkbox"
            disabled={disabled}
            checked={checked[i]}
            onChange={() => {
              const next = checked.map((v, j) => (j === i ? !v : v));
              setChecked(next);
              emit(next, text);
            }}
            className="size-7 accent-[var(--color-success)]"
          />
          <MathText md={item} className="flex-1" />
        </label>
      ))}
    </div>
  );
}
