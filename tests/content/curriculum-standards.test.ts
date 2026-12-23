import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadAllNodes, loadExtraNodes } from "@/lib/content/loader";

/**
 * T270 초5~중3 성취기준 연결표 (content/meta/curriculum-standards.json).
 * 네 과목의 공식 성취기준 코드가 빠짐없이 있고, 연결한 노드가 실제로 있으며,
 * 초5~중3 정규 단원 노드가 모두 어떤 성취기준(또는 확장 노드 사유)에 연결되는지 본다.
 * 일부만 다루거나(partial) 다루는 노드가 없는(gap) 성취기준은 사유를 적고, 목록이 뜻하지 않게 바뀌면 알려 준다.
 */
type Coverage = "full" | "partial" | "gap";
type Standard = { code: string; text?: string; nodes: string[]; coverage: Coverage; note?: string };
type SubjectMap = { notice: string; granularity: "unit" | "node"; standards: Standard[]; enrichment: { node: string; reason: string }[] };
const map = JSON.parse(readFileSync(join(process.cwd(), "content/meta/curriculum-standards.json"), "utf8")) as {
  subjects: Record<"korean" | "english" | "math" | "science", SubjectMap>;
};

const grades = new Set(["e5", "e6", "m1", "m2", "m3"]);
const unitNodes = loadAllNodes().filter((n) => grades.has(n.grade));
const allIds = new Map([...unitNodes, ...loadExtraNodes()].map((n) => [n.id, n]));

/** 공식 성취기준 수: 국어 초35·중51, 영어 초20·중21, 수학 초45·중60, 과학 초51·중87 */
const expected = {
  korean: { e: 35, m: 51, prefix: ["6국", "9국"] },
  english: { e: 20, m: 21, prefix: ["6영", "9영"] },
  math: { e: 45, m: 60, prefix: ["6수", "9수"] },
  science: { e: 51, m: 87, prefix: ["6과", "9과"] },
} as const;

/** 감사 결과 일부만 다루거나 빠진 성취기준. 보완하면 여기서 빼고 연결표를 full 로 고친다 */
const knownIncomplete: Record<keyof typeof expected, Partial<Record<string, Coverage>>> = {
  korean: {},
  english: {},
  math: { "6수01-12": "partial", "6수04-03": "partial", "6수04-06": "partial", "9수04-04": "gap" },
  science: {
    "6과03-03": "partial",
    "6과04-03": "gap",
    "6과05-03": "partial",
    "6과06-01": "partial",
    "6과08-01": "partial",
    "6과09-04": "partial",
    "6과11-03": "partial",
    "6과14-01": "partial",
    "6과14-04": "gap",
    "9과02-03": "partial",
    "9과09-01": "partial",
    "9과09-04": "partial",
    "9과11-02": "partial",
    "9과11-03": "gap",
    "9과14-03": "partial",
    "9과17-02": "gap",
    "9과18-03": "partial",
  },
};

describe("T270 초5~중3 성취기준 연결표", () => {
  for (const [subject, want] of Object.entries(expected) as [keyof typeof expected, (typeof expected)[keyof typeof expected]][]) {
    const s = map.subjects[subject];

    it(`${subject}: 공식 성취기준 코드가 모두 한 번씩 있다`, () => {
      const codes = s.standards.map((x) => x.code);
      expect(new Set(codes).size).toBe(codes.length);
      expect(codes.filter((c) => c.startsWith(want.prefix[0])).length).toBe(want.e);
      expect(codes.filter((c) => c.startsWith(want.prefix[1])).length).toBe(want.m);
      for (const c of codes) expect(c).toMatch(/^[69](국|영|수|과)\d\d-\d\d$/);
    });

    it(`${subject}: 연결한 노드가 실제로 있고 과목이 같다`, () => {
      for (const st of s.standards) {
        for (const id of st.nodes) {
          const node = allIds.get(id);
          expect(node, `${st.code} → ${id}`).toBeDefined();
          expect(node?.subject).toBe(subject);
        }
      }
      for (const e of s.enrichment) {
        expect(allIds.get(e.node)?.subject, e.node).toBe(subject);
        expect(e.reason.length).toBeGreaterThan(10);
      }
    });

    it(`${subject}: 초5~중3 정규 단원 노드가 모두 성취기준이나 확장 사유에 연결된다`, () => {
      const used = new Set([...s.standards.flatMap((st) => st.nodes), ...s.enrichment.map((e) => e.node)]);
      const missing = unitNodes.filter((n) => n.subject === subject && !used.has(n.id)).map((n) => n.id);
      expect(missing).toEqual([]);
    });

    it(`${subject}: 일부만 다루거나 빠진 성취기준은 사유가 있고 목록이 고정돼 있다`, () => {
      const incomplete: Record<string, Coverage> = {};
      for (const st of s.standards) {
        if (st.coverage === "full") {
          expect(st.nodes.length, st.code).toBeGreaterThan(0);
          continue;
        }
        incomplete[st.code] = st.coverage;
        expect(st.note?.length ?? 0, st.code).toBeGreaterThan(10);
        if (st.coverage === "gap") expect(st.nodes, st.code).toEqual([]);
        else expect(st.nodes.length, st.code).toBeGreaterThan(0);
      }
      expect(incomplete).toEqual(knownIncomplete[subject]);
    });
  }

  it("수학·과학은 노드 단위로 연결하고 성취기준 문장을 함께 둔다", () => {
    for (const subject of ["math", "science"] as const) {
      expect(map.subjects[subject].granularity).toBe("node");
      for (const st of map.subjects[subject].standards) expect(st.text?.length ?? 0, st.code).toBeGreaterThan(10);
    }
  });
});
