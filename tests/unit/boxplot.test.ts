import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { BoxPlot } from "@/components/visual/BoxPlot";
import { fiveNumber, iqr, medianOf, parseValues } from "@/lib/stats/boxplot";

describe("상자그림 다섯 수 (T268)", () => {
  it("개수가 짝수면 아래쪽·위쪽 절반의 중앙값이 사분위수", () => {
    expect(fiveNumber([3, 5, 7, 9, 11, 13, 15, 17])).toEqual({ min: 3, q1: 6, median: 10, q3: 14, max: 17 });
  });
  it("개수가 홀수면 가운데 값은 어느 절반에도 넣지 않는다", () => {
    expect(fiveNumber([1, 2, 3, 4, 5, 6, 7, 8, 9])).toEqual({ min: 1, q1: 2.5, median: 5, q3: 7.5, max: 9 });
  });
  it("늘어놓지 않은 자료도 먼저 정렬한다", () => {
    expect(fiveNumber([12, 4, 17, 9, 20, 6, 15, 10]).q3).toBe(16);
    expect(iqr([1, 3, 4, 6, 8, 9, 12, 14])).toBe(7);
  });
  it("자료가 하나이거나 없을 때", () => {
    expect(fiveNumber([5])).toEqual({ min: 5, q1: 5, median: 5, q3: 5, max: 5 });
    expect(Number.isNaN(fiveNumber([]).median)).toBe(true);
    expect(Number.isNaN(medianOf([]))).toBe(true);
  });
  it("쉼표·띄어쓰기로 적은 수를 읽고 수가 아닌 것은 뺀다", () => {
    expect(parseValues("3, 5,8  12，x 2.5")).toEqual([3, 5, 8, 12, 2.5]);
    expect(parseValues("  ")).toEqual([]);
  });
  it("그림과 다섯 수, 내 자료 입력 칸을 그린다", () => {
    const html = renderToStaticMarkup(
      createElement(BoxPlot, { config: { caption: "자료", min: 0, max: 20, step: 5, sets: [{ label: "가", values: [3, 5, 7, 9, 11, 13, 15, 17] }], showValues: true, editable: true } }),
    );
    expect(html).toContain("제1사분위수 6");
    expect(html).toContain("내 자료로 상자그림 그려 보기");
    expect(html).toContain("<svg");
  });
});

describe("상자그림 눈금 (T268, Codex 지적)", () => {
  it("자료가 눈금 안이면 그대로, 밖이면 넓힌다", async () => {
    const { axisFor } = await import("@/components/visual/BoxPlot");
    expect(axisFor(0, 20, 2, [3, 17])).toEqual({ lo: 0, hi: 20, step: 2 });
    const a = axisFor(0, 20, 2, [30, 40, 50, 60]);
    expect(a.lo).toBeLessThanOrEqual(0);
    expect(a.hi).toBeGreaterThanOrEqual(60);
    expect(a.step).toBe(10);
  });
  it("그림 글자는 폭 440 기준 20 이라 470px 칸에서도 18px 이상이다", () => {
    const html = renderToStaticMarkup(createElement(BoxPlot, { config: { min: 0, max: 20, step: 5, sets: [{ label: "가", values: [1, 2, 3, 4] }] } }));
    expect(html).toContain('viewBox="0 0 440');
    expect(html).toContain('font-size="20"');
    expect((470 / 440) * 20).toBeGreaterThanOrEqual(18);
  });
});
