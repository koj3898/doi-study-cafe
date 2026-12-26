import { describe,expect,it,vi } from "vitest";
import { buildRetryCatalog,retryKey,unresolvedRetries,type TestRecord,type TestRetryRecord } from "@/lib/learn/practice-retry";
import { unitNumbers } from "@/lib/content/challenge-plan";
import { loadAllNodes } from "@/lib/content/loader";
import { loadChallenges } from "@/lib/content/challenges";
import { loadUnitTests } from "@/lib/content/unit-tests";
import type { AttemptLite } from "@/lib/learn/tools";
import type { SupabaseClient } from "@supabase/supabase-js";
import { FakeSupabase } from "./fake-supabase";
vi.mock("server-only",()=>({}));
const {readOwnPages,loadRetryCatalog}=await import("@/lib/learn/practice-server");
const time=(day:number)=>`2026-${day<15?"11":"12"}-${String(day).padStart(2,"0")}T00:00:00Z`;
const a=(stage:AttemptLite["stage"],result:string,day:number,id="c1",node="m.e5.frac.simplify"):AttemptLite=>({node_id:node,stage,result,problem_id:id,created_at:time(day)});
const t=(correct:boolean,day:number,round=1):TestRecord=>({test_id:"m.e5.ut.frac-simplify",round,items:[{id:"r1-01",correct}],created_at:time(day)});
const r=(correct:boolean,day:number,round=1):TestRetryRecord=>({test_id:"m.e5.ut.frac-simplify",round,problem_id:"r1-01",correct,created_at:time(day)});
describe("T453 미해결 오답 유지와 구분",()=>{
  it("오래 된 오답, 같은 ID라도 서로 다른 단계, 무효 응답 및 다시 틀림",()=>{
    const refs=unresolvedRetries([a("concept","wrong",1),a("apply","wrong",2),a("concept","correct",3),a("apply","invalid",20),a("concept","wrong",21)],[],[]);
    expect(refs.map(x=>x.key).sort()).toEqual([retryKey("learning","m.e5.frac.simplify","apply","c1"),retryKey("learning","m.e5.frac.simplify","concept","c1")].sort());
    expect(unresolvedRetries([a("concept","wrong",1)],[],[])).toHaveLength(1);
  });
  it("단원평가는 회차별 유지, 다시 도전 정답 제외, 새 평가 오답 재등장",()=>{
    expect(unresolvedRetries([], [t(false,1)], [r(true,2)])).toEqual([]);
    expect(unresolvedRetries([], [t(false,1),t(false,21)], [r(true,2)])).toHaveLength(1);
    expect(unresolvedRetries([], [t(false,1),t(false,1,2)], [r(true,2)])).toMatchObject([{source:"unit-test",round:2}]);
    expect(unresolvedRetries([], [t(false,1),t(true,21)], [r(false,2)])).toEqual([]);
    expect(unresolvedRetries([], [], [r(false,1)])).toEqual([]);
  });
  it("단원 도전 정답 이후에는 제외하며 평가/학습 키와 충돌하지 않는다",()=>{
    const x=a("challenge","wrong",1,"c1","m.e5.ch.frac-simplify-common");
    expect(unresolvedRetries([x],[],[])[0]?.source).toBe("challenge");
    expect(unresolvedRetries([x,{...x,result:"correct",created_at:time(2)}],[],[])).toEqual([]);
  });
  it("실제 데이터의 과목·학년·단원번호 및 지문, 보호된 정답 형식",()=>{
    const nodes=loadAllNodes(),units=loadUnitTests(),challenges=loadChallenges();
    const en=nodes.find(n=>n.id==="en.h3.details.read")!;
    const stage=en.stages.principle;
    const refs=unresolvedRetries([
      a("concept","wrong",1),
      a("principle","wrong",1,stage.problems[0]!.id,en.id),
      a("challenge","wrong",1,"c1","m.e5.ch.frac-simplify-common")
    ],[t(false,1)],[]);
    const catalog=buildRetryCatalog(refs,nodes,units,challenges,unitNumbers(units));
    expect(catalog).toHaveLength(4);
    expect(catalog.find(x=>x.nodeId===en.id)).toMatchObject({subject:"english",grade:"h3",number:1,intro:stage.intro});
    expect(catalog.find(x=>x.nodeId===en.id)?.unitLabel.match(/영어 독해와 작문/g)).toHaveLength(1);
    expect(catalog.filter(x=>x.subject==="math").map(x=>x.number)).toEqual([4,4,4]);
    const protectedItem=catalog.find(x=>x.source==="challenge")!;
    expect(protectedItem.problem.answer).toMatchObject({kind:"number",value:0});
    expect(protectedItem.problem.solution).toBeUndefined();
    expect(catalog.find(x=>x.source==="unit-test")?.problem.solution).toBeUndefined();
  });
  it("페이지 제한을 넘는 모든 본인 기록을 읽고 오래 된 미해결을 남긴다",async()=>{
    const fake=new FakeSupabase();
    for(let i=0;i<1101;i++)fake.insertRow("attempts",{child_id:"k",node_id:"m.e5.frac.simplify",stage:"concept",problem_id:"c1",created_at:time(i===0?1:20),result:i===0?"wrong":"invalid"});
    fake.insertRow("attempts",{child_id:"other",node_id:"m.e5.frac.simplify",stage:"concept",problem_id:"c1",created_at:time(22),result:"correct"});
    const all=await readOwnPages<AttemptLite>(fake as unknown as SupabaseClient,"k","attempts","*");
    expect(all).toHaveLength(1101);
    expect(unresolvedRetries(all,[],[])).toHaveLength(1);
    const catalog=await loadRetryCatalog(fake as unknown as SupabaseClient,"k");
    expect(catalog.problems).toHaveLength(1);
  });
});
