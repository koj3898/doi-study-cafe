import { describe, it } from "vitest";
import type { Problem } from "@/lib/content/types";
import { checkUnit, circled, nums, pick, sum, unitProblems, value, type Value } from "./science-key";

/**
 * 초5 용해와 용액 (T117) 정답 검증.
 * 무게·녹는 양·진하기 계산은 지문의 수로 다시 계산하고(진하기는 "물 100 g에 녹은 용질의 양"으로 바꾸어 비교),
 * 용액·녹이는 방법·용질 짝은 사실 표로, 기록표를 읽는 문제는 그림 속 표에서 다시 읽는다.
 * 사실 표는 2022 개정 성취기준 6과03-01~03과 교과서 내용으로 검토했다.
 */
const r2 = (x: number) => Math.round(x * 100) / 100;
/** "물 a g + 설탕 b g" → 물 100 g에 녹은 양 */
const per100 = (s: string) => {
  const [w, x] = nums(s);
  return (x / w) * 100;
};
/** 기준(지문 앞 "물 a g에 … b g")과 비교해 진하기가 같은/진한/묽은 보기 번호 */
const byStrength = (cmp: "same" | "more" | "less") => (s: string): Value => {
  const base = per100(s);
  return pick(circled(s), (o) => {
    const c = per100(o);
    return cmp === "same" ? Math.abs(c - base) < 1e-9 : cmp === "more" ? c > base + 1e-9 : c < base - 1e-9;
  });
};
/** "가는 물 a g에 … b g, 나는 물 c g에 … d g" 꼴: 더 진한 쪽 이름 또는 같다 */
const stronger2 = (s: string): Value => {
  const [a, b, c, d] = nums(s);
  const x = b / a, y = d / c;
  return [Math.abs(x - y) < 1e-9 ? "같다" : x > y ? "가" : "나"];
};
/** "가(물 a g + 소금 b g), 나(…), 다(…)" 세 용액 가운데 가장 진한 것 */
const strongest3 = (s: string): Value => {
  const n = nums(s);
  const c = [0, 1, 2].map((i) => n[2 * i + 1] / n[2 * i]);
  return [["가", "나", "다"][c.indexOf(Math.max(...c))]];
};
/** 그림 속 기록표 줄 */
const rows = (p: Problem) => (p.visual?.config as { rows: string[][] }).rows;
const cell = (p: Problem, first: string, col: number) => Number(rows(p).find((r) => r[0] === first)![col]);

const SOLUTIONS = new Set(["설탕물", "소금물", "백반 용액"]);
const MORE_ALUM = new Set(["물을 따뜻하게 한다", "물을 더 넣는다"]);
const ROLE: Record<string, string> = { 설탕: "용질", 물: "용매", 설탕물: "용액" };
const SOLUTE: Record<string, string> = { 소금물: "소금", 설탕물: "설탕", "백반 용액": "백반" };
const FLOAT: Record<string, string> = { "바닥에 가라앉음": "가장 묽음", "중간에 떠 있음": "중간", "수면 위로 떠오름": "가장 진함" };
const TERM: Record<string, string> = { 용해: "녹아 고루 섞이는 현상", 용매: "녹이는 물질", 용질: "녹는 물질" };
const PHEN: Record<string, string> = { "소금이 물에 녹는다": "용해", "녹말 가루가 가라앉는다": "녹지 않는 물질이다", "백반 알갱이가 생긴다": "식어서 녹아 있을 수 없게 되었다" };
const pairsBy = (t: Record<string, string>) => (_s: string, p: Problem): Value => (value(p) as string[][]).map(([l]) => [l, t[l]]);

const problems = unitProblems(["s.e5.solution.dissolve", "s.e5.solution.amount", "s.e5.solution.strength"], "s.e5.ut.solution");
const D = "s.e5.solution.dissolve/", A = "s.e5.solution.amount/", S = "s.e5.solution.strength/";

