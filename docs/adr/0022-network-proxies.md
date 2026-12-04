# 0022. Optional API and download proxies

- Status: Accepted
- Date: 2026-12-05

## Context

GitHub is slow or blocked on some networks, and this app is a client for GitHub's REST and raw hosts. Users asked for a switchable relay without losing the direct path, and for README images, release assets and raw files to load through the same relay. A third-party relay sees every URL that passes through it, so it must be off for API calls and explicit in Settings.

## Decision

Two independent settings under **Network**:

- **API proxy**, off by default: every REST and GraphQL request goes to `${origin}/${full target URL}` instead of `api.github.com`. Default origin `https://cdn.gh-proxy.org`.
- **Download proxy**, on by default: `github.com` file, release, archive and artifact URLs, plus `raw.githubusercontent.com` and the image hosts GitHub serves, are rewritten through the same relay.

Origins must be HTTPS with no credentials; anything else is rejected and the default stays. Signed URLs (`jwt` query) and private images are never proxied, because the relay cannot carry GitHub's own authorization. The token is still attached only to `api.github.com` requests in direct mode; with the API proxy the relay receives the request as-is, so the setting warns that the operator can read it. CSP allows `https://*.gh-proxy.org`; other origins may be blocked by CSP, which the settings footer states. Artifacts download through the API with the account token, then save the zip locally.

## Consequences

The default install behaves exactly as before except for images and downloads, which now pass through a public relay; turning the download proxy off restores direct URLs. A custom origin outside `gh-proxy.org` needs a CSP change to work. Proxy failures surface as the same network errors as direct requests.
