import { readFile } from "node:fs/promises";
import { filter, map, pipe, take } from "../lib/iter/index.ts";
import { classifyGhEvent } from "./sources/github/events.ts";

export interface PipelineOptions {
  filePath: string;
  limit?: number;
}

export interface PipelineResult {
  filePath: string;
  totalEvents: number;
  invalid: number;
  byType: Record<string, number>;
}

function* lines(text: string): Generator<string> {
  let start = 0;

  while (start < text.length) {
    const newlineIndex = text.indexOf("\n", start);
    if (newlineIndex === -1) {
      const rest = text.slice(start);
      yield rest.endsWith("\r") ? rest.slice(0, -1) : rest;
      return;
    }
    const line = text.slice(start, newlineIndex);
    yield line.endsWith("\r") ? line.slice(0, -1) : line;
    start = newlineIndex + 1;
  }
}

function tryParseJson(line: string): unknown {
  try {
    return JSON.parse(line) as unknown;
  } catch {
    return undefined;
  }
}

export async function runPipeline(
  options: PipelineOptions,
): Promise<PipelineResult> {
  const content = await readFile(options.filePath, "utf8");

  const classified = pipe(
    lines(content),
    filter((line) => line.length > 0),
    map(tryParseJson),
    map(classifyGhEvent),
  );

  const stream =
    options.limit !== undefined
      ? pipe(classified, take(options.limit))
      : classified;

  const byType: Record<string, number> = {};
  let totalEvents = 0;
  let invalid = 0;

  for (const event of stream) {
    if (event === null) {
      invalid++;
      continue;
    }

    totalEvents++;
    byType[event.type] = (byType[event.type] ?? 0) + 1;
  }
  return {
    filePath: options.filePath,
    totalEvents,
    invalid,
    byType,
  };
}
