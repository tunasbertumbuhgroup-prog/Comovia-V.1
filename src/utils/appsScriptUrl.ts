/**
 * Strict URL validation for Google Apps Script Web App deployments.
 * Prevents SSRF by allowing only HTTPS requests to script.google.com/macros/s/<id>/exec.
 */
export function isValidAppsScriptUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return false;
  }
  if (parsed.protocol !== 'https:') return false;
  if (parsed.hostname !== 'script.google.com') return false;
  if (parsed.username || parsed.password) return false;
  if (parsed.port && parsed.port !== '443') return false;
  return /^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(parsed.pathname);
}

export function normalizeAppsScriptUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!isValidAppsScriptUrl(trimmed)) return '';
  const parsed = new URL(trimmed);
  return `${parsed.origin}${parsed.pathname}`;
}
