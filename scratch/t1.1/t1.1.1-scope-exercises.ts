// 1. Lexical scope: inner() sees outerVar from where it was DEFINED, not where it is called
function makeReader(): () => string {
  const secret = "from-definition-site";
  return function read(): string {
    return secret;
  };
}
const secret = "from-call-site";
void secret;
console.log("1. lexical:", makeReader()());

// 2. var ignores block scope; let/const respect it
function blockVsFunction(): void {
  if (true) {
    // eslint-disable-next-line no-var
    var leaked = "I escaped the if-block";
    const stayed = "I stayed inside";
    void stayed;
  }
  console.log("2. var leaked:", leaked);
}
blockVsFunction();

// 3. Temporal Dead Zone (TDZ): let/const cannot be read before their declaration
function tdzDemo(): void {
  try {
    // @ts-expect-error intentional TDZ access before declaration
    console.log(beforeInit);
  } catch (err) {
    console.log(
      "3. TDZ caught:",
      err instanceof Error ? err.message : String(err),
    );
  }
  const beforeInit = "now initialized";
  void beforeInit;
}
tdzDemo();

// 4. Loop binding: var shares one binding; let creates one per iteration
const varFns: Array<() => number> = [];
// eslint-disable-next-line no-var
for (var i = 0; i < 3; i++) {
  varFns.push(() => i);
}

const letFns: Array<() => number> = [];
for (let j = 0; j < 3; j++) {
  letFns.push(() => j);
}

console.log(
  "4. var loop:",
  varFns.map((fn) => fn()),
);
console.log(
  "4. let loop:",
  letFns.map((fn) => fn()),
);
