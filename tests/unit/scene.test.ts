import { describe, expect, it } from "vitest";
import { sceneColor, sceneMinFont, validateScene, type SceneConfig } from "@/lib/content/scene";

/** 과학 장면 그림 규칙 검사 (T116) */
const ok: SceneConfig = {
  alt: "지층이 쌓이는 과정",
  shapes: [
    { kind: "rect", x: 0, y: 200, w: 480, h: 100, fill: "sand", pattern: "sand" },
    { kind: "text", x: 240, y: 250, text: "모래", size: 20, frames: [1] },
    { kind: "ray", points: [[10, 10], [200, 100]] },
    { kind: "icon", x: 60, y: 60, char: "☀️" },
  ],
  frames: ["물이 흘러", "모래가 쌓여"],
};

describe("validateScene", () => {
  it("바른 그림은 문제가 없다", () => {
    expect(validateScene(ok)).toEqual([]);
  });

  it("글자가 작거나 그림 밖에 있거나 장면 번호가 틀리면 알려 준다", () => {
    const bad: SceneConfig = {
      alt: "",
      shapes: [
        { kind: "text", x: 600, y: 10, text: "밖", size: 12 },
        { kind: "rect", x: 0, y: 0, w: 10, h: 10, fill: "rainbow" as never },
        { kind: "line", x1: 0, y1: 0, x2: 10, y2: 10, frames: [3] },
        { kind: "path", d: "M0 0 L10 10 <script>" },
      ],
      frames: ["하나", "둘"],
    };
    const errs = validateScene(bad).join("\n");
    expect(errs).toContain("alt");
    expect(errs).toContain("그림 밖");
    expect(errs).toContain("글자 크기");
    expect(errs).toContain("색 rainbow");
    expect(errs).toContain("장면 번호 3");
    expect(errs).toContain("path d");
    expect(errs).toContain("장면 1 에 장면을 정해 둔 도형이 없다");
  });

  it("글자 최소 크기는 태블릿 그림 칸에서 18px 이상이 되게 정한다", () => {
    expect(sceneMinFont(470)).toBe(18);
    expect(sceneMinFont(480)).toBe(19);
  });

  it("색 이름과 #색", () => {
    expect(sceneColor("sand", "x")).toBe("#f3d58a");
    expect(sceneColor("#123456", "x")).toBe("#123456");
    expect(sceneColor(undefined, "x")).toBe("x");
  });
});
