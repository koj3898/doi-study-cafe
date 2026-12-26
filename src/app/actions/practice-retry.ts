"use server";

import { getCurrentProfile } from "@/lib/auth/session";
import { loadUnitTest } from "@/lib/content/unit-tests";
import { createServiceClient } from "@/lib/db/server";
import { grade, type Response, type FeedbackKey } from "@/lib/engine/grade";
import { loadProgress } from "@/lib/progress/supabase-store";
import { unitTestAccess } from "@/lib/learn/unit-test";

export type AssessmentRetryResult={status:"correct"|"wrong"|"invalid"|"locked";feedbackKey?:FeedbackKey;solution?:string};

/** 단원평가 오답 1개 재도전: 원래 시험 점수·포인트·숙달도는 건드리지 않는다. */
export async function submitAssessmentRetry(testId:string,round:number,problemId:string,response:Response):Promise<AssessmentRetryResult> {
  const me=await getCurrentProfile();
  if(!me||me.profile.role!=="child")return {status:"locked"};
  const test=loadUnitTest(testId);
  const problem=test?.rounds.find(r=>r.round===round)?.problems.find(p=>p.id===problemId);
  if(!test||!problem)return {status:"locked"};
  const progress=await loadProgress({client:me.client,childId:me.profile.id});
  if(!unitTestAccess(test,progress).open)return {status:"locked"};
  const [assessment,retry]=await Promise.all([
    me.client.from("unit_test_results").select("items,created_at").eq("child_id",me.profile.id).eq("test_id",testId).eq("round",round).order("id",{ascending:false}).limit(1).maybeSingle(),
    me.client.from("unit_test_retry_results").select("correct,created_at").eq("child_id",me.profile.id).eq("test_id",testId).eq("round",round).eq("problem_id",problemId).order("id",{ascending:false}).limit(1).maybeSingle(),
  ]);
  if(assessment.error||retry.error||!assessment.data)return {status:"locked"};
  if(!Array.isArray(assessment.data.items))return {status:"locked"};
  const prior=(assessment.data.items as {id:string;correct:boolean}[]).find(i=>i.id===problemId);
  if(prior?.correct!==false)return {status:"locked"};
  if(retry.data?.correct&&Date.parse(retry.data.created_at)>=Date.parse(assessment.data.created_at))return {status:"locked"};
  const result=grade(problem,response);
  if(result.status!=="correct"&&result.status!=="wrong")return {status:"invalid",feedbackKey:"invalid"};
  const {error}=await createServiceClient().from("unit_test_retry_results").insert({child_id:me.profile.id,test_id:testId,round,problem_id:problemId,correct:result.status==="correct"});
  if(error)return {status:"locked"};
  return {status:result.status,feedbackKey:result.feedbackKey,...(result.status==="correct"?{solution:problem.solution}:{})};
}
