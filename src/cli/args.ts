export type CliAction =
  | { kind: "help" }
  | { kind: "usage-error"; message: string };

export function parseArgs(argv: readonly string[]): CliAction {
  if (argv.length === 0 || argv.includes("--help") || argv.includes("-h")) {
    return { kind: "help" };
  }

  const first = argv[0];
  return {
    kind: "usage-error",
    message: `Unknown argument: ${first ?? ""}. Run with --help for usage.`,
  };
}
