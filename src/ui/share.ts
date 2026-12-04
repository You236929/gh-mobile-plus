export type ShareOutcome = "shared" | "copied" | "cancelled" | "failed";

/** System share sheet when available, clipboard otherwise. */
export async function shareLink(url: string, title: string): Promise<ShareOutcome> {
  try {
    if (typeof navigator.share === "function") {
      await navigator.share({ url, title });
      return "shared";
    }
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
    return "failed";
  }
}
