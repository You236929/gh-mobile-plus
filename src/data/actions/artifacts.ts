import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import type { AccountId } from "../session";
import { accountKey, PRIVATE_QUERY, STALE_TIME } from "../internal/query";
import { useActiveAccount } from "../session";
import { apiPath, rest } from "../internal/client";
import { getAccessToken } from "../internal/tokens";
import { apiOrigin } from "../proxy";
import { proxyUrl } from "../internal/proxy";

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

function saveBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

export async function downloadArtifact(
  accountId: AccountId,
  owner: string,
  repo: string,
  artifact: RunArtifact,
): Promise<void> {
  const target = new URL(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/actions/artifacts/${String(artifact.id)}/zip`,
    "https://api.github.com",
  );
  const proxy = apiOrigin();
  const url = proxy === null ? target : proxyUrl(target, proxy);
  const token = await getAccessToken(accountId);
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error(`Artifact download failed (${String(response.status)})`);
  saveBlob(await response.blob(), `${artifact.name}.zip`);
}
