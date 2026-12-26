import { describe, expect, it } from "vitest";
import { loadChallenge } from "@/lib/content/challenges";
import { grade } from "@/lib/engine/grade";
const range=(a:number,b:number)=>Array.from({length:b-a+1},(_,i)=>a+i);
const p=(key:string)=>loadChallenge(`m.m2.ch.${key}`)!.problems[0]!;
const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
const finite=(n:number,d:number)=>{
  let q=d/gcd(n,d);
  while(q%2===0)q/=2;
  while(q%5===0)q/=5;
  return q===1;
};
const verify=(key:string,value:number)=>{
  const q=p(key);
  expect(q.answer).toEqual({kind:"number",value});
  expect(grade(q,{kind:"number",value}).status).toBe("correct");
  expect(grade(q,{kind:"number",value:value+1}).status).toBe("wrong");
};
describe("중2 수학 새 단원 도전: 조건에서 독립 재계산",()=>{
  it("유한소수와 순환소수 두 항과 합",()=>{
    const xs=range(1,76).filter(a=>!finite(a,84)&&!finite(a+7,84)&&finite(2*a+7,84));
    expect(xs).toEqual([7,28,49,70]);verify("rational-decimals",xs.length);
  });
  it("분배 후 일차 단항식이 되는 계수",()=>{
    const f=(k:number,x:number)=>k*x*(2*x-3)-2*x*(3*x-k);
    const ks=range(1,20).filter(k=>f(k,2)===2*f(k,1)&&f(k,1)!==0);
    expect(ks).toEqual([3]);verify("expression-calc",f(ks[0]!,-4));
  });
  it("예산과 무게 자연수 조건 전수 탐색",()=>{
    const xs=range(0,18).filter(x=>700*x+400*(18-x)<=10000&&80*x+120*(18-x)<=1900);
    expect(xs).toEqual([7,8,9]);verify("inequalities",xs.length);
  });
  it("두 표 묶음 식으로 소거하고 대입",()=>{
    const a=(2*32700-28300)/7,b=(32700-5*a)/2;
    expect([3*a+4*b,5*a+2*b]).toEqual([28300,32700]);
    verify("systems",(4*a+3*b)*9/10);
  });
  it("두 점에서 기울기와 절편, 교점",()=>{
    const mA=(20-8)/(6-2),bA=8-mA*2,mB=(19-11)/(5-1),bB=11-mB;
    const x=(bB-bA)/(mA-mB);
    verify("linear-functions",mA*x+bA);
  });
  it("이등변 ABE와 평행사변형 길이 비",()=>{
    const be=40/2*3/8,ec=be*2/3;
    expect(2*(be+be+ec)).toBe(40);verify("triangle-quadrilateral",ec);
  });
  it("닮은 세 삼각형 넓이",()=>{
    const a=(2/5)**2,b=(4/5)**2,total=48/(b-a);
    verify("similarity",Math.round(total*(1-b)));
  });
  it("서로 이웃한 두 면의 펼침 세 가지",()=>{
    const dims=[3,4,12],sq=dims.map((c,i)=>(dims.filter((_,j)=>j!==i).reduce((a,b)=>a+b,0))**2+c*c);
    expect(sq.sort((a,b)=>a-b)).toEqual([193,241,265]);
    verify("pythagorean",Math.min(...sq));
  });
  it("서로 다른 카드 두 장의 확률 완전 탐색",()=>{
    const pairs=range(1,6).flatMap(a=>range(a+1,6).map(b=>[a,b]));
    const hits=pairs.filter(([a,b])=>(a!+b!)%3===0&&(a!*b!)%2===0);
    const d=gcd(hits.length,pairs.length),value=[hits.length/d,pairs.length/d] as [number,number];
    expect(p("probability").answer).toEqual({kind:"fraction",value});
    expect(grade(p("probability"),{kind:"fraction",value}).status).toBe("correct");
  });
});
