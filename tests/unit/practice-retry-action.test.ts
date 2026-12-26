import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadUnitTest } from "@/lib/content/unit-tests";
import type { Response } from "@/lib/engine/grade";
import { FakeSupabase } from "./fake-supabase";

const state=vi.hoisted(()=>({me:null as unknown,admin:null as unknown}));
vi.mock("server-only",()=>({}));
vi.mock("@/lib/auth/session",()=>({getCurrentProfile:async()=>state.me}));
vi.mock("@/lib/db/server",()=>({createServiceClient:()=>state.admin}));
const {submitAssessmentRetry}=await import("@/app/actions/practice-retry");
const test=loadUnitTest("m.e5.ut.frac-simplify")!;
const problem=test.rounds[0]!.problems.find(p=>p.answer.kind==="number")!;
const correct={kind:"number",value:(problem.answer as {value:number}).value} as Response;
const wrong={kind:"number",value:(problem.answer as {value:number}).value+1} as Response;
let db:FakeSupabase;
beforeEach(()=>{
  db=new FakeSupabase();
  state.me={client:db,profile:{id:"k",role:"child"}};
  state.admin=db;
  for(const id of test.nodes)db.insertRow("node_progress",{child_id:"k",node_id:id,status:"mastered",mastery:90,current_stage:"apply",consecutive_passes:1,last_studied_at:null,next_review_at:null,review_step:0,deepen_done:false});
  db.insertRow("unit_test_results",{id:1,child_id:"k",test_id:test.id,round:1,score:84,items:[{id:problem.id,correct:false}],created_at:"2026-12-01T00:00:00Z"});
});
describe("단원평가 오답 재도전 서버 채점",()=>{
  it("오답·정답을 서버가 검증하고 별도 기록에만 저장",async()=>{
    expect(await submitAssessmentRetry(test.id,1,problem.id,wrong)).toMatchObject({status:"wrong"});
    expect(await submitAssessmentRetry(test.id,1,problem.id,correct)).toMatchObject({status:"correct"});
    expect(db.tables.unit_test_retry_results?.map(x=>[x.child_id,x.correct])).toEqual([["k",false],["k",true]]);
    expect(db.tables.unit_test_results).toHaveLength(1);
    expect(db.tables.unit_test_results![0]?.score).toBe(84);
    expect(db.tables.point_events??[]).toEqual([]);
    expect(db.tables.attempts).toEqual([]);
  });
  it("로그인 전·보호자·다른 아이·미응시 문제·이미 정답은 차단",async()=>{
    state.me=null;expect(await submitAssessmentRetry(test.id,1,problem.id,correct)).toEqual({status:"locked"});
    state.me={client:db,profile:{id:"k",role:"parent"}};expect(await submitAssessmentRetry(test.id,1,problem.id,correct)).toEqual({status:"locked"});
    state.me={client:db,profile:{id:"other",role:"child"}};expect(await submitAssessmentRetry(test.id,1,problem.id,correct)).toEqual({status:"locked"});
    state.me={client:db,profile:{id:"k",role:"child"}};expect(await submitAssessmentRetry(test.id,2,problem.id,correct)).toEqual({status:"locked"});
    db.tables.unit_test_results![0]!.items=[{id:problem.id,correct:true}];
    expect(await submitAssessmentRetry(test.id,1,problem.id,correct)).toEqual({status:"locked"});
  });
  it("이미 재도전에서 해결했으면 차단하고 이후 새 평가 오답이면 다시 허용",async()=>{
    db.insertRow("unit_test_retry_results",{id:1,child_id:"k",test_id:test.id,round:1,problem_id:problem.id,correct:true,created_at:"2026-12-02T00:00:00Z"});
    expect(await submitAssessmentRetry(test.id,1,problem.id,correct)).toEqual({status:"locked"});
    db.insertRow("unit_test_results",{id:2,child_id:"k",test_id:test.id,round:1,score:80,items:[{id:problem.id,correct:false}],created_at:"2026-12-03T00:00:00Z"});
    expect(await submitAssessmentRetry(test.id,1,problem.id,correct)).toMatchObject({status:"correct"});
  });
});
