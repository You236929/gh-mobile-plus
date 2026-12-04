import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isGitHubError } from "../errors";
import { apiPath, rest } from "../internal/client";
import { accountKey, PRIVATE_QUERY, STALE_TIME } from "../internal/query";
import { useActiveAccount } from "../session";
import type { RepoRef } from "../types";

export type ForkPosition = "identical" | "ahead" | "behind" | "diverged";

export interface ForkUpstream extends RepoRef {
  branch: string;
}

export interface ForkSyncStatus {
  upstream: ForkUpstream;
  branch: string;
  aheadBy: number;
  behindBy: number;
  position: ForkPosition;
}

interface CompareResponse {
  status: ForkPosition;
  ahead_by: number;
  behind_by: number;
}

interface MergeUpstreamResponse {
  merge_type: "fast-forward" | "merge" | "none";
  base_branch: string;
}

export function useForkSync(
  owner: string,
  repo: string,
  branch: string,
  upstream: ForkUpstream | null,
) {
  const { id } = useActiveAccount();
  return useQuery<ForkSyncStatus | null>({
    queryKey: accountKey(id, "forkSync", owner, repo, branch),
    enabled: upstream !== null && branch !== "",
    staleTime: STALE_TIME.detail,
    meta: PRIVATE_QUERY,
    retry: false,
    queryFn: async ({ signal }) => {
      if (upstream === null) return null;
      const head = `${upstream.owner}:${upstream.branch}...${branch}`;
      try {
        const response = await rest<CompareResponse>(id, {
          path: apiPath`/repos/${owner}/${repo}/compare/${head}`,
          signal,
        });
        return {
          upstream,
          branch,
          aheadBy: response.body.ahead_by,
          behindBy: response.body.behind_by,
          position: response.body.status,
        };
      } catch (error) {
        if (isGitHubError(error) && error.kind === "notFound") return null;
        throw error;
      }
    },
  });
}

export function useSyncFork(owner: string, repo: string, branch: string) {
  const { id } = useActiveAccount();
  const client = useQueryClient();
  return useMutation({
    retry: false,
    mutationFn: async () => {
      const response = await rest<MergeUpstreamResponse>(id, {
        path: apiPath`/repos/${owner}/${repo}/merge-upstream`,
        method: "POST",
        body: { branch },
      });
      return response.body;
    },
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: accountKey(id, "forkSync", owner, repo) }),
        client.invalidateQueries({ queryKey: accountKey(id, "repository", owner, repo) }),
        client.invalidateQueries({ queryKey: accountKey(id, "readme", owner, repo) }),
        client.invalidateQueries({ queryKey: accountKey(id, "refs", owner, repo) }),
      ]),
  });
}
