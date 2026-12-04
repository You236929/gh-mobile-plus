import { describe, expect, it } from "vitest";
import { addRecent, parseRecent } from "./recent-repos";

describe("recent repositories", () => {
  it("keeps the latest visit on top and deduplicates", () => {
    const first = addRecent([], "octo", "hello", 1);
    const second = addRecent(first, "octo", "world", 2);
    const third = addRecent(second, "octo", "hello", 3);
    expect(third.map((repo) => repo.name)).toEqual(["hello", "world"]);
    expect(third[0]?.visitedAt).toBe(3);
  });

  it("caps the list at eight repositories", () => {
    let list = addRecent([], "octo", "repo-0", 0);
    for (let index = 1; index < 10; index += 1) {
      list = addRecent(list, "octo", `repo-${String(index)}`, index);
    }
    expect(list.length).toBe(8);
    expect(list[0]?.name).toBe("repo-9");
  });

  it("ignores malformed entries", () => {
    expect(parseRecent(JSON.stringify([{ owner: "octo" }, null]))).toEqual([]);
    expect(parseRecent("{")).toEqual([]);
  });
});
