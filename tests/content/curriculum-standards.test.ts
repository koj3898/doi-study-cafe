import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadAllNodes, loadExtraNodes } from "@/lib/content/loader";

/**
 * T270 초5~중3 성취기준 연결표 (content/meta/curriculum-standards.json).
 * 네 과목의 공식 성취기준 코드가 빠짐없이 있고, 연결한 노드가 실제로 있으며,
 * 초5~중3 정규 단원 노드가 모두 어떤 성취기준(또는 확장 노드 사유)에 연결되는지 본다.
 * 일부만 다루거나(partial) 다루는 노드가 없는(gap) 성취기준은 사유를 적고, 목록이 뜻하지 않게 바뀌면 알려 준다.
 * T277: 고등 영어(공통영어1·2, 영어Ⅰ·Ⅱ, 영어 독해와 작문) 83개 코드도 같은 표에 두고, 아직 만들지 않은 단원의 코드만 gap 으로 둔다.
 * T340: 고등 과학(통합과학1·2, 일반 선택 4과목, 진로 선택 8과목) 225개 코드도 과학 표에 노드 단위로 두고, 아직 만들지 않은 단원의 코드만 gap 으로 둔다.
 * T420: 고등 국어(공통국어1·2, 화법과 언어, 독서와 작문, 문학) 71개 코드도 국어 표에 단원 단위로 두고, 아직 만들지 않은 단원의 코드만 gap 으로 둔다.
 * T302: 고등 수학(공통수학1·2, 대수, 미적분Ⅰ, 확률과 통계) 93개 코드도 수학 표에 노드 단위로 두고, 아직 만들지 않은 단원의 코드만 gap 으로 둔다.
 */
type Coverage = "full" | "partial" | "gap";
type Standard = { code: string; text?: string; nodes: string[]; coverage: Coverage; note?: string };
type SubjectMap = { notice: string; granularity: "unit" | "node"; standards: Standard[]; enrichment: { node: string; reason: string }[] };
const map = JSON.parse(readFileSync(join(process.cwd(), "content/meta/curriculum-standards.json"), "utf8")) as {
  subjects: Record<"korean" | "english" | "math" | "science", SubjectMap>;
};

const grades = new Set(["e5", "e6", "m1", "m2", "m3", "h1", "h2", "h3"]);
const unitNodes = loadAllNodes().filter((n) => grades.has(n.grade));
const allIds = new Map([...unitNodes, ...loadExtraNodes()].map((n) => [n.id, n]));

/** 공식 성취기준 수: 국어 초35·중51, 영어 초20·중21, 수학 초45·중60, 과학 초51·중87 */
const expected = {
  korean: { e: 35, m: 51, prefix: ["6국", "9국"] },
  english: { e: 20, m: 21, prefix: ["6영", "9영"] },
  math: { e: 45, m: 60, prefix: ["6수", "9수"] },
  science: { e: 51, m: 87, prefix: ["6과", "9과"] },
} as const;

/** T277 고등 영어 과목별 공식 성취기준 수 (국가교육위원회 고시 제2024-3호 [별책 14]) */
const englishHigh = { "10공영1": 16, "10공영2": 17, "12영Ⅰ": 16, "12영Ⅱ": 17, "12영독": 17 } as const;
const highCode = /^(10공영[12]-0[12]-\d\d|12영[ⅠⅡ]-0[12]-\d\d|12영독0[12]-\d\d)$/;
/** T302 고등 수학 과목별 성취기준 수 (한국교육과정평가원 최소 성취수준 보장지도 자료의 성취기준별 표로 대조) */
const mathHigh = { "10공수1": 19, "10공수2": 20, "12대수": 18, "12미적Ⅰ": 20, "12확통": 16 } as const;
const mathHighCode = /^(10공수[12]-0[1-4]-\d\d|12대수0[1-3]-\d\d|12미적Ⅰ-0[1-3]-\d\d|12확통0[1-3]-\d\d)$/;
/** T340 고등 과학 과목별 성취기준 수 (통합과학은 한국교육과정평가원 최소 성취수준 보장 지도 자료로 대조, 나머지는 공개 정리본) */
const scienceHigh = {
  "10통과1": 16, "10통과2": 15, "12물리": 18, "12화학": 15, "12생과": 19, "12지구": 16,
  "12역학": 16, "12전자": 17, "12물에": 14, "12반응": 14, "12세포": 18, "12유전": 17, "12지시": 15, "12행우": 15,
} as const;
const sciHighCode = /^(10통과[12]-0[1-3]-\d\d|12(물리|화학|생과|지구|역학|전자|물에|반응|세포|유전|지시|행우)0[1-4]-\d\d)$/;
const sciCourseOf = (code: string) => (code.startsWith("10통과") ? code.slice(0, 5) : code.slice(0, 4));
/** T420 고등 국어 과목별 성취기준 수 (화법과 언어·독서와 작문은 한국교육과정평가원 최소 성취수준 보장지도 자료로 대조, 나머지는 공개 정리본) */
const koreanHigh = { "10공국1": 14, "10공국2": 15, "12화언": 15, "12독작": 15, "12문학": 12 } as const;
const koHighCode = /^(10공국[12]-0[1-6]-\d\d|12(화언|독작|문학)01-\d\d)$/;
const koCourseOf = (code: string) => (code.startsWith("10공국") ? code.slice(0, 5) : code.slice(0, 4));
const isHigh = (code: string) => highCode.test(code) || mathHighCode.test(code) || sciHighCode.test(code) || koHighCode.test(code);
const mathCourseOf = (code: string) => (code.startsWith("10공수") ? code.slice(0, 5) : code.startsWith("12미적Ⅰ") ? "12미적Ⅰ" : code.slice(0, 4));
const courseOf = (code: string) => (code.startsWith("12영독") ? "12영독" : code.split("-")[0]);

