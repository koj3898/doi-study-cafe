import { describe, expect, it } from "vitest";
import { loadChallenge } from "@/lib/content/challenges";
import { grade } from "@/lib/engine/grade";

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const p = (key: string) => loadChallenge(`m.e5.ch.${key}`)!.problems[0]!;
const gcd = (a: number, b: number): number => b ? gcd(b, a % b) : a;
const verify = (key: string, value: number) => {
  const problem = p(key);
  expect(problem.answer).toEqual({ kind: "number", value });
  expect(grade(problem, { kind: "number", value }).status).toBe("correct");
  expect(grade(problem, { kind: "number", value: value + 1 }).status).toBe("wrong");
};

describe("초5 수학 새 단원 도전: 지문의 조건에서 재계산", () => {
  it("36cm 둘레와 반쪽 밑변 삼각형", () => verify("area", Math.max(...range(1,17).map(a => a*(18-a)*3/4))));
  it("서로 다른 수, 평균 및 가능성", () => {
    const pairs = range(1, 40).flatMap(a => range(a+1, 40).map(b => [a,b])).filter(([a,b]) => {
      const cards = [2,6,10,a,b];
      return new Set(cards).size===5 && cards.reduce((x,y)=>x+y,0)===40 && cards.filter(x=>x>8).length===3;
    });
    expect(pairs).toEqual([[9,13]]);
    verify("avg-chance", pairs[0]![1]!);
  });
  it("가로·세로 대칭의 합집합", () => {
    const cells = new Set<string>();
    for (const [r,c] of [[1,2],[2,3],[4,4]] as const)
      for (const row of [r,6-r]) for (const col of [c,6-c]) cells.add(`${row},${col}`);
    verify("congruence-symmetry", cells.size);
  });
  it("모서리를 두 번 세는 여섯 면의 둘레", () => verify("cuboid", (16+20+24)*2/2));
  it("정원 띠 넓이 (cm² 정수 계산)", () => verify("decimal-mul", (480*250-(480-70)*(250-70))/10000));
  it("최대공약수와 최소공배수 모두 만족", () => {
    const pairs = range(11,29).flatMap(a=>range(a+1,29).map(b=>[a,b])).filter(([a,b])=>gcd(a!,b!)===6 && a!*b!/6===72);
    expect(pairs).toEqual([[18,24]]);
    verify("divisors", pairs[0]!.reduce((a,b)=>a+b,0));
  });
  it("분수 덧셈: 1/4 L 단위로 가능한 양을 센다", () => {
    const b = range(1,21).filter(x=>x+(x+2)+(x+1)===21);
    expect(b).toEqual([6]);
    expect(p("frac-add-sub").answer).toEqual({kind:"fraction",value:[b[0]!/2,2]});
    expect(grade(p("frac-add-sub"),{kind:"fraction",value:[3,2]}).status).toBe("correct");
  });
  it("색칠한 직사각형 (분수 곱셈)", () => {
    const area = (9/2*2/5)*(10/3*3/4);
    expect(p("frac-mul").answer).toEqual({kind:"fraction",value:[area*2,2]});
    expect(grade(p("frac-mul"),{kind:"fraction",value:[9,2]}).status).toBe("correct");
  });
  it("자연수 네 자리 배열 완전 탐색", () => {
    const nums=[2,3,5,8]; let count=0;
    for(const a of nums) for(const b of nums) for(const c of nums) for(const d of nums)
      if(new Set([a,b,c,d]).size===4 && a*b+c-d===39) count++;
    verify("mixed-calc",count);
  });
  it("2행에서 3행으로 늘리는 성냥", () => {
    const sticks=(rows:number,cols:number)=>(rows+1)*cols+(cols+1)*rows;
    const cols=range(1,77).find(n=>sticks(2,n)===77)!;
    verify("rules",sticks(3,cols)-77);
  });
  it("반올림 두 조건과 배수", () => verify("value-range", range(100,999).filter(n=>Math.round(n/10)*10===250 && Math.round(n/100)*100===200 && n%3===0).reduce((a,b)=>a+b,0)));
});
