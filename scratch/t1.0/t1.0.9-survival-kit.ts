// 1. Variable & function annotations
const appName = "ghstats";
function greet(name: string, count: number): string {
  return `${name} (#${count})`;
}

// 2. interface & type union
type OutputFormat = "json" | "markdown";

interface RunConfig {
  readonly app: string;
  format: OutputFormat;
}

const config: RunConfig = {
  app: appName,
  format: "markdown",
};

// 3. unknown + typeof narrowing
function describeInput(value: unknown): string {
  if (typeof value === "string")
    return `test(${value.length}): ${value.toUpperCase()}`;
  if (typeof value === "number") return `number(${value.toFixed(2)})`;
  return "other";
}

// 4. Simple generics (with noUncheckedIndexedAccess!)
function first<T>(xs: readonly T[]): T | undefined {
  return xs[0];
}

const items: Array<string> = ["PushEvent", "WatchEvent"];
const head = first(items);

// 5. Intentional type error caught by tsc (verified with @ts-expect-error)
// @ts-expect-error number is not assignable to OutputFormat
const badFormat: OutputFormat = 40;
void badFormat;

console.log(greet(config.app, 1));
console.log(
  describeInput("hello"),
  "|",
  describeInput(3.14159),
  "|",
  describeInput(true),
);
console.log("First:", head ?? "(Empty)");
