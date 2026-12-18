const miniDeck: Iterable<string> = {
  *[Symbol.iterator]() {
    yield "Ace";
    yield "King";
    yield "Queen";
  },
};
for (const card of miniDeck) {
  console.log("player 1 drew:", card);
}

console.log("Player 2's hand:", [...miniDeck]);

function* ticketDispenser(prefix: string): Generator<string, void, undefined> {
  console.log("[Dispenser Plugged in!]");
  let num = 1;

  while (num <= 3) {
    yield `${prefix}-${num}`; // Pause here and hand out one ticket
    num++;
  }
  console.log("  [Out of paper!]");
}

console.log("Step A: Creating dispenser...");
const deli = ticketDispenser("DELI");

console.log("Step B: Customer 1 arrives");
console.log("  Got:", deli.next());

console.log("Step C: Customer 2 arrives");
console.log("  Got:", deli.next());

console.log("Step D: Customer 3 & 4 arrive");
console.log("  Got:", deli.next());
console.log("  Got:", deli.next());

function* morningTasks(): Generator<string> {
  yield "Brush teeth";
  yield "Make coffee";
}

function* fullDayTasks(): Generator<string> {
  yield* morningTasks();
  yield* ["Check email", "Code"];
  yield "Sleep";
}

console.log([...fullDayTasks()]);

function* queryRows(): Generator<string> {
  console.log("  [DB] Connection opened");
  try {
    yield "Row 1: Alice";
    yield "Row 2: Bob";
    yield "Row 3: Charlie";
    yield "Row 4: Diana";
  } finally {
    // Runs BOTH when all 4 rows finish AND when the caller breaks early!
    console.log("  [DB] Connection closed cleanly");
  }
}

console.log("Reading only the first 2 rows:");
for (const row of queryRows()) {
  console.log("  Read:", row);
  if (row.includes("Bob")) {
    console.log("  Found Bob, stopping early!");
    break; // <-- Triggers queryRows.return() -> runs finally!
  }
}

async function* countdown(from: number): AsyncGenerator<number> {
  for (let i = from; i >= 1; i--) {
    // Wait 200ms before yielding each number
    await new Promise((resolve) => setTimeout(resolve, 200));
    yield i;
  }
}

for await (const n of countdown(3)) {
  console.log("T-minus:", n);
}

function* numbers(): Generator<number> {
  yield 1;
  yield 2;
}

// 1. The function itself is NOT iterable:
// for (const n of numbers) {} // ❌ TypeError: numbers is not iterable

// 2. Calling it returns a Generator OBJECT:
const gen = numbers();
console.log(typeof gen); // "object"

// 3. That object is BOTH an Iterable and an Iterator (pointing to itself):
console.log(gen[Symbol.iterator]() === gen); // true!

console.log(gen.next()); // { value: 1, done: false }
console.log(gen.next()); // { value: 2, done: false }
console.log(gen.next()); // { value: undefined, done: true }
