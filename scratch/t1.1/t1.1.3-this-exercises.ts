// 1. Implicit vs Default binding (and losing `this` when detaching a method)
const counter = {
  name: "events",
  describe(): string {
    return `counter:${this.name}`;
  },
};

console.log("1. implicit:", counter.describe()); // `this` is `counter`

// eslint-disable-next-line @typescript-eslint/unbound-method -- intentional lost-`this` demo
const detached = counter.describe;
try {
  // In ESM/strict mode, `this` is `undefined`, so `this.name` throws TypeError
  console.log(detached());
} catch (err) {
  console.log("1. detached:", err instanceof Error ? err.message : String(err));
}

// 2. Explicit & Hard binding: call, apply, bind
function formatRepo(
  this: { owner: string },
  repo: string,
  stars: number,
): string {
  return `${this.owner}/${repo} (${stars}★)`;
}

const org = { owner: "nodejs" };
console.log("2. call:", formatRepo.call(org, "node", 100));
console.log("2. apply:", formatRepo.apply(org, ["undici", 50]));

const boundToOrg = formatRepo.bind(org);
console.log("2. bind:", boundToOrg("llhttp", 20));
// Hard binding cannot be overridden by .call()
console.log(
  "2. bind wins over call:",
  boundToOrg.call({ owner: "other" }, "citgm", 5),
);

// 3. `new` binding
class Box {
  label: string;
  constructor(label: string) {
    this.label = label;
  }
}
const box = new Box("ghstats");
console.log("3. new:", box.label);

// 4. Arrow function: lexical `this` captured where defined
const poller = {
  source: "gharchive",
  makeArrowReader(): () => string {
    // Arrow captures `this` from makeArrowReader(), where `this` is `poller`
    return () => `arrow:${this.source}`;
  },
  // An arrow directly on an object literal captures the outer module's `this` (undefined!)
  topArrow: () => "no-own-this",
};

const reader = poller.makeArrowReader();
console.log("4. arrow captured:", reader());
// Even .call() cannot change an arrow function's `this`
console.log("4. arrow ignores call:", reader.call({ source: "hijacked" }));
console.log("4. topArrow:", poller.topArrow());
