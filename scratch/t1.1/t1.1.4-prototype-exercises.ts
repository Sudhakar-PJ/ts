// 1. Prototype chain via Object.create
interface MetricProto {
  kind: string;
  describe(): string;
}

const baseMetric: MetricProto = {
  kind: "generic",
  describe(): string {
    return `[${this.kind}]`;
  },
};

interface CounterMetric extends MetricProto {
  name: string;
  count: number;
}

// `eventsMetric` delegates to `baseMetric`
const eventsMetric = Object.create(baseMetric) as CounterMetric;
eventsMetric.name = "events";
eventsMetric.count = 42;

console.log("1. inherited method:", eventsMetric.describe());
console.log(
  "1. prototype link:",
  Object.getPrototypeOf(eventsMetric) === baseMetric,
);
console.log(Object.getPrototypeOf(eventsMetric));
console.log(Object.getPrototypeOf(baseMetric));

// 2. Shadowing: writing sets an own property on the instance, leaving the prototype untouched
eventsMetric.kind = "counter";
console.log("2. shadowed:", eventsMetric.describe());
console.log("2. baseMetric.kind still:", baseMetric.kind);

// 3. Fn.prototype vs [[Prototype]] on built-in arrays
const nums = [1, 2, 3];
console.log(
  "3. Array.prototype === getPrototypeOf(nums):",
  Object.getPrototypeOf(nums) === Array.prototype,
);
console.log(
  "3. prototype of Array.prototype === Object.prototype:",
  Object.getPrototypeOf(Array.prototype) === Object.prototype,
);
console.log(
  "3. top of chain is null:",
  Object.getPrototypeOf(Object.prototype) === null,
);

// 4. Object.create(null): a clean dictionary with no inherited keys
const normalObj: Record<string, number> = {};
const cleanDict = Object.create(null) as Record<string, number>;

console.log("4. normalObj has 'toString' in chain:", "toString" in normalObj);
console.log("4. cleanDict has 'toString' in chain:", "toString" in cleanDict);
console.log("4. cleanDict prototype:", Object.getPrototypeOf(cleanDict));

console.log(eventsMetric.__proto__);
console.log(Object.getPrototypeOf(eventsMetric));
console.log(baseMetric.__proto__);
console.log(Object.getPrototypeOf(baseMetric));

// 5. `.prototype` on a constructor/class vs `[[Prototype]]` (`__proto__`) on instances
class Tracker {
  name: string;
  count = 0;

  constructor(name: string) {
    this.name = name;
  }

  // Methods defined here are placed on `Tracker.prototype`, NOT copied onto each instance
  increment(): void {
    this.count += 1;
  }
}

const t1 = new Tracker("stars");
const t2 = new Tracker("forks");

// `Tracker` (the factory) has `.prototype` — the shared toolbox holding `increment`
console.log(
  "5. increment lives on Tracker.prototype:",
  Object.hasOwn(Tracker.prototype, "increment"),
);
console.log(
  "5. increment is NOT an own property of t1:",
  Object.hasOwn(t1, "increment"),
);

// Both instances' [[Prototype]] (`__proto__`) point to that exact same `Tracker.prototype` object
console.log(
  "5. getPrototypeOf(t1) === Tracker.prototype:",
  Object.getPrototypeOf(t1) === Tracker.prototype,
);
console.log(
  "5. getPrototypeOf(t2) === Tracker.prototype:",
  Object.getPrototypeOf(t2) === Tracker.prototype,
);

// Both share the exact same function reference in memory
console.log("5. same method reference:", t1.increment === t2.increment);

// Plain instances do NOT have a `.prototype` property (`undefined`)
console.log("5. 'prototype' in t1:", "prototype" in t1);
