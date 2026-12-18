import path from "node:path";

export type CliAction =
  | { kind: "help" }
  | { kind: "run"; filePath: string; limit?: number }
  | { kind: "usage-error"; message: string };

const DEFAULT_FIXTURE = path.join("test", "fixtures", "sample-hour.ndjson");

export function parseArgs(argv: readonly string[]): CliAction {
  if (argv.includes("--help") || argv.includes("-h")) {
    return { kind: "help" };
  }

  let filePath = DEFAULT_FIXTURE;
  let limit: number | undefined;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === undefined) continue;

    if (arg === "--file") {
      const value = argv[i + 1];
      if (value === undefined || value.startsWith("-")) {
        return {
          kind: "usage-error",
          message: "Missing value for --file. Run with --help for usage.",
        };
      }
      filePath = value;
      i++;
      continue;
    }

    if (arg === "--limit") {
      const raw = argv[i + 1];
      if (raw === undefined || raw.startsWith("-")) {
        return {
          kind: "usage-error",
          message: "Missing value for --limit. Run with --help for usage.",
        };
      }
      const parsed = Number(raw);
      if (raw.trim() === "" || !Number.isInteger(parsed) || parsed < 0) {
        return {
          kind: "usage-error",
          message: `Invalid --limit value "${raw}": expected a non-negative integer.`,
        };
      }
      limit = parsed;
      i++;
      continue;
    }

    return {
      kind: "usage-error",
      message: `Unknown argument: ${arg}. Run with --help for usage.`,
    };
  }

  return limit !== undefined
    ? { kind: "run", filePath, limit }
    : { kind: "run", filePath };
}
