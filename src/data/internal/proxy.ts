export const DEFAULT_PROXY_ORIGIN = "https://cdn.gh-proxy.org";

export const DOWNLOAD_HOSTS: readonly string[] = [
  "github.com",
  "raw.githubusercontent.com",
  "objects.githubusercontent.com",
  "user-images.githubusercontent.com",
  "private-user-images.githubusercontent.com",
  "avatars.githubusercontent.com",
  "camo.githubusercontent.com",
  "repository-images.githubusercontent.com",
  "opengraph.githubassets.com",
];

export function parseProxyOrigin(value: unknown): string | null {
  if (typeof value !== "string" || !URL.canParse(value)) return null;
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password) return null;
  return url.origin;
}

export function proxyUrl(target: URL, origin: string): URL {
  return new URL(`${origin}/${target.href}`);
}

export function isDownloadHost(url: URL): boolean {
  return url.protocol === "https:" && DOWNLOAD_HOSTS.includes(url.hostname);
}
