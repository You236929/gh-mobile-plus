# 0021. Sync forks with their upstream branch

- Status: Accepted
- Date: 2026-12-05

## Context

Forks drift. The GitHub web client answers that with a banner on the fork's default branch and a **Sync fork** button, and users expect the same on a phone. The app already creates forks and waits for them to appear, but had no way to bring one back up to date. GitHub exposes this through two REST endpoints only: `GET /repos/{owner}/{repo}/compare/{upstream}:{branch}...{branch}` for the comparison, and `POST /repos/{owner}/{repo}/merge-upstream` for the update. Neither has a GraphQL equivalent, so this feature leaves the GraphQL-only data layer.

## Decision

Compare the fork's default branch with the parent's default branch whenever the repository is a fork. Show one line under the header actions: up to date, behind, ahead, or diverged, naming the upstream as `owner/repo:branch`. Show **Sync fork** only when commits are missing and only for accounts that can push to the fork.

Sync through `merge-upstream` with the default branch, which fast-forwards when the fork has no local commits and merges otherwise. On success, refresh the repository, the comparison, the README and the refs, so the screen reflects the new head. A `409` means the branches conflict: tell the user GitHub is where to resolve it and change nothing. A missing upstream branch (`404`) hides the row instead of surfacing an error.

Only the default branch is synced. GitHub's web client also updates other branches from a fork page; that would need a per-branch comparison query and a way to choose a branch, so it stays out of scope.

## Consequences

One extra REST request when a fork's repository screen opens, and none for non-forks or empty repositories. Pages, requests and caches stay per-account. The app now depends on two REST endpoints that carry no typed schema, so the response shapes are described locally and tested against GitHub's documented fields. Diverged forks can gain a merge commit, which is GitHub's own behavior rather than a local choice.
