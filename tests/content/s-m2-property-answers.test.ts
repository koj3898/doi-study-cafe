import { describe, it } from "vitest";
import type { Problem } from "@/lib/content/types";
import { checkUnit, circled, nums, pick, unitProblems } from "./science-key";

/**
 * 중2 물질의 특성 (T139) 정답 검증.
 * 기록표 문제는 그림 속 표(양이 다른 물의 가열, 물체의 질량과 부피, 질산 칼륨의 용해도, 크로마토그래피 이동 거리)에서 다시 읽고,
 * 밀도 = 질량 ÷ 부피, 석출량 = (높은 온도 용해도 − 낮은 온도 용해도) × 물의 양 ÷ 100, 이동 거리의 비율을 지문의 수로 다시 계산한다.
 * 물질의 특성, 기체의 용해도, 분리 방법은 사실 표로 다시 만들고, 순서 문제는 지문에 밝힌 끓는점·밀도·온도로 다시 줄 세운다.
 * 사실 표는 2022 개정 중학교 과학 2 「물질의 특성」(물질의 특성, 혼합물의 분리) 내용으로 검토했다.
 */
const n = nums;
const r2 = (x: number) => Math.round(x * 100) / 100;
type Table = { caption: string; headers: string[]; rows: string[][] };
const cfg = (p: Problem) => p.visual?.config as Table;
const heads = (p: Problem) => cfg(p).headers.slice(1).map(Number);
const row = (p: Problem, k = 0) => cfg(p).rows[k].slice(1).map(Number);
const at = (p: Problem, h: number, k = 0) => row(p, k)[heads(p).indexOf(h)];
const headOf = (p: Problem, v: number, k = 0) => heads(p)[row(p, k).indexOf(v)];
/** 처음으로 가장 높은 온도에 닿은 시각, 그 뒤로 온도가 그대로인지 확인 */
const boilStart = (p: Problem, k: number) => {
  const r = row(p, k), top = Math.max(...r), i = r.indexOf(top);
  if (!r.slice(i).every((x) => x === top)) throw new Error("끓는 동안 온도가 일정하지 않음");
  return heads(p)[i];
};
const boilPoint = (p: Problem, k: number) => at(p, boilStart(p, k), k);
/** 글자 이름 칸(물체 A, B, …)의 기록표 */
const names = (p: Problem) => cfg(p).headers.slice(1);
const cell = (p: Problem, k: number) => (x: string) => Number(cfg(p).rows[k][1 + names(p).indexOf(x)]);
const dens = (p: Problem) => (x: string) => cell(p, 0)(x) / cell(p, 1)(x);
const argBy = (p: Problem, f: (x: string) => number, sign: 1 | -1) => [...names(p)].sort((a, b) => sign * (f(b) - f(a)))[0];
/** 크로마토그래피: 용매가 이동한 거리는 표 제목에 */
const solvent = (p: Problem) => n(cfg(p).caption)[0];
/** 지문에 붙은 질산 칼륨 용해도 (온도 → 물 100 g에 녹는 g) */
const SOL_HEAD = "(질산 칼륨의 용해도";
const solOf = (s: string) => {
  const part = s.slice(s.indexOf(SOL_HEAD));
  const m = new Map<number, number>();
  for (const x of part.matchAll(/(\d+) °C (\d+(?:\.\d+)?)/g)) m.set(Number(x[1]), Number(x[2]));
  return (t: number) => {
    const v = m.get(t);
    if (v === undefined) throw new Error(`${t} °C 용해도 없음`);
    return v;
  };
};
const head = (s: string) => n(s.includes(SOL_HEAD) ? s.slice(0, s.indexOf(SOL_HEAD)) : s);
/** 지문 괄호 속 "이름 (약) 수 단위" */
const valuesIn = (s: string) => {
  const m = new Map<string, number>();
  for (const x of s.matchAll(/([가-힣]+) (?:약 )?(-?\d+(?:\.\d+)?) (?:g\/cm³|°C)/g)) m.set(x[1], Number(x[2]));
  return (k: string) => {
    const v = m.get(k);
    if (v === undefined) throw new Error(`지문에 없는 값: ${k}`);
    return v;
  };
};

