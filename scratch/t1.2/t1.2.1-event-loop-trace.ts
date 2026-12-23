import { readFile } from "node:fs";

console.log("1: main script start");

// Top-level: nondeterministic relative to setImmediate
setTimeout(() => {
  console.log("top-level setTimeout(0)");
}, 0);

setImmediate(() => {
  console.log("top-level setImmediate");
});

// Inside an I/O callback (Poll phase): Check always comes before Timers
readFile(import.meta.filename, () => {
  console.log("2: inside readFile I/O callback (Poll phase)");

  setTimeout(() => {
    console.log("3b: I/O setTimeout(0) (Timers phase, next tick)");
  }, 0);

  setImmediate(() => {
    console.log("3a: I/O setImmediate (Check phase, right after Poll)");
  });
});

console.log("1b: main script end");
