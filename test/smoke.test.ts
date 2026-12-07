import { describe, expect, it } from "vitest";

describe("smoke test", () => {
  it("runs Vitest with Typescript", () => {
    const sum = (a: number, b: number): number => a + b;
    expect(sum(2, 3)).toBe(5);
  });
});
