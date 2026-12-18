import { describe, expect, it } from "vitest";
import {
  batch,
  enumerate,
  filter,
  map,
  pipe,
  take,
} from "../src/lib/iter/index.ts";

describe("iter (sync lazy operators)", () => {
  it("maps, filters, and takes items in a pipe", () => {
    const result = pipe(
      [1, 2, 3, 4, 5, 6],
      filter((n) => n % 2 === 0),
      map((n) => n * 10),
      take(2),
    );
    expect([...result]).toEqual([20, 40]);
  });
  it("supports pipe with zero operators", () => {
    expect([...pipe([1, 2, 3])]).toEqual([1, 2, 3]);
  });
  it("batches items into fixed-size chunks plus a final partial chunk", () => {
    expect([...pipe([1, 2, 3, 4, 5], batch(2))]).toEqual([[1, 2], [3, 4], [5]]);
    expect([...pipe([6, 7, 8, 9], batch(3))]).toEqual([[6, 7, 8], [9]]);
    expect([...pipe([], batch(3))]).toEqual([]);
  });
  it("enumertes items with 0-based indices", () => {
    expect([...pipe(["a", "b", "c"], enumerate())]).toEqual([
      [0, "a"],
      [1, "b"],
      [2, "c"],
    ]);
  });
  it("is lazy: pills nothing until consumed, and works on infinite sequesnces", () => {
    const pulled: number[] = [];
    function* naturals(): Generator<number> {
      let n = 1;
      while (true) {
        pulled.push(n);
        yield n++;
      }
    }
    const pipeline = pipe(
      naturals(),
      filter((n) => n % 2 === 1),
      map((n) => n * 10),
      take(3),
    );
    expect(pulled).toEqual([]);
    expect([...pipeline]).toEqual([10, 30, 50]);
    expect(pulled).toEqual([1, 2, 3, 4, 5]);
  });
  it("pulls zero items for take(0)", () => {
    let started = false;
    function* source(): Generator<number> {
      started = true;
      yield 1;
    }
    expect([...pipe(source(), take(0))]).toEqual([]);
    expect(started).toBe(false);
  });
  it("runs upstream finally cleanup when take() stops early", () => {
    let cleanedUp = false;
    function* resourceStream(): Generator<number> {
      try {
        yield 1;
        yield 2;
        yield 3;
        yield 4;
      } finally {
        cleanedUp = true;
      }
    }
    const result = [
      ...pipe(
        resourceStream(),
        map((n) => n * 10),
        take(2),
      ),
    ];

    expect(result).toEqual([10, 20]);
    expect(cleanedUp).toBe(true);
  });
  it("runs upstream finally cleanup when for...of breaks early", () => {
    let cleanedUp = false;

    function* resourceStream(): Generator<string> {
      try {
        yield "line-1";
        yield "line-2";
        yield "line-3";
      } finally {
        cleanedUp = true;
      }
    }
    const seen: string[] = [];
    for (const line of pipe(
      resourceStream(),
      map((s) => s.toUpperCase()),
    )) {
      seen.push(line);
      if (seen.length === 1) {
        break;
      }
    }

    expect(seen).toEqual(["LINE-1"]);
    expect(cleanedUp).toBe(true);
  });
  it("throws RangeError on invalid take() or batch() sizes", () => {
    expect(() => take(-1)).toThrow(RangeError);
    expect(() => take(1.5)).toThrow(RangeError);
    expect(() => batch(0)).toThrow(RangeError);
    expect(() => batch(-2)).toThrow(RangeError);
    expect(() => batch(2.5)).toThrow(RangeError);
  });
});
