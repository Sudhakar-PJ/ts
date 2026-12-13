// 1. Property descriptors: hidden defaults with Object.defineProperty
const repo: {name: string; readonlyId?: number} = {
    name: "weir"
}

Object.defineProperty(repo, "readonlyId", {
    value: 101,
})

console.log(
  "1. descriptor:",
  Object.getOwnPropertyDescriptor(repo, "readonlyId"),
);
console.log("2. Object.keys (enumerable only):", Object.keys(repo));

// Assigning to a non-writable property throws in ESM / strict mode
try {
  repo.readonlyId = 999;
} catch (err) {
  console.log(
    "3. write blocked:",
    err instanceof Error ? err.message : String(err),
  );
}

// 2. Proxy + Reflect: concierge enforcing positive numbers and logging reads
const rawCounts = {
    PushEvent: 10,
    get total(): number {
        return this.PushEvent;
    }
}

const guarded = new Proxy(rawCounts, {
    get(target, prop, receiver) {
        console.log(`[get] ${String(prop)}`);
        return Reflect.get(target, prop, receiver) as unknown
    },
    set(target, prop, value, receiver) {
        if(prop==="PushEvent" && (typeof value !== "number" || value < 0)) {
            return false
        }
        return Reflect.set(target, prop, value, receiver)
    }
})

console.log("4. read via proxy:", guarded.total);
guarded.PushEvent = 25
console.log("5. updated total:", guarded.total);

try {
  guarded.PushEvent = -5;
} catch (err) {
  console.log(
    "6. invalid write blocked:",
    err instanceof Error ? err.message : String(err),
  );
}

// 3. Side-by-side: target[prop] vs Reflect.get(target, prop, receiver)
const baseUser = {
    name: "Guest",
    get greeting(): string {
        return `Hello ${this.name}`
    }
}

function readWithoutReceiver(target: object, prop: PropertyKey): unknown {
  const descriptor = Object.getOwnPropertyDescriptor(target, prop);
  if (descriptor?.get) {
    // Calling the getter with `target` instead of `receiver` is the exact bug!
    return descriptor.get.call(target) as unknown;
  }
  return descriptor?.value as unknown;
}

const buggyProxy = new Proxy(baseUser, {
  get(target, prop) {
    console.log(`  [buggy get] ${String(prop)}`);
    return readWithoutReceiver(target, prop);
  },
});

const safeProxy = new Proxy(baseUser, {
    get(target, prop, receiver) {
    console.log(`  [safe get]  ${String(prop)}`);
    return Reflect.get(target, prop, receiver) as unknown;
  },
})

const buggyAdmin = Object.create(buggyProxy) as {
    name: string;
    readonly greeting: string;
}
buggyAdmin.name = "Admin"

const safeAdmin = Object.create(safeProxy) as {
  name: string;
  readonly greeting: string;
};
safeAdmin.name = "Admin";

console.log("7. buggy (target[prop]):", buggyAdmin.greeting);
console.log("8. safe  (Reflect.get): ", safeAdmin.greeting);