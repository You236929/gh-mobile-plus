import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { accountKey, PRIVATE_QUERY, STALE_TIME } from "../internal/query";
import { apiPath, rest } from "../internal/client";
import { useActiveAccount } from "../session";
import { readPreferences } from "../preferences";
import { downloadUrl } from "../proxy";

export interface RunArtifact {
  id: number;
  name: string;
  sizeInBytes: number;
  expired: boolean;
  createdAt: string;
}

interface RestArtifact {
  id: number;
  name: string;
  size_in_bytes: number;
  expired: boolean;
  created_at: string;
}

function artifactFrom(artifact: RestArtifact): RunArtifact {
  return {
    id: artifact.id,
    name: artifact.name,
    sizeInBytes: artifact.size_in_bytes,
    expired: artifact.expired,
    createdAt: artifact.created_at,
  };
}

export function useRunArtifacts(
  owner: string,
  repo: string,
  runId: number,
): UseQueryResult<readonly RunArtifact[]> {
  const accountId = useActiveAccount().id;
  return useQuery({
    queryKey: accountKey(accountId, "actions", "artifacts", owner, repo, runId),
    staleTime: STALE_TIME.detail,
    meta: PRIVATE_QUERY,
    queryFn: async ({ signal }) => {
      const response = await rest<{ artifacts: RestArtifact[] }>(accountId, {
        path: apiPath`/repos/${owner}/${repo}/actions/runs/${runId}/artifacts`,
        query: { per_page: 100 },
        revalidate: true,
        signal,
      });
      return response.body.artifacts.map(artifactFrom);
    },
  });
}

// The web artifact URL, relayed when the download proxy is on.
export function artifactDownloadUrl(
  owner: string,
  repo: string,
  runId: number,
  artifact: RunArtifact,
): string {
  const target = new URL(
    `https://github.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/actions/runs/${String(runId)}/artifacts/${String(artifact.id)}`,
  );
  return downloadUrl(target.href, readPreferences().downloadProxy);
}
