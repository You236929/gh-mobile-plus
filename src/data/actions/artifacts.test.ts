import { describe, expect, it } from "vitest";
import { artifactDownloadUrl, type RunArtifact } from "./artifacts";

const ARTIFACT: RunArtifact = {
  id: 15569386476,
  name: "build",
  sizeInBytes: 1024,
  expired: false,
  createdAt: "2026-12-05T00:00:00Z",
};

describe("artifact download URL", () => {
  it("uses the web artifact URL through the default download proxy", () => {
    expect(artifactDownloadUrl("SlotSun", "dart_simple_live", 46806720902, ARTIFACT)).toBe(
      "https://cdn.gh-proxy.org/https://github.com/SlotSun/dart_simple_live/actions/runs/46806720902/artifacts/15569386476",
    );
  });
});
