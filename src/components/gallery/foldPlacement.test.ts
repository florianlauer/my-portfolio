import { describe, expect, it } from "vite-plus/test";
import { columnStarts, foldPlacement } from "./foldPlacement";

describe("columnStarts", () => {
  it("splits equal photos evenly across the columns", () => {
    expect(columnStarts([1, 1, 1, 1, 1, 1, 1, 1], 4)).toEqual([0, 2, 4, 6]);
  });

  it("gives a tall photo a column of its own", () => {
    expect(columnStarts([3, 1, 1, 1], 2)).toEqual([0, 1]);
  });

  it("puts the extra photo in the first column when the count does not divide evenly", () => {
    expect(columnStarts([1, 1, 1, 1, 1], 2)).toEqual([0, 3]);
  });

  it("leaves the trailing columns empty when there are fewer photos than columns", () => {
    expect(columnStarts([1.33, 0.75], 4)).toEqual([0, 1]);
  });

  it("has no columns without photos", () => {
    expect(columnStarts([], 3)).toEqual([]);
  });
});

describe("foldPlacement", () => {
  const portraits = Array.from({ length: 24 }, () => ({ width: 3, height: 4 }));

  it("marks the top photo of every column in the 2, 3 and 4 column layouts", () => {
    expect([...foldPlacement(portraits).columnTops].sort((a, b) => a - b)).toEqual([
      0, 6, 8, 12, 16, 18,
    ]);
  });

  it("loads each column top and the photo before it eagerly, and nothing else", () => {
    expect([...foldPlacement(portraits).eager].sort((a, b) => a - b)).toEqual([
      0, 5, 6, 7, 8, 11, 12, 15, 16, 17, 18,
    ]);
  });

  it("is empty without photos", () => {
    const { columnTops, eager } = foldPlacement([]);
    expect(columnTops.size + eager.size).toBe(0);
  });
});
