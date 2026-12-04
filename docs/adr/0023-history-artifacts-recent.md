# 0023. Scoped commit history, run artifacts and recent repositories

- Status: Accepted
- Date: 2026-12-05

## Context

The app listed commits only inside pull requests. Users wanted GitHub's per-branch, per-file and per-folder history, with a commit view that stays scoped to the file they came from. Actions runs showed steps but not the commit, the trigger context or downloadable artifacts, and the side rail had no way back to a repository.

## Decision

- **Commit history:** `GET /repos/{o}/{r}/commits?sha=…&path=…` in a paged list at `/:owner/:repo/commits/:ref/*`. The repository screen gains a Commits row for the current ref; files and folders expose **View history** in their overflow menus.
- **Scoped commit detail:** history rows link to `/:owner/:repo/commit/:sha?path=…`. With `path`, the diff is filtered to that file, or to files under that folder, and additions and deletions are recounted. Without it, the full commit remains.
- **Run header and artifacts:** the run header shows the head commit's short SHA, linked to its commit, and the headline. Artifacts are listed with size, age and expiry and download straight from the web artifact URL, so the browser streams the zip; the download proxy relays it like any other GitHub download.
- **Recent repositories:** each visited repository is recorded per account in local storage (eight most recent). The wide rail and the phone drawer list them below the primary destinations.

## Consequences

History costs one REST request per page and is separate from GraphQL commit data. Scoped diffs hide unrelated files by design, so the full commit needs the link without `path`. Artifact downloads leave the app and rely on GitHub's attachment response, so failures appear in the browser rather than in the app. Recent repositories are device-local, unencrypted metadata, and are not synced.
