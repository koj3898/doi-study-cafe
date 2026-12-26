import { describe, expect, it } from "vitest";
import { loadChallenge } from "@/lib/content/challenges";
import { grade } from "@/lib/engine/grade";
const range=(a:number,b:number)=>Array.from({length:b-a+1},(_,i)=>a+i);
const verify=(key:string,value:number)=>{
 const q=loadChallenge(`m.m3.ch.${key}`)!.problems[0]!;
 expect(q.answer).toEqual({kind:"number",value});
 expect(grade(q,{kind:"number",value}).status).toBe("correct");
 expect(grade(q,{kind:"number",value:value+1}).status).toBe("wrong");
};
describe("중3 수학 단원 도전 독립 정답 검증",()=>{
 it("세 근호의 정수성 전수 검사",()=>{
  const ns=range(10,100).filter(n=>!Number.isInteger(Math.sqrt(n))&&Number.isInteger(Math.sqrt(8*n))&&Number.isInteger(Math.sqrt(18*n)));
  expect(ns).toEqual([18,32,50,72,98]);verify("roots-real",ns.length);
 });
 it("넓이 차와 합",()=>{
  const xs=range(4,100).filter(x=>(x+5)**2-(x-3)**2===160);
  expect(xs).toEqual([9]);verify("polynomial-factor",(xs[0]!+5)**2+(xs[0]!-3)**2);
 });
 it("정원 바깥 길 넓이",()=>{
  const xs=range(1,100).filter(x=>(x+2)*(x+9)-x*(x+7)===x*(x+7));
  expect(xs).toEqual([3]);verify("quadratic-equations",xs[0]!*(xs[0]!+7));
 });
 it("이차함수 식과 교점",()=>{
  const a=27/((1+2)*(1-10));
  const xs=range(-2,10).filter(x=>a*(x+2)*(x-10)===32);
  expect(xs).toEqual([2,6]);verify("quadratic-functions",xs[1]!-xs[0]!);
 });
 it("두 직각삼각형 높이",()=>{
  const tA=Math.tan(Math.PI/3),tB=Math.tan(Math.PI/6),x=24*tB/(tA-tB);
  verify("trigonometry",Math.round((tA*x)**2));
 });
 it("접선 직각삼각형",()=>{
  const r=13,m=Math.sqrt(r*r-5*5),op=r*r/m;
  verify("circle",Math.round(12*Math.sqrt(op*op-r*r)));
 });
 it("사분위수와 평균의 해, 분산",()=>{
  const pairs=range(4,8).flatMap(a=>range(12,16).map(b=>[a,b])).filter(([a,b])=>(a!+b!)===20&&(b!+16-4-a!)/2===10);
  expect(pairs).toEqual([[6,14]]);
  const xs=[2,4,pairs[0]![0]!,8,12,pairs[0]![1]!,16,18];
  verify("dispersion",xs.reduce((s,x)=>s+(x-10)**2,0)/xs.length);
  expect(loadChallenge("m.m3.ch.dispersion")!.nodes).toContain("m.m3.stat.boxplot");
 });
 it("산점도 역방향 쌍 검사",()=>{
  const xs=[[1,8],[2,9],[3,10],[4,2],[5,3],[6,4]];
  const pairs=xs.flatMap((a,i)=>xs.slice(i+1).map(b=>[a,b]));
  verify("correlation",pairs.filter(([a,b])=>(a![0]!-b![0]!)*(a![1]!-b![1]!)<0).length);
 });
});
