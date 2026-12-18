import { parseArgs } from "./args.ts";
import { runPipeline } from "./pipeline.ts";

const HELP_TEXT = `ghstats - GH Archive statistics CLI

Usage:
  ghstats [--file <path>] [--limit <n>]
  ghstats --help | -h

Options:
  --file <path>   Local NDJSON file (default: test/fixtures/sample-hour.ndjson)
  --limit <n>     Stop after n events (dev only)
  --help, -h      Show this help message`;

const action = parseArgs(process.argv.slice(2));

switch (action.kind) {
  case "help":
    console.log(HELP_TEXT);
    break;

  case "usage-error":
    console.error(action.message);
    process.exitCode = 2;
    break;

  case "run": {
    try {
      const result = await runPipeline(
        action.limit !== undefined
          ? { filePath: action.filePath, limit: action.limit }
          : { filePath: action.filePath },
      );

      console.log(`File: ${result.filePath}`);
      console.log(
        `Valid events: ${result.totalEvents} | Invalid: ${result.invalid}`,
      );
      console.log("Events by type:");

      const sorted = Object.entries(result.byType).sort((a, b) => b[1] - a[1]);
      for (const [type, count] of sorted) {
        console.log(`  ${type}: ${count}`);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`Error: ${message}`);
      process.exitCode = 1;
    }
    break;
  }
}
