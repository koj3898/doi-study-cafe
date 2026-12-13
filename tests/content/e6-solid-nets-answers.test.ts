import { describe, expect, it } from "vitest";
import { loadNode } from "@/lib/content/loader";
import type { Problem } from "@/lib/content/types";
const node=loadNode("m.e6.solid.nets");
const all:Problem[]=[...Object.values(node.stages).flatMap(s=>s.problems),...(node.gifted?.tiers.flatMap(t=>t.problems)??[])];
const num=(id:string)=>{const a=all.find(p=>p.id===id)?.answer;if(!a||a.kind!=="number")throw new Error(id);return a.value};
const prism=(n:number)=>n+2, pyramid=(n:number)=>n+1;
describe("T28 전개도 정답",()=>{
 it("면 수와 길이를 계산한다",()=>{expect(prism(3)).toBe(num("c1"));expect(4).toBe(num("c2"));expect(6).toBe(num("p1"));expect(pyramid(5)).toBe(num("p2"));expect(Array.from({length:20},(_,i)=>i+3).find(n=>prism(n)===9)).toBe(num("a1"));expect(Array.from({length:20},(_,i)=>i+3).find(n=>pyramid(n)===10)).toBe(num("a2"));expect(5*3).toBe(num("a3"));expect(2+3+4).toBe(num("a4"));expect(prism(7)+pyramid(7)).toBe(num("d1"));});
 it("영재 조건을 완전 탐색한다",()=>{expect(Array.from({length:30},(_,i)=>i+3).find(n=>prism(n)===14)).toBe(num("g1-1"));expect(Array.from({length:30},(_,i)=>i+3).find(n=>pyramid(n)===13)).toBe(num("g1-2"));expect(Array.from({length:8},(_,i)=>i+3).reduce((s,n)=>s+prism(n),0)).toBe(num("g3-1"));expect(Array.from({length:8},(_,i)=>i+3).reduce((s,n)=>s+pyramid(n),0)).toBe(num("g3-2"));expect(Array.from({length:30},(_,i)=>i+3).find(n=>prism(n)+pyramid(n)===25)).toBe(num("g3-3"));});
});
