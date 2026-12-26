import { describe, expect, it } from "vitest";
import { loadChallenge } from "@/lib/content/challenges";
import { grade } from "@/lib/engine/grade";
const range=(a:number,b:number)=>Array.from({length:b-a+1},(_,i)=>i+a);
const p=(key:string)=>loadChallenge(`m.m1.ch.${key}`)!.problems[0]!;
const verify=(key:string,value:number)=>{
  const q=p(key);
  expect(q.answer).toMatchObject({kind:"number",value});
  expect(grade(q,{kind:"number",value}).status).toBe("correct");
  expect(grade(q,{kind:"number",value:value+1}).status).toBe("wrong");
};
describe("중1 수학 단원 도전 독립 정답 검증",()=>{
  it("완전제곱이고 30의 배수인 약수",()=>{
    const n=2**5*3**4*5**2;
    verify("prime",range(1,Math.floor(Math.sqrt(n))).filter(k=>n%(k*k)===0&&(k*k)%30===0).length);
  });
  it("정수 카드 4장 배치를 전수 탐색",()=>{
    const ns=[-5,-4,-2,1,4,6], rs:number[]=[];
    for(const a of ns)for(const b of ns)for(const c of ns)for(const d of ns)if(new Set([a,b,c,d]).size===4&&c>d)rs.push((a-b)/(c-d));
    verify("integers",Math.max(...rs));
  });
  it("일차식의 두 대입 결과",()=>{
    const pairs=range(-20,20).flatMap(a=>range(-20,20).map(b=>[a,b])).filter(([a,b])=>{
      const f=(x:number)=>3*(2*x-1)-(a!*x+b!);
      return f(2)===7&&f(5)===16;
    });
    expect(pairs).toEqual([[3,-4]]);
    verify("expressions",pairs[0]!.reduce((a,b)=>a+b,0));
  });
  it("할인 일반표와 청소년표 조합",()=>{
    const xs=range(1,13).filter(x=>1400*9/10*x+900*(14-x)===15120);
    expect(xs).toEqual([7]);verify("linear-equations",xs[0]!);
  });
  it("정비례와 반비례 자연수 교점, 대칭 꼭짓점",()=>{
    const ps=range(1,18).flatMap(x=>range(1,18).map(y=>[x,y])).filter(([x,y])=>y === 2 * x! && x! * y! === 18);
    expect(ps).toEqual([[3,6]]);verify("coordinates",2*ps[0]![0]!*2*ps[0]![1]!);
  });
  it("평행선 두 내각의 합과 이등분",()=>verify("basic-figures",180*2/(2+3)/2));
  it("SSS 합동을 제외한 작도 가능한 세 변 전수 탐색",()=>{
    const sols=range(1,16).flatMap(a=>range(a+1,17).flatMap(b=>range(b+1,18).map(c=>[a,b,c]))).filter(([a,b,c])=>a! + b! + c! === 18 && a! + b! > c!);
    expect(sols).toEqual([[3,7,8],[4,6,8],[5,6,7]]);
    verify("congruence",sols.length);
  });
  it("대각선 쌍을 직접 세고 부채꼴 넓이",()=>{
    const ns=range(3,30).filter(n=>{
      let count=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(j-i!==1&&j-i!==n-1)count++;
      return count===3*n;
    });
    expect(ns).toEqual([9]);verify("plane-figures",9**2/ns[0]!);
  });
  it("원기둥·원뿔 부피와 겉넓이 계산",()=>{
    const r=3,coneH=4,slant=5,cylH=(84-r*r*coneH/3)/(r*r);
    verify("solid-figures",2*r*cylH+r*r+r*slant);
  });
  it("상대도수의 정수 조건과 응답인원",()=>{
    const xs=range(1,100).filter(x=>3*x%10===0&&100*12+30*x===45*(20+x));
    expect(xs).toEqual([20]);verify("statistics",xs[0]!);
    expect(loadChallenge("m.m1.ch.statistics")!.nodes).toContain("m.m1.stat.inquiry");
  });
});
