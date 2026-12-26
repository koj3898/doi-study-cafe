import { GRADE_LABEL, subjectLabel, subjectOfId } from "@/lib/content/catalog";
import { challengeIdForUnit } from "@/lib/content/challenge-catalog";
import { challengePlan } from "@/lib/content/challenge-plan";
import { tierOfStage, type AttemptStage, type ConceptNode, type Grade, type IntroBlock, type Problem, type Subject, type UnitChallenge, type UnitTest } from "@/lib/content/types";
import { tierData } from "./gifted";
import { publicAnswer } from "./unit-test";
import type { AttemptLite } from "./tools";

export type Source = "learning" | "challenge" | "unit-test";
export type RetryProblem = {
  key: string;
  nodeId: string;
  nodeTitle: string;
  stage?: AttemptStage;
  round?: number;
  source: Source;
  subject: Subject;
  grade: Grade;
  unitKey: string;
  unitLabel: string;
  number: number;
  problem: Problem;
  intro?: IntroBlock[];
};
export type TestRecord = { id?: number; test_id: string; round: number; created_at: string; items: { id: string; correct: boolean }[] };
export type TestRetryRecord = { id?: number; test_id: string; round: number; problem_id: string; correct: boolean; created_at: string };
export type RetryRef = { key: string; id: string; problemId: string; source: Source; stage?: AttemptStage; round?: number };

export function retryKey(source: Source, id: string, stage: string | number, problemId: string) {
  return JSON.stringify([source, id, stage, problemId]);
}
const time = (s: string) => Date.parse(s);
const chronology = (a: { created_at: string; id?: number }, b: { created_at: string; id?: number }) =>
  time(a.created_at) - time(b.created_at) || (a.id ?? 0) - (b.id ?? 0);

/** 최근 성공으로 해결된 문항은 제외. 날짜 제한 없음. 평가 본시험·재도전은 같은 회차/문항 키로 비교한다. */
export function unresolvedRetries(attempts: (AttemptLite & { id?: number })[], tests: TestRecord[], retries: TestRetryRecord[]): RetryRef[] {
  const last = new Map<string, { ref: RetryRef; wrong: boolean }>();
  for (const a of [...attempts].sort(chronology)) {
    if (!["correct", "self", "wrong"].includes(a.result)) continue;
    const source = a.stage === "challenge" ? "challenge" : "learning";
    const key = retryKey(source, a.node_id, a.stage, a.problem_id);
    last.set(key, { ref: {key, id:a.node_id, problemId:a.problem_id, source, stage:a.stage}, wrong:a.result==="wrong" });
  }
  const events = [
    ...tests.flatMap(t => (Array.isArray(t.items) ? t.items : []).filter(i => typeof i.id==="string" && typeof i.correct==="boolean").map(i => ({
      created_at:t.created_at, id:t.id, test_id:t.test_id, round:t.round, problem_id:i.id, correct:i.correct, priority:0,
    }))),
    ...retries.map(r => ({...r, priority:1})),
  ].sort((a,b)=> time(a.created_at)-time(b.created_at) || a.priority-b.priority || (a.id??0)-(b.id??0));
  for (const e of events) {
    const key=retryKey("unit-test",e.test_id,e.round,e.problem_id);
    // 시험 결과가 없는 재도전 기록만으로 오답을 만들지 않는다.
    if (e.priority===1 && !last.has(key)) continue;
    last.set(key,{ref:{key,id:e.test_id,problemId:e.problem_id,source:"unit-test",round:e.round},wrong:!e.correct});
  }
  return [...last.values()].filter(x=>x.wrong).map(x=>x.ref);
}

function cleanProblem(p:Problem):Problem {
  // 일반 학습은 기존 클라이언트 채점 유지. 평가/도전은 서버 채점용 공개 입력 형식만 반환.
  const result = {...p,answer:publicAnswer(p.answer)};
  delete result.solution;
  delete result.wrongAnswers;
  return result;
}

/** 평가의 실제 노드 연결을 우선한다. 테마·보완 노드는 같은 과목/학년의 검증된 단원에 연결. */
export function buildRetryCatalog(refs: RetryRef[], nodes: ConceptNode[], units: UnitTest[], challenges: UnitChallenge[], positions: Map<string,number>): RetryProblem[] {
  const byUnit=new Map(units.map(u=>[u.id,u]));
  const byNode=new Map<string,UnitTest>();
  for (const u of units) for (const id of u.nodes) byNode.set(id,u);
  for (const n of nodes) {
    if(byNode.has(n.id))continue;
    const extra=n.id==="m.m1.stat.inquiry"?"m.m1.ut.statistics":n.id==="m.m3.stat.boxplot"?"m.m3.ut.dispersion":null;
    const prefix=n.id.slice(0,n.id.lastIndexOf("."));
    const matches=units.filter(u=>u.subject===n.subject&&u.grade===n.grade&&u.nodes.some(id=>id.slice(0,id.lastIndexOf("."))===prefix));
    const unit=extra?byUnit.get(extra):matches.length===1?matches[0]:undefined;
    if(unit)byNode.set(n.id,unit);
  }
  const chById=new Map(challenges.map(c=>[c.id,c]));
  const unitByChallenge=new Map(units.map(u=>[challengeIdForUnit(u),u]));
  const nodeById=new Map(nodes.map(n=>[n.id,n]));
  const out:RetryProblem[]=[];
  for(const ref of refs) {
    let unit:UnitTest|undefined, problem:Problem|undefined, intro:IntroBlock[]|undefined, title:string|undefined;
    const node=nodeById.get(ref.id);
    if(ref.source==="learning" && node && ref.stage) {
      const tier=tierOfStage(ref.stage);
      const stage=tier!==null?tierData(node,tier):node.stages[ref.stage as keyof ConceptNode["stages"]];
      problem=stage?.problems.find(p=>p.id===ref.problemId);intro=stage?.intro;title=node.title;unit=byNode.get(node.id);
    } else if(ref.source==="challenge") {
      const ch=chById.get(ref.id);
      problem=ch?.problems.find(p=>p.id===ref.problemId);title=ch?.title;unit=unitByChallenge.get(ref.id);
      if(ch)intro=[{type:"text",md:ch.intro}];
    } else if(ref.source==="unit-test") {
      unit=byUnit.get(ref.id);
      problem=unit?.rounds.find(r=>r.round===ref.round)?.problems.find(p=>p.id===ref.problemId);
      title=unit? `${unit.title} · ${ref.round}회`:undefined;
    }
    const subject=unit?.subject??node?.subject??subjectOfId(ref.id);
    const grade=unit?.grade??node?.grade;
    if(!problem||!title||!subject||!grade)continue;
    const number=unit?positions.get(unit.id)??0:0;
    const course=challengePlan.find(p=>p.subject===subject&&p.grade===grade&&p.number===number)?.course;
    const unitTitle=unit?.unit??node?.title??"기타";
    const coursePrefix=course&&(unitTitle===course||unitTitle.startsWith(course+" · "))?"":course;
    const unitLabel=`${subjectLabel(subject)} · ${GRADE_LABEL[grade]} · ${number?number+"단원":"기타 개념"}${coursePrefix?" · "+coursePrefix:""} · ${unitTitle}`;
    out.push({key:ref.key,nodeId:ref.id,nodeTitle:title,source:ref.source,stage:ref.stage,round:ref.round,subject,grade,unitKey:unit?.id??ref.id,unitLabel,number,problem:ref.source==="learning"?problem:cleanProblem(problem),intro});
  }
  return out;
}