/** en-high-sequence.md 전체 흐름 표: (학년, 폴더) → 코드 */
const highPlan = readFileSync(join(process.cwd(), "docs/curriculum/en-high-sequence.md"), "utf8")
  .split("\n")
  .map((line) => line.split("|").map((c) => c.trim()))
  .filter((c) => /^고[123]$/.test(c[1] ?? "") && /^`w\d\d-[a-z0-9-]+`$/.test(c[6] ?? ""))
  .map((c) => ({ grade: `h${c[1].slice(1)}`, folder: c[6].replace(/`/g, ""), codes: c[5].split(",").map((x) => x.trim()) }));
const highUnitDir = (u: { grade: string; folder: string }) => join(process.cwd(), "content/english/high", u.grade, u.folder);

/** 감사 결과 일부만 다루거나 빠진 성취기준. 보완하면 여기서 빼고 연결표를 full 로 고친다 */
const knownIncomplete: Record<keyof typeof expected, Partial<Record<string, Coverage>>> = {
  korean: {},
  english: {},
  math: {},
  science: {},
};

describe("T270 초5~중3 성취기준 연결표", () => {
  for (const [subject, want] of Object.entries(expected) as [keyof typeof expected, (typeof expected)[keyof typeof expected]][]) {
    const s = map.subjects[subject];

    it(`${subject}: 공식 성취기준 코드가 모두 한 번씩 있다`, () => {
      const all = s.standards.map((x) => x.code);
      expect(new Set(all).size).toBe(all.length);
      const codes = all.filter((c) => !isHigh(c));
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
        if (isHigh(st.code)) continue;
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

  describe("T277 고등 영어", () => {
    const high = map.subjects.english.standards.filter((st) => isHigh(st.code));

    it("과목별 공식 성취기준 코드가 모두 있고 문장이 있다", () => {
      const count: Record<string, number> = {};
      for (const st of high) {
        count[courseOf(st.code)] = (count[courseOf(st.code)] ?? 0) + 1;
        expect(st.text?.length ?? 0, st.code).toBeGreaterThan(10);
      }
      expect(count).toEqual(englishHigh);
    });

    it("순서 문서의 24단원이 코드를 빠짐없이 나눠 맡는다", () => {
      expect(highPlan).toHaveLength(24);
      expect(highPlan.map((u) => u.grade).filter((g, i, a) => a.indexOf(g) === i)).toEqual(["h1", "h2", "h3"]);
      const planned = new Set(highPlan.flatMap((u) => u.codes));
      expect([...planned].sort()).toEqual(high.map((st) => st.code).sort());
    });

    it("만든 단원의 코드는 full 이고 그 단원 노드가 모두 연결되며, 아직 없는 단원만의 코드는 gap 이다", () => {
      for (const st of high) {
        const code = st.code;
        const units = highPlan.filter((u) => u.codes.includes(code));
        const built = units.filter((u) => existsSync(highUnitDir(u)));
        if (built.length === 0) {
          expect(st.coverage, code).toBe("gap");
          expect(st.nodes, code).toEqual([]);
          expect(st.note?.length ?? 0, code).toBeGreaterThan(10);
          continue;
        }
        expect(st.coverage, code).toBe("full");
        for (const u of built) {
          // 노드 ID 는 en.<학년>.<폴더의 주제>.<이름> (예: w01-start → en.h1.start.words)
          const ids = unitNodes.filter((n) => n.subject === "english" && n.id.startsWith(`en.${u.grade}.${u.folder.slice(4)}.`)).map((n) => n.id);
          expect(ids.length, `${u.grade}/${u.folder}`).toBe(4);
          for (const id of ids) expect(st.nodes, `${code} → ${id}`).toContain(id);
        }
        for (const id of st.nodes) expect(allIds.get(id)?.grade, `${code} → ${id}`).toMatch(/^h[123]$/);
      }
    });
  });

  describe("T420 고등 국어", () => {
    const high = map.subjects.korean.standards.filter((st) => koHighCode.test(st.code));
    /** k-high-sequence.md 전체 흐름 표: (학년, 폴더) → 코드 */
    const plan = readFileSync(join(process.cwd(), "docs/curriculum/k-high-sequence.md"), "utf8")
      .split("\n")
      .map((line) => line.split("|").map((c) => c.trim()))
      .filter((c) => /^고[123]$/.test(c[1] ?? "") && /^`w\d\d-[a-z0-9-]+`$/.test(c[6] ?? ""))
      .map((c) => ({ grade: `h${c[1].slice(1)}`, folder: c[6].replace(/`/g, ""), codes: c[5].split(",").map((x) => x.trim()) }));
    const unitDir = (u: { grade: string; folder: string }) => join(process.cwd(), "content/korean/high", u.grade, u.folder);

    it("과목별 성취기준 코드가 모두 있고 문장이 있다", () => {
      const count: Record<string, number> = {};
      for (const st of high) {
        count[koCourseOf(st.code)] = (count[koCourseOf(st.code)] ?? 0) + 1;
        expect(st.text?.length ?? 0, st.code).toBeGreaterThan(10);
      }
      expect(count).toEqual(koreanHigh);
    });

    it("순서 문서의 24단원이 코드를 빠짐없이 한 번씩 나눠 맡는다", () => {
      expect(plan).toHaveLength(24);
      for (const g of ["h1", "h2", "h3"]) expect(plan.filter((u) => u.grade === g), g).toHaveLength(8);
      const codes = plan.flatMap((u) => u.codes);
      expect(new Set(codes).size).toBe(codes.length);
      expect([...codes].sort()).toEqual(high.map((st) => st.code).sort());
    });

    it("만든 단원의 코드는 full 이고 그 단원 노드 4개가 모두 연결되며, 아직 없는 단원의 코드는 gap 이다", () => {
      for (const st of high) {
        const u = plan.find((x) => x.codes.includes(st.code))!;
        if (!existsSync(unitDir(u))) {
          expect(st.coverage, st.code).toBe("gap");
          expect(st.nodes, st.code).toEqual([]);
          expect(st.note?.length ?? 0, st.code).toBeGreaterThan(10);
          continue;
        }
        expect(st.coverage, st.code).toBe("full");
        // 노드 ID 는 k.<학년>.<폴더의 주제>.<이름> (예: w01-dialogue → k.h1.dialogue.coop)
        const ids = unitNodes.filter((n) => n.subject === "korean" && n.id.startsWith(`k.${u.grade}.${u.folder.slice(4)}.`)).map((n) => n.id);
        expect(ids.length, `${u.grade}/${u.folder}`).toBe(4);
        expect([...st.nodes].sort(), st.code).toEqual([...ids].sort());
      }
    });
  });

  describe("T302 고등 수학", () => {
    const high = map.subjects.math.standards.filter((st) => mathHighCode.test(st.code));
    /** h-math-sequence.md 전체 흐름 표: (학년, 폴더) → 코드, 단원별 노드 표: 노드 → 코드 */
    const doc = readFileSync(join(process.cwd(), "docs/curriculum/h-math-sequence.md"), "utf8").split("\n").map((line) => line.split("|").map((c) => c.trim()));
    const plan = doc
      .filter((c) => /^고[123]$/.test(c[1] ?? "") && /^`w\d\d-[a-z0-9-]+`$/.test(c[6] ?? ""))
      .map((c) => ({ grade: `h${c[1].slice(1)}`, folder: c[6].replace(/`/g, ""), codes: c[5].split(",").map((x) => x.trim()) }));
    const nodeRows = doc.filter((c) => /^m\.h[123]\.[a-z0-9.-]+$/.test(c[2] ?? "")).map((c) => ({ id: c[2], codes: c[5].split(",").map((x) => x.trim()) }));

    it("과목별 성취기준 코드가 모두 있고 문장이 있다", () => {
      const count: Record<string, number> = {};
      for (const st of high) {
        count[mathCourseOf(st.code)] = (count[mathCourseOf(st.code)] ?? 0) + 1;
        expect(st.text?.length ?? 0, st.code).toBeGreaterThan(10);
      }
      expect(count).toEqual(mathHigh);
    });

    it("순서 문서의 34단원이 코드를 빠짐없이 나눠 맡는다", () => {
      expect(plan).toHaveLength(34);
      expect(plan.filter((u) => u.grade === "h1")).toHaveLength(15);
      expect(plan.filter((u) => u.grade === "h2")).toHaveLength(13);
      expect(plan.filter((u) => u.grade === "h3")).toHaveLength(6);
      expect([...new Set(plan.flatMap((u) => u.codes))].sort()).toEqual(high.map((st) => st.code).sort());
    });

    it("만든 고등 수학 노드는 모두 노드 표에 있고, 표의 코드에 연결된다. 노드가 없는 코드만 gap 이다", () => {
      const built = unitNodes.filter((n) => n.subject === "math" && /^h[123]$/.test(n.grade));
      for (const n of built) {
        const row = nodeRows.find((r) => r.id === n.id);
        expect(row, `${n.id} 노드 표`).toBeDefined();
        for (const code of row!.codes) expect(high.find((st) => st.code === code)?.nodes, `${code} → ${n.id}`).toContain(n.id);
      }
      for (const st of high) {
        if (st.nodes.length === 0) {
          expect(st.coverage, st.code).toBe("gap");
          expect(st.note?.length ?? 0, st.code).toBeGreaterThan(10);
        } else {
          expect(st.coverage, st.code).toBe("full");
          for (const id of st.nodes) expect(allIds.get(id)?.grade, `${st.code} → ${id}`).toMatch(/^h[123]$/);
        }
      }
    });
  });

  describe("T340 고등 과학", () => {
    const high = map.subjects.science.standards.filter((st) => sciHighCode.test(st.code));
    /** h-science-sequence.md 전체 흐름 표: (학년, 폴더) → 코드, 단원별 노드 표: 노드 → 코드 */
    const doc = readFileSync(join(process.cwd(), "docs/curriculum/h-science-sequence.md"), "utf8").split("\n").map((line) => line.split("|").map((c) => c.trim()));
    const plan = doc
      .filter((c) => /^고[123]$/.test(c[1] ?? "") && /^`w\d\d-[a-z0-9-]+`$/.test(c[6] ?? ""))
      .map((c) => ({ grade: `h${c[1].slice(1)}`, folder: c[6].replace(/`/g, ""), codes: c[5].split(",").map((x) => x.trim()) }));
    const nodeRows = doc.filter((c) => /^s\.h[123]\.[a-z0-9.-]+$/.test(c[2] ?? "")).map((c) => ({ id: c[2], codes: c[5].split(",").map((x) => x.trim()) }));

    it("과목별 성취기준 코드가 모두 있고 문장이 있다", () => {
      const count: Record<string, number> = {};
      for (const st of high) {
        count[sciCourseOf(st.code)] = (count[sciCourseOf(st.code)] ?? 0) + 1;
        expect(st.text?.length ?? 0, st.code).toBeGreaterThan(10);
      }
      expect(count).toEqual(scienceHigh);
    });

    it("순서 문서의 66단원이 코드를 빠짐없이 한 번씩 나눠 맡는다", () => {
      expect(plan).toHaveLength(66);
      expect(plan.filter((u) => u.grade === "h1")).toHaveLength(12);
      expect(plan.filter((u) => u.grade === "h2")).toHaveLength(24);
      expect(plan.filter((u) => u.grade === "h3")).toHaveLength(30);
      const codes = plan.flatMap((u) => u.codes);
      expect(new Set(codes).size).toBe(codes.length);
      expect([...codes].sort()).toEqual(high.map((st) => st.code).sort());
    });

    it("만든 고등 과학 노드는 모두 노드 표에 있고, 표의 코드에 연결된다. 노드가 없는 코드만 gap 이다", () => {
      const built = unitNodes.filter((n) => n.subject === "science" && /^h[123]$/.test(n.grade));
      for (const n of built) {
        const row = nodeRows.find((r) => r.id === n.id);
        expect(row, `${n.id} 노드 표`).toBeDefined();
        for (const code of row!.codes) expect(high.find((st) => st.code === code)?.nodes, `${code} → ${n.id}`).toContain(n.id);
      }
      for (const st of high) {
        if (st.nodes.length === 0) {
          expect(st.coverage, st.code).toBe("gap");
          expect(st.note?.length ?? 0, st.code).toBeGreaterThan(10);
        } else {
          expect(st.coverage, st.code).toBe("full");
          for (const id of st.nodes) expect(allIds.get(id)?.grade, `${st.code} → ${id}`).toMatch(/^h[123]$/);
        }
      }
    });
  });

  it("수학·과학은 노드 단위로 연결하고 성취기준 문장을 함께 둔다", () => {
    for (const subject of ["math", "science"] as const) {
      expect(map.subjects[subject].granularity).toBe("node");
      for (const st of map.subjects[subject].standards) expect(st.text?.length ?? 0, st.code).toBeGreaterThan(10);
    }
  });
});
