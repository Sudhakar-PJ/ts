// 1. Base class with private `#` field, getter/setter, and static member
class Metric {
  static readonly version = 1; // lives on Metric itself, not instances

  readonly name: string;
  #count = 0; // true runtime private field

  constructor(name: string) {
    this.name = name;
  }

  get count(): number {
    return this.#count;
  }

  set count(value: number) {
    if (value < 0) {
      throw new RangeError("count cannot be negative");
    }
    this.#count = value;
  }

  increment(by = 1): void {
    this.count = this.#count + by; // goes through the setter for validation
  }

  describe(): string {
    return `${this.name}=${this.#count}`;
  }
}

// 2. Subclass with `extends` and `super`
class BoundedMetric extends Metric {
  readonly max: number;

  constructor(name: string, max: number) {
    super(name); // MUST come before accessing `this`!
    this.max = max;
  }

  override increment(by = 1): void {
    const next = Math.min(this.count + by, this.max);
    this.count = next;
  }

  override describe(): string {
    return `${super.describe()} (max ${this.max})`;
  }
}

const stars = new BoundedMetric("stars", 5);
stars.increment(3);
stars.increment(10); // clamped to max 5

console.log("1. describe:", stars.describe());
console.log("2. static on class:", Metric.version);
console.log("3. inherited static on subclass:", BoundedMetric.version);
console.log(
  "4. prototype chain:",
  Object.getPrototypeOf(BoundedMetric.prototype) === Metric.prototype,
);
console.log("5. instanceof Metric:", stars instanceof Metric);

// 6. Calling setter with negative value throws RangeError
try {
  stars.count = -1;
} catch (err) {
  console.log(
    "6. validation:",
    err instanceof Error ? err.message : String(err),
  );
}
