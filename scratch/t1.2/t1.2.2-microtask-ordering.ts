console.log("1: sync start");

setTimeout(() => {
  console.log("6: timer (macrotask)");

  void Promise.resolve().then(() => console.log("7b: promise inside timer"));
  process.nextTick(() => console.log("7a: nextTick inside timer"));
}, 0);

queueMicrotask(() => {
  console.log("3: queueMicrotask 1");
});

void Promise.resolve().then(() => {
  console.log("4: promise 1");
  queueMicrotask(() => console.log("5: nested queueMicrotask"));
});

process.nextTick(() => {
  console.log("?: top-level nextTick (watch where this lands in ESM!)");
});

console.log("2: sync end");
