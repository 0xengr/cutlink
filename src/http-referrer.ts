/** Reduce a Referer header to its host; missing and own-host referrers stay null. */
export function referrerHostFrom(
  referer: string | null,
  ownHost: string,
): string | null {
  if (!referer) return null;

  let url: URL;
  try {
    url = new URL(referer);
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase();
  if (!host || host === ownHost.toLowerCase()) return null;
  return host;
}
