// 1. Closure capturing private state (each call to makeCounter gets its own scope)
function makeCounter(start = 0): () => number {
  let count = start;
  return () => {
    count += 1;
    return count;
  };
}

const counterA = makeCounter();
const counterB = makeCounter(12);
console.log("1. CounterA:", counterA(), counterA());
console.log("1. CounterB:", counterB());

// 2. Partial application: pre-configuring an argument
function hasEventType(expected: string): (event: { type: string }) => boolean {
  return (event) => event.type === expected;
}

const isStar = hasEventType("WatchEvent");
const events = [{ type: "PushEvent" }, { type: "WatchEvent" }];
console.log("2. stars:", events.filter(isStar));

// 3. IIFE + Module pattern: private state with a public API
const tracker = (() => {
  let total = 0;
  return {
    add(n: number): void {
      total += n;
    },
    value(): number {
      return total;
    },
  };
})();

tracker.add(3);
tracker.add(4);
console.log("3. tracker:", tracker.value());

// 4. Avoiding accidental memory retention
interface LargePayload {
  id: string;
  hugeData: string;
}

function makeSafeLogger(payload: LargePayload): () => string {
  // Extract only what the long-lived callback needs so `payload` can be GC'd
  const { id } = payload;
  return () => `processed:${id}`;
}

const logFn = makeSafeLogger({ id: "evt-42", hugeData: "x".repeat(10_000) });
console.log("4. safe logger:", logFn());
