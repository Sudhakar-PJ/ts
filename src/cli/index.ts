import { parseArgs } from "./args.ts";

const HELP_TEXT = `ghstats - GH Archive statistics CLI

Usage:
  ghstats --help | -h show this help message`;

const action = parseArgs(process.argv.slice(2));

switch (action.kind) {
  case "help":
    console.log(HELP_TEXT);
    break;
  case "usage-error":
    console.error(action.message);
    process.exitCode = 2;
    break;
}
