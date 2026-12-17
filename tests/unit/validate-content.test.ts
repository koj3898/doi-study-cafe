import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { validateConceptNode } from "@/lib/content/validate";

const samplePath = join(process.cwd(), "content/math/elementary/e5/w04-fractions/m.e5.frac.simplify.json");
const loadSample = () => JSON.parse(readFileSync(samplePath, "utf8")) as Record<string, unknown>;

describe("validateConceptNode", () => {
  it("예시 노드(약분)는 통과한다", () => {
    expect(validateConceptNode(loadSample())).toEqual({ valid: true });
  });

  it("필수 필드가 빠지면 실패하고 빠진 필드 이름을 알려 준다", () => {
    const broken = loadSample();
    delete broken.stages;
    const result = validateConceptNode(broken);
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.issues.some((i) => i.message.includes("stages"))).toBe(true);
    }
  });

  it("분모가 0인 정답은 실패한다", () => {
    const broken = loadSample() as { stages: { apply: { problems: { answer: { value: number[] } }[] } } };
    broken.stages.apply.problems[0].answer.value = [3, 0];
    expect(validateConceptNode(broken).valid).toBe(false);
  });
});
