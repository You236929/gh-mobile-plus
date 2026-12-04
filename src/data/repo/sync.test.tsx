import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import type { ReactNode } from "react";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { installBrowserDoubles } from "../internal/test-doubles";
import { useForkSync, useSyncFork } from ".";

vi.mock("../session", () => ({ useActiveAccount: () => ({ id: 310, login: "mona" }) }));

const API = "https://api.github.com";
const OWNER = "octo-org";
const REPO = "hello-mobile";
const UPSTREAM = { owner: "mona", name: "hello-mobile", branch: "main" };
const server = setupServer(
  http.post("/auth/token", () =>
    HttpResponse.json({ accessToken: "gho_sync_fixture", expiresAt: null }),
  ),
);
let client: QueryClient;

function wrapper({ children }: { children: ReactNode }): ReactNode {
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

beforeAll(() => {
  server.listen({ onUnhandledFrame: "error" });
});
beforeEach(() => {
  installBrowserDoubles();
  client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
});
afterEach(() => {
  cleanup();
  client.clear();
  server.resetHandlers();
  vi.restoreAllMocks();
});
afterAll(() => {
  server.close();
});

describe("fork sync", () => {
  it("maps the comparison against the upstream branch", async () => {
    server.use(
      http.get(`${API}/repos/${OWNER}/${REPO}/compare/:head`, ({ request }) => {
        expect(request.url).toContain(`mona%3Amain...main`);
        return HttpResponse.json({ status: "behind", ahead_by: 0, behind_by: 4 });
      }),
    );
    const { result } = renderHook(() => useForkSync(OWNER, REPO, "main", UPSTREAM), { wrapper });
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data).toEqual({
      upstream: UPSTREAM,
      branch: "main",
      aheadBy: 0,
      behindBy: 4,
      position: "behind",
    });
  });

  it("stays quiet when the upstream branch is gone", async () => {
    server.use(
      http.get(`${API}/repos/${OWNER}/${REPO}/compare/:head`, () =>
        HttpResponse.json({ message: "Not Found" }, { status: 404 }),
      ),
    );
    const { result } = renderHook(() => useForkSync(OWNER, REPO, "main", UPSTREAM), { wrapper });
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data).toBeNull();
  });

  it("does not compare without an upstream", () => {
    let requests = 0;
    server.use(
      http.get(`${API}/repos/${OWNER}/${REPO}/compare/:head`, () => {
        requests++;
        return HttpResponse.json({ status: "identical", ahead_by: 0, behind_by: 0 });
      }),
    );
    const { result } = renderHook(() => useForkSync(OWNER, REPO, "main", null), { wrapper });
    expect(result.current.fetchStatus).toBe("idle");
    expect(requests).toBe(0);
  });

  it("merges the upstream branch into the fork", async () => {
    const calls: unknown[] = [];
    server.use(
      http.post(`${API}/repos/${OWNER}/${REPO}/merge-upstream`, async ({ request }) => {
        calls.push(await request.json());
        return HttpResponse.json({ merge_type: "fast-forward", base_branch: "main" });
      }),
    );
    const { result } = renderHook(() => useSyncFork(OWNER, REPO, "main"), { wrapper });
    await act(async () => {
      await expect(result.current.mutateAsync()).resolves.toEqual({
        merge_type: "fast-forward",
        base_branch: "main",
      });
    });
    expect(calls).toEqual([{ branch: "main" }]);
  });

  it("reports conflicts from the upstream merge", async () => {
    server.use(
      http.post(`${API}/repos/${OWNER}/${REPO}/merge-upstream`, () =>
        HttpResponse.json({ message: "merge conflict between base and head" }, { status: 409 }),
      ),
    );
    const { result } = renderHook(() => useSyncFork(OWNER, REPO, "main"), { wrapper });
    await act(async () => {
      await expect(result.current.mutateAsync()).rejects.toMatchObject({ kind: "conflict" });
    });
  });
});
