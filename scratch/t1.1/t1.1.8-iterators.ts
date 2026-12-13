// 1. Custom reusable iterable via [Symbol.iterator]()
function countUp(start: number, end: number): Iterable<number> {
  return {
    [Symbol.iterator](): Iterator<number> {
      let current = start;
      return {
        next(): IteratorResult<number> {
          if (current <= end) {
            return { value: current++, done: false };
          }
          return { value: undefined, done: true };
        },
      };
    },
  };
}

const nums = countUp(1, 3);
console.log("1a. First pass:", [...nums]);
console.log("1b. Second pass (reusable!):", [...nums]);

// 2. Generators are lazy: nothing runs until consumed
function* lazyLines(lines: string[]): Generator<string, void, undefined> {
  console.log("  [gen] started");
  for (const line of lines) {
    console.log(`  [gen] yielding "${line}"`);
    yield line;
  }
  console.log("  [gen] finished naturally");
}

console.log("\n2. Calling generator (watch what does NOT print yet):");
const gen = lazyLines(["event-1", "event-2", "event-3"]);
console.log("  calling next() once:", gen.next());
console.log("  calling next() twice:", gen.next());
console.log("  remainder via for...of:");
for (const line of gen) {
  console.log("  got:", line);
}
console.log("  second loop over same generator:", [...gen]);

// 3. yield* delegation to flatten iterables/generators
function* batchA(): Generator<string> {
  yield "PushEvent";
  yield "WatchEvent";
}

function* batchB(): Generator<string> {
  yield "IssuesEvent";
}

function* allEvents(): Generator<string> {
  yield* batchA();
  yield* batchB();
}

console.log("\n3. yield* combined:", [...allEvents()]);

// 4. Early exit triggers return() -> finally runs for cleanup
function* readWithCleanup(total: number): Generator<number> {
  console.log("  [resource] opened");
  try {
    for (let i = 1; i <= total; i++) {
      yield i;
    }
    console.log("  [resource] reached end naturally");
  } finally {
    console.log("  [resource] closed (cleanup ran!)");
  }
}

console.log("\n4. Breaking out of for...of early:");
for (const item of readWithCleanup(5)) {
  console.log("  processing:", item);
  if (item === 2) {
    console.log("  breaking early!");
    break;
  }
}

// 5. Brief preview of Symbol.asyncIterator (deep dive in T1.2.5 / ITER-I2)
async function* asyncCount(n: number): AsyncGenerator<number> {
  for (let i = 1; i <= n; i++) {
    await Promise.resolve();
    yield i;
  }
}

console.log("\n5. Async iterable preview:");
for await (const value of asyncCount(3)) {
  console.log("  async value:", value);
}