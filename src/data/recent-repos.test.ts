import { beforeEach, describe, expect, it } from "vitest";
import { rememberRepo } from "./recent-repos";

const ACCOUNT = 7;

describe("recent repositories", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("keeps the latest visit on top and deduplicates", () => {
    rememberRepo(ACCOUNT, "octo", "hello");
    rememberRepo(ACCOUNT, "octo", "world");
    rememberRepo(ACCOUNT, "octo", "hello");
    const stored: unknown = JSON.parse(localStorage.getItem("ghm-recent-repos:7") ?? "[]");
    expect(Array.isArray(stored)).toBe(true);
    if (!Array.isArray(stored)) throw new Error("Missing storage fixture");
    expect(stored.map((entry: { name: string }) => entry.name)).toEqual(["hello", "world"]);
  });

  it("caps the list at eight repositories", () => {
    for (let index = 0; index < 10; index += 1) {
      rememberRepo(ACCOUNT, "octo", `repo-${String(index)}`);
    }
    const stored: unknown = JSON.parse(localStorage.getItem("ghm-recent-repos:7") ?? "[]");
    expect(Array.isArray(stored) ? stored.length : 0).toBe(8);
  });

  it("ignores malformed entries", () => {
    localStorage.setItem("ghm-recent-repos:7", JSON.stringify([{ owner: "octo" }, null]));
    rememberRepo(ACCOUNT, "octo", "hello");
    const stored: unknown = JSON.parse(localStorage.getItem("ghm-recent-repos:7") ?? "[]");
    expect(Array.isArray(stored) ? stored[0] : null).toMatchObject({
      owner: "octo",
      name: "hello",
    });
  });
});
