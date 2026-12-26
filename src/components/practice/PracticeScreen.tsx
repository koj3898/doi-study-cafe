"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useChildStore } from "@/components/learn/useChildStore";
import { ChildNav } from "@/components/nav/ChildNav";
import { BigButton } from "@/components/ui/BigButton";
import { ListenButton } from "@/components/ui/ListenButton";
import { GRADE_LABEL, SCHOOL_LEVELS, SUBJECTS, schoolOf } from "@/lib/content/catalog";
import type { RetryProblem } from "@/lib/learn/practice-retry";
import { RetrySession } from "./RetrySession";

type Props={problems:RetryProblem[]; together?:boolean; unitRetryAvailable?:boolean};
export function PracticeScreen({problems,together=false,unitRetryAvailable=true}:Props) {
  const router=useRouter();
  const store=useChildStore(true);
  const [subject,setSubject]=useState("all"),[school,setSchool]=useState("all"),[grade,setGrade]=useState("all"),[unit,setUnit]=useState("all");
  const [completed,setCompleted]=useState<string[]>([]);
  const [catalog,setCatalog]=useState(problems);
  if(catalog!==problems) {
    setCatalog(problems);
    setCompleted([]);
  }
  const [session,setSession]=useState<RetryProblem[]|null>(null);
  const [done,setDone]=useState<{solved:number;total:number}|null>(null);
  const pending=useMemo(()=>problems.filter(p=>!completed.includes(p.key)),[problems,completed]);
  const bySubject=pending.filter(p=>subject==="all"||p.subject===subject);
  const bySchool=bySubject.filter(p=>school==="all"||schoolOf(p.grade)===school);
  const gradeOrder=SCHOOL_LEVELS.flatMap(s=>s.grades);
  const byGrade=bySchool.filter(p=>grade==="all"||p.grade===grade).sort((a,b)=>
    SUBJECTS.findIndex(s=>s.id===a.subject)-SUBJECTS.findIndex(s=>s.id===b.subject)
    || gradeOrder.indexOf(a.grade)-gradeOrder.indexOf(b.grade) || a.number-b.number || a.unitLabel.localeCompare(b.unitLabel));
  const groups=new Map<string,{label:string;items:RetryProblem[]}>();
  for(const p of byGrade) {
    const g=groups.get(p.unitKey)??{label:p.unitLabel,items:[]};
    g.items.push(p);groups.set(p.unitKey,g);
  }
  const shown=byGrade.filter(p=>unit==="all"||p.unitKey===unit);
  const start=()=>setSession(shown);
  const labelClass="flex flex-col gap-1 text-lg font-semibold";
  const selectClass="min-h-12 rounded-xl border-2 border-line bg-white px-4 text-xl";
  const finish=()=>{setSession(null);setDone(null);router.refresh();};
  if(session&&store&&!done) {
    return <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">🔁 다시 도전</h1>
        <button type="button" onClick={finish} aria-label="나가기" className="flex size-12 items-center justify-center rounded-full border-2 border-line bg-white text-xl">✕</button>
      </header>
      <RetrySession items={session} store={store} onSolved={key=>setCompleted(old=>[...new Set([...old,key])])} onDone={n=>setDone({solved:n,total:session.length})}/>
    </main>;
  }
  if(done) {
    const msg=done.solved>=done.total?"다시 도전 완료! 다 해냈어!":`${done.solved}문제를 해냈어! 나머지는 다음에 또 도전하자.`;
    return <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-8 p-8 text-center">
      <h1 className="text-3xl font-bold">{msg}</h1><ListenButton text={msg}/>
      <BigButton icon="🔁" onClick={finish}>다시 풀기 목록</BigButton>
    </main>;
  }
  return <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-8">
    <header className="flex items-center gap-3"><h1 className="text-3xl font-bold">🔁 다시 풀기</h1><ListenButton text="다시 풀기"/></header>
    <p className="text-lg text-ink-soft">전에 틀린 문제를 다시 맞히면 목록에서 빠져요. 개념 복습은 홈의 추천이나 나의 진도에서 할 수 있어요.</p>
    {!unitRetryAvailable&&<p className="text-lg text-ink-soft">단원 평가 오답 재도전은 저장 기능 준비 중이에요. 개념과 단원 도전은 계속 다시 풀 수 있어요.</p>}
    {pending.length===0 ? <section className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
      <p className="text-2xl">지금은 다시 풀 문제가 없어요</p><BigButton icon="🏠" onClick={()=>router.push("/")}>홈으로</BigButton>
    </section>:<>
      <section aria-label="다시 도전할 문제" className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold">💪 다시 도전할 문제</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className={labelClass}>과목<select aria-label="과목" className={selectClass} value={subject} onChange={e=>{setSubject(e.target.value);setSchool("all");setGrade("all");setUnit("all");}}>
            <option value="all">전체 과목</option>{SUBJECTS.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}
          </select></label>
          <label className={labelClass}>학교급<select aria-label="학교급" className={selectClass} value={school} onChange={e=>{setSchool(e.target.value);setGrade("all");setUnit("all");}}>
            <option value="all">전체 학교급</option>{SCHOOL_LEVELS.map(s=><option value={s.id} key={s.id}>{s.label}</option>)}
          </select></label>
          <label className={labelClass}>학년<select aria-label="학년" className={selectClass} value={grade} onChange={e=>{setGrade(e.target.value);setUnit("all");}}>
            <option value="all">전체 학년</option>{SCHOOL_LEVELS.filter(s=>school==="all"||school===s.id).flatMap(s=>s.grades).filter(g=>g!=="e4"||bySchool.some(p=>p.grade==="e4")).map(g=><option key={g} value={g}>{GRADE_LABEL[g]}</option>)}
          </select></label>
          <label className={labelClass}>단원<select aria-label="단원" className={selectClass} value={unit} onChange={e=>setUnit(e.target.value)}>
            <option value="all">전체 단원</option>{[...groups].map(([key,g])=><option key={key} value={key}>{g.label}</option>)}
          </select></label>
        </div>
        <p className="text-lg">선택한 다시 도전 문제 {shown.length}개</p>
        {shown.length===0?<p className="text-lg text-ink-soft">선택한 과정에는 다시 풀 문제가 없어요.</p>:
          <ul className="flex flex-col gap-3">
            {[...groups].filter(([k])=>unit==="all"||unit===k).map(([key,g])=><li key={key} className="rounded-2xl border-2 border-line bg-white p-5">
              <p className="text-xl font-bold">{g.label}</p>
              <p className="text-lg text-ink-soft">{g.items.length}문제 · 학습 {g.items.filter(p=>p.source==="learning").length} / 단원 평가 {g.items.filter(p=>p.source==="unit-test").length} / 단원 도전 {g.items.filter(p=>p.source==="challenge").length}</p>
            </li>)}
          </ul>}
      </section>
      {shown.length>0&&<div className="mt-auto flex justify-center"><BigButton icon="💪" disabled={!store} onClick={start}>다시 도전</BigButton></div>}
    </>}
    <ChildNav current="practice" together={together}/>
  </main>;
}
