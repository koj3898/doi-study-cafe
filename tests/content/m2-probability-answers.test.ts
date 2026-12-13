import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { ConceptNode, Problem } from "@/lib/content/types";

const ids=["m.m2.prob.count","m.m2.prob.basic","m.m2.prob.calc"];
const nodes=Object.fromEntries(ids.map(id=>[id,loadNode(id)])) as Record<string,ConceptNode>;
const all=(n:ConceptNode):Problem[]=>[...Object.values(n.stages).flatMap(s=>s.problems),...(n.gifted?.tiers.flatMap(t=>t.problems)??[])];
const num=(node:string,id:string)=>{const a=all(nodes[node]).find(p=>p.id===id)?.answer;if(a?.kind!=="number")throw new Error(`${id} number 아님`);return a.value;};
const range=(n:number)=>Array.from({length:n},(_,i)=>i+1);
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;

describe("T59 경우의 수",()=>{const N=ids[0];it("곱·순열·조합을 완전 탐색한다",()=>{
  expect(num(N,"c1")).toBe(3*2);expect(num(N,"c3")).toBe(2*6);
  expect(num(N,"a1")).toBe(range(5).flatMap(a=>range(5).filter(b=>a<b)).length);
  expect(num(N,"a4")).toBe(range(6).flatMap(a=>range(6).filter(b=>a!==b&&a+b===7)).length);
  expect(num(N,"g1-3")).toBe(range(6).flatMap(a=>range(6).filter(b=>a!==b).flatMap(b=>range(6).filter(c=>c!==a&&c!==b))).length);
});});

describe("T59 확률의 뜻",()=>{const N=ids[1];it("전체와 유리한 경우를 다시 센다",()=>{
  expect(num(N,"c1")).toBe(range(6).filter(x=>x%2===0).length);
  expect(num(N,"a3")).toBe(10-3);expect(num(N,"p2")).toBe([3,6].length);
  expect(num(N,"d2")).toBe(36-1);
  expect(num(N,"g3-3")).toBe(range(12).filter(x=>gcd(x,12)===1).length);
});});

describe("T59 확률의 계산",()=>{const N=ids[2];it("합사건·여사건을 완전 탐색한다",()=>{
  expect(num(N,"c1")).toBe(2);expect(num(N,"c3")).toBe(10-2);
  const dice=range(6).flatMap(a=>range(6).map(b=>[a,b]));
  expect(num(N,"a1")).toBe(range(6).filter(x=>x%2===0||x%3===0).length);
  expect(num(N,"a2")).toBe(dice.filter(([a,b])=>a+b===7||a+b===11).length);
  expect(num(N,"g2-1")).toBe(dice.filter(([a,b])=>(a*b)%2===0).length);
});});
