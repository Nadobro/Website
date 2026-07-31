/**
 * Browser origins permitted to read responses from this API.
 *
 * Origins are read from the environment rather than hardcoded, so the same
 * build works in the workspace and in a deployment without edits:
 *
 * - `ALLOWED_ORIGINS` — comma separated, for deployed domains
 * - `REPLIT_DOMAINS` — comma separated, the workspace dev domains
 * - `REPLIT_EXPO_DEV_DOMAIN` — the Expo app, which is served from its own host
 *   rather than the shared workspace domain and so is genuinely cross-origin
 *
 * Entries may be written with or without a scheme; a bare hostname is treated
 * as `https://`. Anything unparseable is dropped rather than being allowed
 * through, so a typo fails closed.
 */
export function getAllowedOrigins(
  env: NodeJS.ProcessEnv = process.env,
): string[] {
  const sources = [
    env["ALLOWED_ORIGINS"],
    env["REPLIT_DOMAINS"],
    env["REPLIT_EXPO_DEV_DOMAIN"],
  ];

  const origins = new Set<string>();

  for (const source of sources) {
    if (!source) continue;

    for (const entry of source.split(",")) {
      const origin = normalizeOrigin(entry);
      if (origin) origins.add(origin);
    }
  }

  return [...origins];
}

/**
 * Reduce an entry to a bare origin (scheme + host + port) for comparison
 * against the browser's `Origin` header, which never carries a path or a
 * trailing slash. Returns null when the entry cannot be understood.
 */
function normalizeOrigin(entry: string): string | null {
  const trimmed = entry.trim();
  if (!trimmed) return null;

  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    return new URL(withScheme).origin.toLowerCase();
  } catch {
    return null;
  }
}
