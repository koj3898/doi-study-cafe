import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { AttemptLite } from "./tools";
import { buildRetryCatalog, unresolvedRetries, type TestRecord, type TestRetryRecord } from "./practice-retry";
import { loadAllNodes } from "@/lib/content/loader";
import { loadChallenges } from "@/lib/content/challenges";
import { loadUnitTests } from "@/lib/content/unit-tests";
import { unitNumbers } from "@/lib/content/challenge-plan";

const PAGE = 500;
/** 정해진 순서로 모든 페이지를 읽어 1000행 기본 제한에 의해 미해결 문제가 사라지지 않게 한다. */
export async function readOwnPages<T>(client:SupabaseClient, childId:string, table:string, columns:string):Promise<T[]> {
  const result:T[]=[];
  for(let from=0;;from+=PAGE) {
    const {data,error}=await client.from(table).select(columns).eq("child_id",childId).order("id",{ascending:true}).range(from,from+PAGE-1);
    if(error)throw error;
    const page=(data??[]) as T[];
    result.push(...page);
    if(page.length<PAGE)break;
  }
  return result;
}

export async function loadRetryCatalog(client:SupabaseClient,childId:string) {
  const [attempts,tests,retryResult]=await Promise.all([
    readOwnPages<AttemptLite & {id?:number}>(client,childId,"attempts","id,node_id,stage,problem_id,result,created_at"),
    readOwnPages<TestRecord>(client,childId,"unit_test_results","id,test_id,round,items,created_at"),
    readOwnPages<TestRetryRecord>(client,childId,"unit_test_retry_results","id,test_id,round,problem_id,correct,created_at")
      .then(rows=>({rows,available:true})).catch((e:unknown)=>{
        const code=(e as {code?:string})?.code;
        // 미적용 마이그레이션만 감춤. 다른 오류를 "오답 없음"으로 바꾸지 않는다.
        if(code==="42P01"||code==="PGRST205")return {rows:[] as TestRetryRecord[],available:false};
        throw e;
      }),
  ]);
  const units=loadUnitTests();
  const refs=unresolvedRetries(attempts,retryResult.available?tests:[],retryResult.rows);
  return {problems:buildRetryCatalog(refs,loadAllNodes(),units,loadChallenges(),unitNumbers(units)),unitRetryAvailable:retryResult.available};
}
