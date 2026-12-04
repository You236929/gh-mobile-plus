import { readPreferences } from "./preferences";
import { isDownloadHost, parseProxyOrigin, proxyUrl } from "./internal/proxy";

export { parseProxyOrigin };

export function apiOrigin(): string | null {
  const { apiProxy } = readPreferences();
  return apiProxy.enabled ? apiProxy.origin : null;
}

export function downloadUrl(
  value: string,
  settings: { enabled: boolean; origin: string } = readPreferences().downloadProxy,
): string {
  if (!settings.enabled || !URL.canParse(value)) return value;
  const url = new URL(value);
  // Signed and private images need GitHub's own authorization.
  if (url.searchParams.has("jwt") || url.hostname === "private-user-images.githubusercontent.com") {
    return value;
  }
  return isDownloadHost(url) ? proxyUrl(url, settings.origin).href : value;
}
