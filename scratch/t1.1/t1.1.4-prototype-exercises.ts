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
