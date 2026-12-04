import { useSyncExternalStore } from "react";
import { property } from "./internal/json";
import { DEFAULT_PROXY_ORIGIN, parseProxyOrigin } from "./internal/proxy";

export interface Preferences {
  language: "system" | "en" | "ja" | "zh-Hans" | "zh-Hant";
  theme: "system" | "light" | "dark";
  appLock: { enabled: boolean; credentialId: string | null; idleMinutes: 1 | 5 | 15 };
  unreadBadge: boolean;
  keepPrivateOffline: boolean;
  softWrap: boolean;
  hideWhitespace: boolean;
  apiProxy: { enabled: boolean; origin: string };
  downloadProxy: { enabled: boolean; origin: string };
}

const STORAGE_KEY = "ghm-preferences";
const LANGUAGE_PREFERENCES = ["system", "en", "ja", "zh-Hans", "zh-Hant"] as const;
const DEFAULT_PREFERENCES: Preferences = {
  language: "system",
  theme: "system",
  appLock: { enabled: false, credentialId: null, idleMinutes: 5 },
  unreadBadge: false,
  keepPrivateOffline: true,
  softWrap: true,
  hideWhitespace: false,
  apiProxy: { enabled: false, origin: DEFAULT_PROXY_ORIGIN },
  downloadProxy: { enabled: true, origin: DEFAULT_PROXY_ORIGIN },
};

let current: Preferences | null = null;
const listeners = new Set<() => void>();

function oneOf<T>(allowed: readonly T[], value: unknown, fallback: T): T {
  return allowed.find((option) => option === value) ?? fallback;
}

function flag(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function proxy(
  value: unknown,
  fallback: { enabled: boolean; origin: string },
): { enabled: boolean; origin: string } {
  const origin = parseProxyOrigin(property(value, "origin"));
  return {
    enabled: flag(property(value, "enabled"), fallback.enabled),
    origin: origin ?? fallback.origin,
  };
}

function parse(stored: string | null): Preferences {
  if (stored === null) return DEFAULT_PREFERENCES;
  let raw: unknown;
  try {
    raw = JSON.parse(stored);
  } catch (error) {
    if (error instanceof SyntaxError) return DEFAULT_PREFERENCES;
    throw error;
  }
  const defaults = DEFAULT_PREFERENCES;
  const lock = property(raw, "appLock");
  const credentialId = property(lock, "credentialId");
  return {
    language: oneOf(LANGUAGE_PREFERENCES, property(raw, "language"), defaults.language),
    theme: oneOf(["system", "light", "dark"], property(raw, "theme"), defaults.theme),
    appLock: {
      enabled: flag(property(lock, "enabled"), defaults.appLock.enabled),
      credentialId: typeof credentialId === "string" ? credentialId : null,
      idleMinutes: oneOf([1, 5, 15], property(lock, "idleMinutes"), defaults.appLock.idleMinutes),
    },
    unreadBadge: flag(property(raw, "unreadBadge"), defaults.unreadBadge),
    keepPrivateOffline: flag(property(raw, "keepPrivateOffline"), defaults.keepPrivateOffline),
    softWrap: flag(property(raw, "softWrap"), defaults.softWrap),
    hideWhitespace: flag(property(raw, "hideWhitespace"), defaults.hideWhitespace),
    apiProxy: proxy(property(raw, "apiProxy"), defaults.apiProxy),
    downloadProxy: proxy(property(raw, "downloadProxy"), defaults.downloadProxy),
  };
}

function notify(): void {
  listeners.forEach((listener) => {
    listener();
  });
}

function storage(): Storage | null {
  try {
    if (typeof window !== "undefined") return window.localStorage;
  } catch {
    return null;
  }
  // Node exposes no localStorage in bare test environments.
  return typeof localStorage === "undefined" ? null : localStorage;
}

export function readPreferences(): Preferences {
  current ??= parse(storage()?.getItem(STORAGE_KEY) ?? null);
  return current;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function usePreferences(): Preferences {
  return useSyncExternalStore(subscribe, readPreferences);
}

export function setPreferences(patch: Partial<Preferences>): void {
  current = { ...readPreferences(), ...patch };
  storage()?.setItem(STORAGE_KEY, JSON.stringify(current));
  notify();
}

if (typeof window !== "undefined")
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    current = parse(event.newValue);
    notify();
  });
