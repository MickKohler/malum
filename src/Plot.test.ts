import { describe, expect, it } from "vitest";
import { sample } from "./Plot";

const plot = (expr: string, xMin = -5, xMax = 5) => sample({ expr, xMin, xMax, label: "" });

describe("sample", () => {
  it("draws a parabola as one path", () => {
    const curve = plot("x^2");
    expect(curve).not.toBeNull();
    expect(curve!.paths).toHaveLength(1);
    expect(curve!.yMin).toBeLessThan(0.5);
    expect(curve!.yMax).toBeGreaterThan(20);
  });

  it("returns null for an expression mathjs can't parse", () => {
    expect(plot("x^^2")).toBeNull();
  });

  it("returns null for an empty or reversed range", () => {
    expect(plot("x", 1, 1)).toBeNull();
    expect(plot("x", 2, -2)).toBeNull();
  });

  it("splits the curve at a pole instead of drawing a vertical line", () => {
    const curve = plot("1/x");
    expect(curve!.paths.length).toBeGreaterThanOrEqual(2);
  });

  it("leaves a gap where the function is undefined", () => {
    // sqrt of a negative number is complex in mathjs, so it is not drawn.
    const curve = plot("sqrt(x)");
    expect(curve!.paths).toHaveLength(1);
    expect(curve!.paths[0].startsWith("M")).toBe(true);
  });

  it("gives a constant function some height", () => {
    const curve = plot("3");
    expect(curve!.yMax - curve!.yMin).toBeGreaterThan(1);
  });
});
