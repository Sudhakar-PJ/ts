export interface BaseGhEvent {
  id: string;
  actor: {
    id: number;
    login: string;
  };
  repo: {
    id: number;
    name: string;
  };
  created_at: string;
}

export interface WatchEvent extends BaseGhEvent {
  type: "WatchEvent";
}

export interface PushEvent extends BaseGhEvent {
  type: "PushEvent";
}

export interface PullRequestEvent extends BaseGhEvent {
  type: "PullRequestEvent";
}

export interface UnknownEvent extends BaseGhEvent {
  type: "UnknownEvent";
  rawType: string;
}

export type GhEvent = WatchEvent | PushEvent | PullRequestEvent | UnknownEvent;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isBaseGhEvent(value: unknown): value is BaseGhEvent {
  if (!isRecord(value)) return false;
  if (typeof value.id !== "string") return false;
  if (typeof value.created_at !== "string") return false;

  if (!isRecord(value.actor)) return false;
  if (typeof value.actor.id !== "number") return false;
  if (typeof value.actor.login !== "string") return false;

  if (!isRecord(value.repo)) return false;
  if (typeof value.repo.id !== "number") return false;
  if (typeof value.repo.name !== "string") return false;

  return true;
}

export function isWatchEvent(value: unknown): value is WatchEvent {
  return isRecord(value) && value.type === "WatchEvent" && isBaseGhEvent(value);
}

export function isPushEvent(value: unknown): value is PushEvent {
  return isRecord(value) && value.type === "PushEvent" && isBaseGhEvent(value);
}

export function isPullRequestEvent(value: unknown): value is PullRequestEvent {
  return (
    isRecord(value) && value.type === "PullRequestEvent" && isBaseGhEvent(value)
  );
}

export function classifyGhEvent(value: unknown): GhEvent | null {
  if (isWatchEvent(value)) return value;
  if (isPushEvent(value)) return value;
  if (isPullRequestEvent(value)) return value;

  if (
    isRecord(value) &&
    typeof value.type === "string" &&
    isBaseGhEvent(value)
  ) {
    return {
      id: value.id,
      actor: value.actor,
      repo: value.repo,
      created_at: value.created_at,
      type: "UnknownEvent",
      rawType: value.type,
    };
  }

  return null;
}
