setTimeout(() => {
  console.log("A: timeout 1");
  void Promise.resolve().then(() => console.log("B: promise inside timeout 1"));
}, 0);

setTimeout(() => {
  console.log("C: timeout 2");
  process.nextTick(() => console.log("D: nextTick inside timeout 2"));
}, 0);

void Promise.resolve()
  .then(() => {
    console.log("E: promise 1");
    return Promise.resolve();
  })
  .then(() => {
    console.log("F: promise 2 (chained)");
  });

console.log("G: sync");
