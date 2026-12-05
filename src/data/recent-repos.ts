import { useMemo, useSyncExternalStore } from "react";
import type { AccountId } from "./session";
import { useActiveAccount } from "./session";

export interface RecentRepo {
  owner: string;
  name: string;
  visitedAt: number;
}

const MAX_RECENT = 8;
const EMPTY: readonly RecentRepo[] = [];
const EVENT = "ghm-recent-repos";
const cache = new Map<string, { raw: string | null; value: readonly RecentRepo[] }>();

function storageKey(accountId: AccountId): string {
  return `ghm-recent-repos:${String(accountId)}`;
}

export function parseRecent(raw: string | null): readonly RecentRepo[] {
  if (raw === null) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.flatMap((entry) => {
      if (typeof entry !== "object" || entry === null) return [];
      const record = entry as Record<string, unknown>;
      const { owner, name, visitedAt } = record;
      if (typeof owner !== "string" || typeof name !== "string" || typeof visitedAt !== "number") {
        return [];
      }
      return [{ owner, name, visitedAt }];
    });
  } catch {
    return [];
  }
}

function storage(): Storage | null {
  try {
    if (typeof window !== "undefined") return window.localStorage;
  } catch {
    return null;
  }
  return typeof localStorage === "undefined" ? null : localStorage;
}

export function addRecent(
  current: readonly RecentRepo[],
  owner: string,
  name: string,
  visitedAt: number,
): readonly RecentRepo[] {
  return [
    { owner, name, visitedAt },
    ...current.filter((repo) => repo.owner !== owner || repo.name !== name),
  ].slice(0, MAX_RECENT);
}

function read(accountId: AccountId): readonly RecentRepo[] {
  const store = storage();
  if (!store) return EMPTY;
  const key = storageKey(accountId);
  const raw = store.getItem(key);
  const cached = cache.get(key);
  if (cached !== undefined && cached.raw === raw) return cached.value;
  const value = parseRecent(raw);
  cache.set(key, { raw, value });
  return value;
}

// Chunks may hold separate module copies, so notify through the window.
function emit(): void {
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(listener: () => void): () => void {
  window.addEventListener(EVENT, listener);
  return () => {
    window.removeEventListener(EVENT, listener);
  };
}

export function rememberRepo(accountId: AccountId, owner: string, name: string): void {
  const store = storage();
  if (!store) return;
  const key = storageKey(accountId);
  const current = read(accountId);
  if (current[0]?.owner === owner && current[0].name === name) return;
  const next = addRecent(current, owner, name, Date.now());
  const raw = JSON.stringify(next);
  store.setItem(key, raw);
  cache.set(key, { raw, value: next });
  emit();
}

export function useRecentRepos(): readonly RecentRepo[] {
  const accountId = useActiveAccount().id;
  const value = useSyncExternalStore(
    subscribe,
    () => read(accountId),
    () => EMPTY,
  );
  return useMemo(() => value, [value]);
}
