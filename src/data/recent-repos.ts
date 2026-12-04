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
const listeners = new Set<() => void>();
const cache = new Map<string, readonly RecentRepo[]>();

function storageKey(accountId: AccountId): string {
  return `ghm-recent-repos:${String(accountId)}`;
}

function parse(raw: string | null): readonly RecentRepo[] {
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

function available(): boolean {
  return typeof localStorage !== "undefined";
}

function read(accountId: AccountId): readonly RecentRepo[] {
  if (!available()) return [];
  const key = storageKey(accountId);
  const cached = cache.get(key);
  if (cached !== undefined) return cached;
  const value = parse(localStorage.getItem(key));
  cache.set(key, value);
  return value;
}

function emit(): void {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function rememberRepo(accountId: AccountId, owner: string, name: string): void {
  if (!available()) return;
  const key = storageKey(accountId);
  const current = read(accountId);
  if (current[0]?.owner === owner && current[0].name === name) return;
  const next = [
    { owner, name, visitedAt: Date.now() },
    ...current.filter((repo) => repo.owner !== owner || repo.name !== name),
  ].slice(0, MAX_RECENT);
  localStorage.setItem(key, JSON.stringify(next));
  cache.set(key, next);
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
