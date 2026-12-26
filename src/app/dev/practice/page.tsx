import { notFound } from "next/navigation";
import { PracticeScreen } from "@/components/practice/PracticeScreen";
import { loadAllNodes } from "@/lib/content/loader";
import { loadUnitTests } from "@/lib/content/unit-tests";
import { loadChallenges } from "@/lib/content/challenges";
import { unitNumbers } from "@/lib/content/challenge-plan";
import { buildRetryCatalog, retryKey } from "@/lib/learn/practice-retry";
import { isSupabaseConfigured } from "@/lib/db/env";

/** 테스트용 고정 데이터. 실제 DB가 연결된 배포에서는 접근 불가. */
export default function DevPracticePage(){
  if(isSupabaseConfigured())notFound();
  const nodes=loadAllNodes(),units=loadUnitTests();
  const refs=[["m.e5.frac.simplify","concept"],["en.h3.details.read","principle"]].map(([id,stage])=>{
    const node=nodes.find(n=>n.id===id)!;
    const problemId=node.stages[stage as "concept"|"principle"].problems[0]!.id;
    return {key:retryKey("learning",id!,stage!,problemId),id:id!,stage:stage as "concept"|"principle",source:"learning" as const,problemId};
  });
  return <PracticeScreen problems={buildRetryCatalog(refs,nodes,units,loadChallenges(),unitNumbers(units))}/>;
}
