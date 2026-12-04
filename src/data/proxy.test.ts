import { beforeEach, describe, expect, it } from "vitest";
import { readPreferences, setPreferences } from "./preferences";
import { apiOrigin, downloadUrl, parseProxyOrigin } from "./proxy";

const ORIGIN = "https://cdn.gh-proxy.org";

describe("network proxies", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("keeps the API proxy off and the download proxy on by default", () => {
    expect(apiOrigin()).toBeNull();
    expect(downloadUrl("https://raw.githubusercontent.com/o/r/main/README.md")).toBe(
      `${ORIGIN}/https://raw.githubusercontent.com/o/r/main/README.md`,
    );
  });

  it("rewrites only download hosts", () => {
    expect(downloadUrl("https://example.com/file.zip")).toBe("https://example.com/file.zip");
    expect(downloadUrl("https://github.com/o/r/releases/1.zip")).toBe(
      `${ORIGIN}/https://github.com/o/r/releases/1.zip`,
    );
  });

  it("accepts HTTPS origins without credentials and rejects anything else", () => {
    expect(parseProxyOrigin("https://relay.example.net/")).toBe("https://relay.example.net");
    expect(parseProxyOrigin("http://relay.example.net")).toBeNull();
    expect(parseProxyOrigin("https://user:pass@relay.example.net")).toBeNull();
  });

  it("routes API calls through the relay when enabled", () => {
    setPreferences({ apiProxy: { enabled: true, origin: ORIGIN } });
    expect(apiOrigin()).toBe(ORIGIN);
    expect(readPreferences().apiProxy.enabled).toBe(true);
  });

  it("leaves signed and private images direct", () => {
    expect(downloadUrl("https://private-user-images.githubusercontent.com/a.png?jwt=expired")).toBe(
      "https://private-user-images.githubusercontent.com/a.png?jwt=expired",
    );
    expect(downloadUrl("https://user-images.githubusercontent.com/a.png?jwt=expired")).toBe(
      "https://user-images.githubusercontent.com/a.png?jwt=expired",
    );
  });
});
