import { afterEach, expect, test, vi } from "vitest";
import { shareLink } from "./share.ts";

const LINK = "https://github.com/octocat/Hello-World";
const TITLE = "octocat/Hello-World";

function stub(key: "share" | "clipboard", value: unknown): void {
  Object.defineProperty(navigator, key, { configurable: true, value });
}

afterEach(() => {
  Reflect.deleteProperty(navigator, "share");
  Reflect.deleteProperty(navigator, "clipboard");
  vi.restoreAllMocks();
});

test("shares through the system sheet", async () => {
  const share = vi.fn().mockResolvedValue(undefined);
  stub("share", share);

  await expect(shareLink(LINK, TITLE)).resolves.toBe("shared");
  expect(share).toHaveBeenCalledWith({ url: LINK, title: TITLE });
});

test("copies the link when there is no share sheet", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  stub("clipboard", { writeText });

  await expect(shareLink(LINK, TITLE)).resolves.toBe("copied");
  expect(writeText).toHaveBeenCalledWith(LINK);
});

test("treats a dismissed share sheet as cancelled", async () => {
  stub("share", vi.fn().mockRejectedValue(new DOMException("Dismissed", "AbortError")));

  await expect(shareLink(LINK, TITLE)).resolves.toBe("cancelled");
});

test("reports a failed copy", async () => {
  stub("clipboard", {
    writeText: vi.fn().mockRejectedValue(new DOMException("Denied", "NotAllowedError")),
  });

  await expect(shareLink(LINK, TITLE)).resolves.toBe("failed");
});