function bad(x: string): never {
  throw new Error(`사실 표에 없는 항목: ${x}`);
}
const fact = (table: Record<string, boolean>) => (x: string) => (x in table ? table[x] : bad(x));
const look = (table: Record<string, string>) => (x: string) => (x in table ? table[x] : bad(x));
const pairs = (keys: string[], f: (k: string) => string) => keys.map((k) => [k, f(k)]);
const itemsOf = (p: Problem) => (p.answer.kind === "order" ? p.answer.items : []);
const leftOf = (p: Problem) => (p.answer.kind === "match" ? p.answer.left : []);
const sortBy = (items: string[], key: (x: string) => number) => [...items].sort((a, b) => key(a) - key(b));
const idx = (list: string[]) => (x: string) => (list.includes(x) ? list.indexOf(x) : bad(x));

/** 물질의 특성인가 (양에 따라 변하지 않는 값) */
const PROPERTY: Record<string, boolean> = { 끓는점: true, 녹는점: true, 밀도: true, 용해도: true, 질량: false, 부피: false, 길이: false, 무게: false };
/** 기체의 용해도와 관계있는 현상 */
const GAS: Record<string, boolean> = {
  "탄산음료를 차갑게 보관한다": true, "따뜻한 물에 설탕이 잘 녹는다": false, "여름에 물고기가 수면 위로 입을 내민다": true,
  "소금은 물을 데워도 녹는 양이 거의 같다": false, "병뚜껑을 열면 거품이 생긴다": true,
  "탄산음료를 냉장고에 넣는다": true, "소금물로 볍씨를 고른다": false, "여름에 물고기가 수면에서 숨 쉰다": true, "압력솥으로 밥을 짓는다": false,
};
/** 혼합물 → 분리 방법 */
const METHOD: Record<string, string> = {
  "물과 에탄올": "증류", "물과 식용유": "분별 깔때기", "사인펜 잉크의 색소": "크로마토그래피", 바닷물: "증류", "사인펜 잉크": "크로마토그래피", 원유: "증류",
  "바닷물에서 식수 얻기": "증류", "도핑 검사": "크로마토그래피", "소금물로 볍씨 고르기": "밀도 차이",
};
/** 분리 방법 → 이용하는 특성 */
const USES: Record<string, string> = { 증류: "끓는점 차이", "분별 깔때기": "밀도 차이", 재결정: "용해도 차이", 크로마토그래피: "이동 속도 차이", 키질: "밀도 차이" };
const SEP_USES: Record<string, string> = {
  "분별 깔때기로 물과 식용유 나누기": USES["분별 깔때기"], "바닷물 증류": USES["증류"], "소금물에 볍씨 고르기": "밀도 차이",
  재결정: USES["재결정"], "키질로 쭉정이 날리기": USES["키질"],
};
const DISTILL_SEQ = ["혼합물을 가열한다", "끓는점이 낮은 에탄올이 먼저 많이 기체가 된다", "기체가 식어 액체로 모인다"];
/** 물에 넣었을 때 (물 1 g/cm³): 액체는 층을 이룸 */
const LIQUID = new Set(["식용유"]);
const inWater = (x: string) => (n(x)[0] > 1 ? "가라앉는다" : LIQUID.has(x.split("(")[0]) ? "물 위에 층을 이룬다" : "물에 뜬다");

const NODES = ["s.m2.property.point", "s.m2.property.density", "s.m2.property.solubility", "s.m2.property.separate"];
const problems = unitProblems(NODES, "s.m2.ut.property");
const Pt = "s.m2.property.point/", Dn = "s.m2.property.density/", Sl = "s.m2.property.solubility/", Sp = "s.m2.property.separate/";

