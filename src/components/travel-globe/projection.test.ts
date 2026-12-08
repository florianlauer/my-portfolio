import { describe, expect, it } from "vite-plus/test";
import { phiFacing, projectLocation } from "./projection";

describe("projectLocation", () => {
  it("puts a location turned toward the viewer on the vertical axis, above center when north", () => {
    const point = projectLocation([46.6, 2.4], { phi: phiFacing(2.4), theta: 0 });
    expect(point.x).toBeCloseTo(0.5);
    expect(point.y).toBeLessThan(0.5);
    expect(point.visible).toBe(true);
  });

  it("hides the opposite side of the globe", () => {
    const point = projectLocation([0, 182.4], { phi: phiFacing(2.4), theta: 0 });
    expect(point.x).toBeCloseTo(0.5);
    expect(point.visible).toBe(false);
  });

  it("moves a facing point down when the globe tilts its north pole toward the viewer", () => {
    const upright = projectLocation([0, 0], { phi: phiFacing(0), theta: 0 });
    const tilted = projectLocation([0, 0], { phi: phiFacing(0), theta: 0.3 });
    expect(upright.y).toBeCloseTo(0.5);
    expect(tilted.y).toBeGreaterThan(0.5);
  });
});
