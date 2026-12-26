import { describe, expect, it } from "vitest";
import { loadChallenge } from "@/lib/content/challenges";
import { grade } from "@/lib/engine/grade";
const range = (a: number, b: number) => Array.from({ length: b-a+1 }, (_, i)=>a+i);
const p=(key:string)=>loadChallenge(`m.e6.ch.${key}`)!.problems[0]!;
const verify=(key:string,value:number)=>{
  const problem=p(key);
  expect(problem.answer).toEqual({kind:"number",value});
  expect(grade(problem,{kind:"number",value}).status).toBe("correct");
  expect(grade(problem,{kind:"number",value:value+1}).status).toBe("wrong");
};
describe("초6 수학 단원 도전: 조건에서 정답 재계산",()=>{
  it("철사 원주에서 반지름과 넓이 차이",()=>{
    const r=56.52/(2*3.14),a=r*2/3,b=r/3;
    verify("circle-area",Math.round((r*r-a*a-b*b)*3.14*100)/100);
  });
  it("부피 216, 두 배 모서리, 겉넓이 최소",()=>{
    const areas=range(1,216).flatMap(a=>range(1,216).filter(b=>216%(a*b)===0).map(b=>[a,b,216/(a*b)]))
      .filter(s=>s.some(a=>s.includes(2*a))).map(([a,b,c])=>2*(a!*b!+b!*c!+a!*c!));
    verify("cuboid-volume",Math.min(...areas));
  });
  it("원기둥 원뿔 구 모형의 면·꼭짓점",()=>{
    const sols=range(1,12).flatMap(c=>range(1,12).map(k=>[c,k,12-c-k])).filter(([c,k,s])=>s!>0&&k===4&&2*c!+k===14);
    expect(sols).toEqual([[5,4,3]]);
    verify("cylinder-cone-sphere",sols[0]![2]!);
  });
  it("9.85L 다섯 통을 0.6L 병에 담기: ml 정수 계산",()=>verify("decimal-div-ext",Math.floor(9850*5/600)));
  it("두 모둠 인원 비례 나눔",()=>verify("decimal-div",(12600-(12600+7000)/14*6)/1000));
  it("밀가루 두 자루의 합을 3/8로 나눔",()=>verify("frac-div-ext",Math.floor((10/3+13/6)/(3/8))));
  it("1인당 분수 나눗셈 통분",()=>{
    const twelfths=(15/4/5-8/3/4)*12;
    expect(Math.round(twelfths)).toBe(1);
    expect(p("frac-div").answer).toEqual({kind:"fraction",value:[Math.round(twelfths),12]});
    expect(grade(p("frac-div"),{kind:"fraction",value:[1,12]}).status).toBe("correct");
  });
  it("그래프 비율은 전체 학생 수로 가중",()=>verify("graphs",(48+45)/(48/0.4+45/0.25)*100));
  it("같은 n각기둥과 n각뿔: 면 17개",()=>{
    const n=range(3,17).find(x=>x+2+x+1===17)!;
    verify("prism-pyramid",3*n+2*n);
  });
  it("이동 전후 비례배분",()=>verify("proportion",80*3/8-80/4));
  it("할인과 적립은 서로 다른 기준",()=>verify("ratio",75-(100*0.8-100*0.8*0.1)));
  it("2×2 쌓기나무: 가능한 높이를 전수 탐색",()=>{
    const totals:number[]=[];
    for(const a of range(1,3))for(const b of range(1,3))for(const c of range(1,3))for(const d of range(1,3)){
      if(Math.max(a,c)===3&&Math.max(b,d)===2&&Math.max(a,b)===3&&Math.max(c,d)===2)totals.push(a+b+c+d);
    }
    verify("space-solids",Math.max(...totals)-Math.min(...totals));
  });
});
