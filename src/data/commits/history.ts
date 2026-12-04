import { useInfiniteQuery } from "@tanstack/react-query";
import { apiPath, rest } from "../internal/client";
import { accountKey, PRIVATE_QUERY, STALE_TIME } from "../internal/query";
import { useActiveAccount } from "../session";
import type { Actor, Page } from "../types";

const PAGE_SIZE = 30;

export interface CommitSummary {
  oid: string;
  messageHeadline: string;
  author: Actor | null;
  authorName: string;
  committedAt: string;
  webUrl: string;
}

interface RestCommitSummary {
  sha: string;
  html_url: string;
  author: { login: string; avatar_url: string } | null;
  commit: {
    message: string;
    author: { name: string; date: string } | null;
    committer: { name: string; date: string } | null;
  };
}

const MESSAGE_SEPARATOR = /\r?\n/;

function summaryFrom(commit: RestCommitSummary): CommitSummary {
  return {
    oid: commit.sha,
    messageHeadline: commit.commit.message.split(MESSAGE_SEPARATOR)[0] ?? "",
    author: commit.author && { login: commit.author.login, avatarUrl: commit.author.avatar_url },
    authorName: commit.commit.author?.name ?? commit.commit.committer?.name ?? "",
    committedAt: commit.commit.committer?.date ?? commit.commit.author?.date ?? "",
    webUrl: commit.html_url,
  };
}

export function useCommitHistory(owner: string, repo: string, ref: string, path: string | null) {
  const accountId = useActiveAccount().id;
  return useInfiniteQuery({
    queryKey: accountKey(accountId, "commitHistory", owner, repo, ref, path ?? ""),
    initialPageParam: 1,
    staleTime: STALE_TIME.list,
    meta: PRIVATE_QUERY,
    queryFn: async ({ pageParam, signal }) => {
      const response = await rest<RestCommitSummary[]>(accountId, {
        path: apiPath`/repos/${owner}/${repo}/commits`,
        query: {
          sha: ref,
          path: path === null || path === "" ? undefined : path,
          per_page: PAGE_SIZE,
          page: pageParam,
        },
        signal,
      });
      return { items: response.body.map(summaryFrom), nextCursor: null };
    },
    getNextPageParam: (lastPage: Page<CommitSummary>, pages) =>
      lastPage.items.length === PAGE_SIZE ? pages.length + 1 : undefined,
  });
}
