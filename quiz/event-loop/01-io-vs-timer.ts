import { readFile } from "node:fs";

setTimeout(() => console.log("A: timer 20ms"), 20);

readFile(import.meta.filename, () => {
  setTimeout(() => console.log("B: io timer 0ms"), 0);
  setImmediate(() => console.log("C: io immediate"));

  // Simulate 30ms of synchronous CPU work blocking the Poll phase
  const end = Date.now() + 30;
  while (Date.now() < end) {}
  console.log("D: io sync work done");
});

console.log("E: top-level");