describe("물질의 특성 정답 (개념 노드와 단원 평가)", () => {
  it("기록표 다시 읽기, 밀도·석출량·이동 비율 다시 계산, 사실 표, 정답 글", () => {
    checkUnit(problems, {
      numbers: {
        // 밀도 = 질량 ÷ 부피 (부피 = 질량 ÷ 밀도, 질량 = 밀도 × 부피)
        [Dn + "a5"]: (s) => r2(n(s)[0] / n(s)[1]),
        [Dn + "g3-1"]: (s) => r2(n(s)[0] / n(s)[1]),
        "r1-09": (s) => r2(n(s)[0] / n(s)[1]),
        "r2-09": (s) => r2(n(s)[0] / n(s)[1]),
        "r3-09": (s) => r2(n(s)[0] / n(s)[1]),
        [Dn + "d2"]: (s) => r2(n(s)[1] / n(s)[0]),
        "r2-19": (s) => r2(n(s)[1] / n(s)[0]),
        [Dn + "g3-3"]: (s) => r2(n(s)[0] * n(s)[1]),
        "r1-22": (s) => r2(n(s)[0] * n(s)[1]),
        "r3-22": (s) => r2(n(s)[0] * n(s)[1]),
        // 눈금실린더: 늘어난 부피가 물체의 부피
        [Dn + "g3-2"]: (s) => r2(n(s)[1] / (n(s)[2] - n(s)[0])),
        "r1-19": (s) => r2(n(s)[1] / (n(s)[2] - n(s)[0])),
        "r3-19": (s) => r2(n(s)[1] / (n(s)[2] - n(s)[0])),
        // 가열 시간은 물의 양에 비례
        [Pt + "g3-2"]: (s) => (n(s)[3] * n(s)[4]) / n(s)[0],
        // 크로마토그래피
        [Sp + "g2-3"]: (s) => n(s).length,
        "r2-22": (s) => r2((n(s)[1] / n(s)[0]) * n(s)[2]),
        // 지문의 질산 칼륨 용해도로 다시 계산
        "r1-14": (s) => (solOf(s)(head(s)[0]) * head(s)[1]) / 100,
        "r2-14": (s) => (solOf(s)(head(s)[0]) * head(s)[1]) / 100,
        "r3-23": (s) => (solOf(s)(head(s)[0]) * head(s)[1]) / 100,
        "r1-17": (s) => ((solOf(s)(head(s)[0]) - solOf(s)(head(s)[2])) * head(s)[1]) / 100,
        "r1-23": (s) => ((solOf(s)(head(s)[0]) - solOf(s)(head(s)[2])) * head(s)[1]) / 100,
        "r2-23": (s) => ((solOf(s)(head(s)[0]) - solOf(s)(head(s)[2])) * head(s)[1]) / 100,
        "r1-25": (s) => head(s)[2] - (solOf(s)(head(s)[3]) * head(s)[1]) / 100,
        "r2-17": (s) => head(s)[2] - solOf(s)(head(s)[0]),
        "r3-14": (s) => solOf(s)(head(s)[0]) - solOf(s)(head(s)[2]),
        "r3-17": (s) => solOf(s)(head(s)[0]) - head(s)[2],
        "r2-25": (s) => head(s)[0] - (solOf(s)(head(s)[5]) * head(s)[3]) / 100,
        "r3-25": (s) => (solOf(s)(head(s)[0]) * head(s)[1]) / 100 - (solOf(s)(head(s)[3]) * (head(s)[1] - head(s)[2])) / 100,
      },
      facts: {
        // 가열 기록표 (첫째 줄 물 100 g, 둘째 줄 물 200 g)
        [Pt + "r1"]: (_s, p) => boilStart(p, 0),
        [Pt + "r2"]: (_s, p) => boilPoint(p, 1),
        [Pt + "r3"]: (_s, p) => [boilPoint(p, 0) === boilPoint(p, 1) ? "물의 양이 달라도 끓는점은 같다" : "물의 양이 많을수록 끓는점이 높다"],
        [Pt + "a4"]: (_s, p) => boilStart(p, 1) - boilStart(p, 0),
        [Pt + "g1-1"]: (s, p) => at(p, n(s)[1]) - at(p, heads(p)[0]),
        [Pt + "g1-2"]: (_s, p) => [boilPoint(p, 0) === boilPoint(p, 1) ? `둘 다 ${boilPoint(p, 0)} °C로 같다` : "물 200 g이 더 높다"],
        [Pt + "g2-1"]: (_s, p) => {
          const r = row(p, 1), d = r[1] - r[0];
          if (!r.slice(0, r.indexOf(Math.max(...r)) + 1).every((x, i) => x === r[0] + d * i)) throw new Error("일정하게 오르지 않음");
          return d;
        },
        // 밀도 기록표
        [Dn + "r1"]: (_s, p) => r2(dens(p)("B")),
        [Dn + "r2"]: (_s, p) => {
          const ns = names(p), same = ns.flatMap((a, i) => ns.slice(i + 1).filter((b) => r2(dens(p)(a)) === r2(dens(p)(b))).map((b) => `${a}와 ${b}`));
          if (same.length !== 1) throw new Error("같은 물질 짝이 하나가 아님");
          return same;
        },
        [Dn + "r3"]: (_s, p) => names(p).filter((x) => dens(p)(x) < 1),
        [Dn + "a4"]: (_s, p) => r2((2 * cell(p, 0)("D")) / (2 * cell(p, 1)("D"))),
        [Dn + "g1-1"]: (_s, p) => r2(dens(p)("C")),
        [Dn + "g1-2"]: (_s, p) => [argBy(p, dens(p), 1)],
        // 용해도 기록표
        [Sl + "r1"]: (s, p) => at(p, n(s)[0]),
        [Sl + "r2"]: (s, p) => ((at(p, n(s)[0]) - at(p, n(s)[2])) * n(s)[1]) / 100,
        [Sl + "r3"]: (_s, p) => [row(p).every((x, i, xs) => i === 0 || x > xs[i - 1]) ? "온도가 높을수록 질산 칼륨의 용해도가 크다" : "온도와 용해도는 관계없다"],
        [Sl + "a4"]: (s, p) => (at(p, n(s)[0]) * n(s)[1]) / 100,
        [Sl + "a5"]: (s, p) => (at(p, n(s)[0]) * n(s)[1]) / 100,
        [Sl + "d2"]: (s, p) => (at(p, n(s)[0]) * n(s)[1]) / 100 - n(s)[2],
        [Sl + "g1-1"]: (s, p) => at(p, n(s)[0]),
        [Sl + "g1-2"]: (_s, p) => {
          const hs = heads(p), d = row(p).slice(1).map((x, i) => x - row(p)[i]);
          const i = d.indexOf(Math.max(...d));
          return [`${hs[i]} °C → ${hs[i + 1]} °C`];
        },
        [Sl + "g2-1"]: (s, p) => n(s)[2] - (at(p, n(s)[0]) * n(s)[1]) / 100,
        [Sl + "g3-1"]: (s, p) => ((at(p, n(s)[0]) - at(p, n(s)[2])) * n(s)[1]) / 100,
        [Sl + "g3-2"]: (s, p) => (at(p, n(s)[0]) * n(s)[1]) / 100,
        [Sl + "g3-3"]: (s, p) => headOf(p, (n(s)[2] * 100) / n(s)[1]),
        [Sl + "g4-1"]: (s, p) => n(s)[2] - (at(p, n(s)[3]) * n(s)[1]) / 100,
        [Sl + "g4-2"]: (s, p) => {
          const [kno3, nacl, , water, cold, , naclSol] = n(s);
          const k = kno3 > (at(p, cold) * water) / 100, na = nacl > (naclSol * water) / 100;
          return [k && na ? "두 물질 모두" : k ? "질산 칼륨만" : "염화 나트륨만"];
        },
        [Sl + "g4-3"]: (s, p) => n(s)[0] - (at(p, n(s)[4]) * n(s)[2]) / 100,
        // 크로마토그래피 기록표
        [Sp + "r1"]: (_s, p) => [argBy(p, cell(p, 0), 1)],
        [Sp + "g1-1"]: (_s, p) => [argBy(p, cell(p, 0), -1)],
        [Sp + "r2"]: (_s, p) => cell(p, 0)("A") - cell(p, 0)("B"),
        [Sp + "a4"]: (_s, p) => cell(p, 0)("C") - cell(p, 0)("B"),
        [Sp + "r3"]: (_s, p) => names(p).length,
        [Sp + "d1"]: (_s, p) => r2(cell(p, 0)("A") / solvent(p)),
        [Sp + "g3-2"]: (_s, p) => [`${cell(p, 0)("B")} cm`],
        [Sp + "g3-3"]: (s, p) => r2((cell(p, 0)("A") / solvent(p)) * n(s)[0]),
        // 사실 표
        [Pt + "g1-3"]: (s) => pick(circled(s), fact(PROPERTY)),
        "r1-21": (s) => pick(circled(s), fact(PROPERTY)),
        [Dn + "g2-2"]: (s) => pick(circled(s), (x) => n(x)[0] < 1),
        [Sl + "g2-3"]: (s) => pick(circled(s), fact(GAS)),
        "r3-21": (s) => pick(circled(s), fact(GAS)),
        "r2-21": (s) => pick(circled(s), (x) => look(METHOD)(x) === "증류"),
        [Sp + "g2-2"]: (s) => pick(circled(s), (x) => look(SEP_USES)(x) === "밀도 차이"),
        [Sp + "g1-2"]: (_s, p) => pairs(leftOf(p), look(METHOD)),
        "r1-08": (_s, p) => pairs(leftOf(p), look(USES)),
        "r2-08": (_s, p) => pairs(leftOf(p), look(METHOD)),
        "r3-08": (_s, p) => pairs(leftOf(p), inWater),
        // 순서: 지문에 밝힌 끓는점·밀도, 물의 온도(차가울수록 기체가 잘 녹음), 증류 과정
        [Pt + "g2-2"]: (s, p) => sortBy(itemsOf(p), valuesIn(s)),
        "r1-11": (s, p) => sortBy(itemsOf(p), valuesIn(s)),
        [Dn + "g2-1"]: (s, p) => sortBy(itemsOf(p), valuesIn(s)),
        "r2-11": (s, p) => sortBy(itemsOf(p), valuesIn(s)),
        [Sl + "g2-2"]: (_s, p) => sortBy(itemsOf(p), (x) => n(x)[0]),
        "r3-11": (_s, p) => sortBy(itemsOf(p), (x) => n(x)[0]),
        [Sp + "g2-1"]: (_s, p) => sortBy(itemsOf(p), idx(DISTILL_SEQ)),
      },
      key: {
        [Dn + "c1"]: ["질량 ÷ 부피"],
        [Dn + "c2"]: ["더 크다"],
        [Dn + "c3"]: ["g/cm³"],
        [Dn + "p1"]: ["같다"],
        [Dn + "p2"]: ["밀도가 0.9 g/cm³인 물체"],
        [Dn + "a1"]: ["쇠공"],
        [Dn + "a2"]: ["식용유의 밀도가 물보다 작아서"],
        [Dn + "a3"]: ["헬륨의 밀도가 공기보다 작아서"],
        [Dn + "d1"]: ["작아진다"],
        [Dn + "g1-3"]: ["그대로다"],
        [Dn + "g2-3"]: ["속이 찬 볍씨의 밀도가 소금물보다 크다"],
        [Pt + "c1"]: ["증류수"],
        [Pt + "c2"]: ["질량"],
        [Pt + "c3"]: ["100 °C"],
        [Pt + "p1"]: ["조금씩 계속 올라간다"],
        [Pt + "p2"]: ["0 °C"],
        [Pt + "a1"]: ["기압이 낮아 물의 끓는점이 낮아져서"],
        [Pt + "a2"]: ["솥 안 압력이 높아 물의 끓는점이 높아져서"],
        [Pt + "a3"]: ["물에 녹아 어는점을 낮춰 잘 얼지 않게 하려고"],
        [Pt + "a5"]: ["고체"],
        [Pt + "d1"]: ["액체"],
        [Pt + "d2"]: ["더 낮다"],
        [Pt + "g2-3"]: ["액체"],
        [Pt + "g3-1"]: ["A는 순물질, B는 혼합물"],
        [Pt + "g3-3"]: ["100 °C보다 높다"],
        [Sp + "c1"]: ["증류"],
        [Sp + "c2"]: ["분별 깔때기"],
        [Sp + "c3"]: ["크로마토그래피"],
        [Sp + "p1"]: ["에탄올"],
        [Sp + "p2"]: ["성분마다 용매를 따라 이동하는 속도가 달라서"],
        [Sp + "a1"]: ["증류"],
        [Sp + "a2"]: ["증류탑"],
        [Sp + "a3"]: ["질산 칼륨만 결정으로 나오고 염화 나트륨은 용액에 남는다"],
        [Sp + "a5"]: ["크로마토그래피"],
        [Sp + "d2"]: ["혈구의 밀도가 혈장보다 커서"],
        [Sp + "g1-3"]: ["물"],
        [Sp + "g3-1"]: ["아세톤"],
        [Sl + "c1"]: ["어떤 온도에서 용매 100 g에 최대로 녹는 용질의 g 수"],
        [Sl + "c2"]: ["포화 용액"],
        [Sl + "c3"]: ["더 녹지 않고 바닥에 남는다"],
        [Sl + "p1"]: ["물의 양과 관계없이 같다"],
        [Sl + "p2"]: ["온도가 높을수록 기체의 용해도가 작아져서"],
        [Sl + "a1"]: ["물이 따뜻해져 물속 산소의 용해도가 작아져서"],
        [Sl + "a2"]: ["병 속 압력이 낮아져 이산화 탄소의 용해도가 작아져서"],
        [Sl + "a3"]: ["물을 데운다"],
        [Sl + "d1"]: ["온도에 따라 용해도가 거의 변하지 않아서"],
        [Sl + "g1-3"]: ["그대로다"],
        "r1-01": ["공기"],
        "r1-02": ["밀도"],
        "r1-03": ["일정하다"],
        "r1-04": ["질량 ÷ 부피"],
        "r1-05": ["작다"],
        "r1-06": ["100 g"],
        "r1-07": ["증류"],
        "r1-10": ["더 낮다"],
        "r1-12": ["온도가 낮을수록 기체의 용해도가 커서"],
        "r1-13": ["같다"],
        "r1-15": ["색소마다 용매를 따라 이동하는 속도가 달라서"],
        "r1-16": ["순수한 물"],
        "r1-18": ["식용유"],
        "r1-20": ["A는 순물질, B는 혼합물이다"],
        "r1-24": ["A"],
        "r2-01": ["금"],
        "r2-02": ["같다"],
        "r2-03": ["같다"],
        "r2-04": ["g/cm³"],
        "r2-05": ["포화 용액"],
        "r2-06": ["커진다"],
        "r2-07": ["분별 깔때기"],
        "r2-10": ["더 높다"],
        "r2-12": ["재결정"],
        "r2-13": ["헬륨의 밀도가 공기보다 작아서"],
        "r2-15": ["에탄올"],
        "r2-16": ["끓기 시작하는 시간은 다르지만 끓는점은 같다"],
        "r2-18": ["뜬다"],
        "r2-20": ["수온이 높아 물속 산소의 용해도가 작아져서"],
        "r2-24": ["액체 속에 떠 있다(뜨지도 가라앉지도 않는다)"],
        "r3-01": ["혼합물"],
        "r3-02": ["녹는점"],
        "r3-03": ["100 °C"],
        "r3-04": ["작다"],
        "r3-05": ["커진다"],
        "r3-06": ["변하지 않는다"],
        "r3-07": ["크로마토그래피"],
        "r3-10": ["물의 어는점을 낮추려고"],
        "r3-12": ["끓는점 차이"],
        "r3-13": ["액체"],
        "r3-15": ["식용유"],
        "r3-16": ["100 °C보다 높은 온도에서 끓기 시작하고 온도가 조금씩 오른다"],
        "r3-18": ["A는 다시 7 cm, B는 다시 2 cm쯤 이동한다"],
        "r3-20": ["압력이 낮아져 이산화 탄소의 용해도가 작아져서"],
        "r3-24": ["B"],
      },
    });
  });
});