describe("용해와 용액 정답 (개념 노드와 단원 평가)", () => {
  it("수 다시 계산, 사실 표, 정답 글", () => {
    checkUnit(problems, {
      numbers: {
        [D + "p2"]: (s) => sum(nums(s)),
        [D + "a1"]: (s) => nums(s)[1], // 녹아도 무게 그대로
        [D + "a5"]: (s) => nums(s)[1],
        [D + "g1-2"]: (s) => sum(nums(s)),
        [D + "g1-3"]: (s) => nums(s)[0] - nums(s)[1],
        [D + "g2-2"]: (s) => nums(s)[1] + nums(s)[2],
        [D + "g3-1"]: (s) => (nums(s)[1] - nums(s)[0]) / 2,
        [D + "g3-3"]: (s) => nums(s)[0],
        [A + "p1"]: (s) => (nums(s)[1] * nums(s)[2]) / nums(s)[0],
        [A + "a2"]: (s) => (nums(s)[1] * nums(s)[2]) / nums(s)[0],
        [A + "a5"]: (s) => nums(s)[4] - nums(s)[2],
        [A + "g1-1"]: (s) => (nums(s)[1] * nums(s)[2]) / nums(s)[0],
        [A + "g1-3"]: (s) => (nums(s)[2] * nums(s)[4]) / nums(s)[1],
        [A + "g2-2"]: (s) => (nums(s)[2] * nums(s)[4]) / nums(s)[1],
        [A + "g3-1"]: (s) => nums(s)[2] - (nums(s)[6] * nums(s)[1]) / nums(s)[5],
        [A + "g3-2"]: (s) => (nums(s)[2] * nums(s)[4]) / nums(s)[1],
        [S + "a3"]: (s) => (nums(s)[1] * nums(s)[2]) / nums(s)[0],
        [S + "d1"]: (s) => (nums(s)[1] * 100) / (nums(s)[0] + nums(s)[2]),
        [S + "g1-2"]: (s) => (nums(s)[1] * nums(s)[2]) / nums(s)[0],
        [S + "g2-2"]: (s) => (nums(s)[3] * nums(s)[0]) / nums(s)[2] - nums(s)[1],
        [S + "g2-3"]: (s) => (nums(s)[1] * nums(s)[2]) / nums(s)[0],
        [S + "g3-1"]: (s) => ((nums(s)[1] + nums(s)[3]) * 100) / (nums(s)[0] + nums(s)[2]),
        [S + "g3-3"]: (s) => nums(s)[0] - (nums(s)[1] * nums(s)[2]) / nums(s)[3],
        // A(물 a, 설탕 s)에 B(물 100 g당 rB)를 섞어 물 100 g당 t 로: 설탕 s + rB·w = t·(a + w)
        [S + "g4-1"]: (s) => {
          const [a, sugar, , b, , c] = nums(s);
          const rB = b / 100, t = c / 100;
          const w = (sugar - t * a) / (t - rB);
          return r2(w * (1 + rB));
        },
        "r1-09": (s) => sum(nums(s)),
        "r1-11": (s) => (nums(s)[1] * nums(s)[2]) / nums(s)[0],
        "r1-16": (s) => nums(s)[1] + nums(s)[2],
        "r1-17": (s) => nums(s)[4] - nums(s)[2],
        "r1-18": (s) => (nums(s)[1] * nums(s)[2]) / nums(s)[0],
        "r1-21": (s) => ((nums(s)[2] - nums(s)[5]) * nums(s)[7]) / nums(s)[1],
        "r1-23": (s) => (nums(s)[1] * 100) / (nums(s)[0] - nums(s)[1]),
        "r1-24": (s) => ((nums(s)[1] + nums(s)[3]) * 100) / (nums(s)[0] + nums(s)[2]),
        "r1-25": (s) => nums(s)[0] - (nums(s)[1] * nums(s)[2]) / nums(s)[3],
        "r2-09": (s) => sum(nums(s)),
        "r2-11": (s) => (nums(s)[1] * nums(s)[2]) / nums(s)[0],
        "r2-16": (s) => sum(nums(s)),
        "r2-17": (s) => (nums(s)[2] * nums(s)[4]) / nums(s)[1],
        "r2-18": (s) => (nums(s)[1] * nums(s)[2]) / nums(s)[0],
        "r2-21": (s) => nums(s)[2] - (nums(s)[6] * nums(s)[1]) / nums(s)[5],
        "r2-23": (s) => ((nums(s)[1] + nums(s)[3]) * 100) / (nums(s)[0] + nums(s)[2]),
        "r2-24": (s) => (nums(s)[3] * nums(s)[0]) / nums(s)[2] - nums(s)[1],
        "r2-25": (s) => (nums(s)[1] * nums(s)[2]) / nums(s)[3] - nums(s)[0],
        "r3-09": (s) => sum(nums(s)),
        "r3-11": (s) => (nums(s)[1] * nums(s)[2]) / nums(s)[0],
        "r3-16": (s) => nums(s)[1] - nums(s)[0],
        "r3-17": (s) => (nums(s)[2] * nums(s)[4]) / nums(s)[1],
        "r3-18": (s) => (nums(s)[1] * nums(s)[2]) / nums(s)[0],
        "r3-21": (s) => nums(s)[5] - (nums(s)[2] * nums(s)[4]) / nums(s)[1],
        "r3-23": (s) => (nums(s)[1] / 2) * 100 / (nums(s)[0] / 2 + nums(s)[2]),
        "r3-24": (s) => ((nums(s)[1] + nums(s)[3]) * 100) / (nums(s)[0] + nums(s)[2]),
        "r3-25": (s) => nums(s)[0] - (nums(s)[1] * nums(s)[2]) / nums(s)[3],
      },
      facts: {
        [D + "g1-1"]: (s) => pick(circled(s), (n) => SOLUTIONS.has(n)),
        [D + "c2"]: pairsBy(ROLE),
        [D + "a3"]: pairsBy(SOLUTE),
        [A + "g1-2"]: (s) => pick(circled(s), (n) => MORE_ALUM.has(n)),
        [A + "r1"]: (_s, p) => cell(p, "50", 1) / cell(p, "10", 1),
        [A + "d2"]: (_s, p) => cell(p, "백반", 2) - cell(p, "백반", 1),
        [S + "r3"]: (_s, p) => r2(cell(p, "다", 2) - cell(p, "나", 2)),
        [S + "a5"]: pairsBy(FLOAT),
        [S + "a1"]: stronger2,
        [S + "a2"]: stronger2,
        [S + "g3-2"]: stronger2,
        [S + "g4-3"]: strongest3,
        [S + "g1-1"]: byStrength("same"),
        [S + "g4-2"]: byStrength("more"),
        "r1-08": pairsBy(TERM),
        "r1-13": stronger2,
        "r1-22": byStrength("less"),
        "r2-08": pairsBy(SOLUTE),
        "r2-13": stronger2,
        "r2-22": byStrength("same"),
        "r3-08": pairsBy(PHEN),
        "r3-13": stronger2,
        "r3-22": byStrength("more"),
      },
      key: {
        [D + "c1"]: ["용해"],
        [D + "c3"]: ["설탕물", "소금물"],
        [D + "p1"]: ["각설탕을 물에 넣는다", "각설탕이 작은 알갱이로 부서진다", "설탕이 보이지 않게 물 전체에 고루 섞인다"],
        [D + "r1"]: ["설탕", "소금"],
        [D + "r2"]: ["넣은 가루의 종류"],
        [D + "r3"]: ["그대로 투명하고 가라앉는 것이 없다"],
        [D + "a2"]: ["흙이 물에 녹지 않아 시간이 지나면 가라앉기 때문이다"],
        [D + "a4"]: ["용액이다"],
        [D + "d1"]: ["이산화 탄소"],
        [D + "d2"]: ["아세톤"],
        [D + "g2-1"]: ["설탕 알갱이의 크기"],
        [D + "g2-3"]: ["조금 덜어 증발시켜 남는 것이 있는지 본다"],
        [D + "g3-2"]: ["같다"],
        [A + "c1"]: ["용질마다 녹는 양이 다르다"],
        [A + "c2"]: ["그 물에 녹을 수 있는 양보다 많이 넣었기 때문이다"],
        [A + "c3"]: ["따뜻한 물 50 mL"],
        [A + "p2"]: ["백반 알갱이가 생겨 가라앉는다"],
        [A + "r2"]: ["물의 온도"],
        [A + "r3"]: ["물의 온도가 높을수록 백반이 많이 녹는다"],
        [A + "a1"]: ["베이킹 소다"],
        [A + "a3"]: ["온도가 낮아져 녹아 있을 수 있는 양이 줄었기 때문이다"],
        [A + "a4"]: ["60 °C 물", "30 °C 물", "10 °C 물"],
        [A + "d1"]: ["백반은 온도에 따라 녹는 양이 크게 바뀌고, 소금은 조금만 바뀐다"],
        [A + "g2-1"]: ["물의 양"],
        [A + "g2-3"]: ["뜨거운 물에 백반을 녹을 만큼 녹인 뒤 식힌다"],
        [A + "g3-3"]: ["설탕이 소금보다 더 많이 녹았다"],
        [S + "c1"]: ["각설탕 5개를 녹인 설탕물"],
        [S + "c2"]: ["색깔이 더 진한 쪽이 더 진하다"],
        [S + "c3"]: ["더 진한 설탕물"],
        [S + "p1"]: ["방울토마토가 떠오를 수 있다"],
        [S + "p2"]: ["가", "다", "나"],
        [S + "r1"]: ["다"],
        [S + "r2"]: ["병원에서 쓰는 수액은 물에 포도당과 소금이 고르게 녹은 용액이라 몸에 넣기 알맞다"],
        [S + "a4"]: ["바닷물에는 소금 같은 물질이 녹아 있어 더 진하기 때문이다"],
        [S + "d2"]: ["사람이 물에 누워 쉽게 뜬다"],
        [S + "g1-3"]: ["나"],
        [S + "g2-1"]: ["녹이는 설탕의 양"],
        "r1-01": ["용질"],
        "r1-02": ["용액"],
        "r1-03": ["설탕물"],
        "r1-04": ["그대로 고루 섞여 있다"],
        "r1-05": ["용질마다 다르다"],
        "r1-06": ["60 °C 물 100 mL"],
        "r1-07": ["진하다"],
        "r1-10": ["소금을 물에 넣고 젓는다", "소금 알갱이가 점점 작아진다", "소금이 보이지 않게 고루 섞인다"],
        "r1-12": ["3숟가락"],
        "r1-14": ["더 진한 설탕물"],
        "r1-15": ["백반 알갱이가 생긴다"],
        "r1-19": ["나"],
        "r1-20": ["물에 녹지 않았다"],
        "r2-01": ["용매"],
        "r2-02": ["용해"],
        "r2-03": ["멸치 가루를 탄 물"],
        "r2-04": ["아주 작게 나뉘어 물속에 고루 섞여 있다"],
        "r2-05": ["어느 만큼부터 녹지 않고 남는다"],
        "r2-06": ["물 200 mL"],
        "r2-07": ["용액을 담은 컵의 모양을 본다"],
        "r2-10": ["따뜻한 물에 백반을 녹을 만큼 녹인다", "용액을 천천히 식힌다", "바닥에 생긴 백반 알갱이를 관찰한다"],
        "r2-12": ["설탕"],
        "r2-14": ["더 진한 소금물"],
        "r2-15": ["차가워져 녹아 있을 수 있는 양이 줄었기 때문이다"],
        "r2-19": ["가가 나보다 진하다"],
        "r2-20": ["같은 양을 덜어 증발시켜 남는 것이 있는지 본다"],
        "r3-01": ["용매"],
        "r3-02": ["투명하고 오래 두어도 가라앉는 것이 없다"],
        "r3-03": ["바닥에 가라앉는다"],
        "r3-04": ["물과 설탕의 무게를 더한 것과 같다"],
        "r3-05": ["더 많이 녹는다"],
        "r3-06": ["베이킹 소다"],
        "r3-07": ["색이 더 진한 쪽을 고른다"],
        "r3-10": ["물에서 방울토마토가 가라앉아 있다", "설탕을 조금 녹이면 중간까지 떠오른다", "방울토마토가 수면까지 떠오른다"],
        "r3-12": ["가"],
        "r3-14": ["용액의 진하기"],
        "r3-15": ["물을 차갑게 한다"],
        "r3-19": ["방울토마토의 크기와 물의 양"],
        "r3-20": ["물에 녹아 용액이 되었다"],
      },
    });
  });
});
