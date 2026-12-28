import { normalizeAppsScriptUrl } from './appsScriptUrl';

export function extractBearerToken(authHeader: string | string[] | undefined): string | null {
  if (!authHeader) return null;
  const raw = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  if (typeof raw !== 'string') return null;
  const match = raw.trim().match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const token = match[1].trim();
  return token.length > 0 ? token : null;
}

export function shouldAttachAppsScriptSecret(
  targetSource: 'env' | 'client',
  targetUrl: string,
  configuredEnvUrl: string
): boolean {
  if (targetSource === 'env') {
    return Boolean(normalizeAppsScriptUrl(targetUrl));
  }
  const normalizedEnv = normalizeAppsScriptUrl(configuredEnvUrl);
  const normalizedTarget = normalizeAppsScriptUrl(targetUrl);
  if (!normalizedEnv || !normalizedTarget) {
    return false;
  }
  return normalizedTarget === normalizedEnv;
}

export interface SlidingRateLimiterOptions {
  maxRequests: number;
  windowMs: number;
  maxBuckets?: number;
}

export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
}

export function createSlidingRateLimiter(options: SlidingRateLimiterOptions) {
  const maxRequests = Math.max(1, options.maxRequests);
  const windowMs = Math.max(1000, options.windowMs);
  const maxBuckets = Math.max(10, options.maxBuckets ?? 2000);
  const buckets = new Map<string, number[]>();

  const pruneExpired = (now: number) => {
    const cutoff = now - windowMs;
    for (const [key, timestamps] of buckets.entries()) {
      const fresh = timestamps.filter((ts) => ts > cutoff);
      if (fresh.length === 0) {
        buckets.delete(key);
      } else {
        buckets.set(key, fresh);
      }
    }
  };

  return {
    check(key: string, now = Date.now()): RateLimitDecision {
      const normalizedKey = key.trim() || 'anonymous';
      const cutoff = now - windowMs;
      const existing = (buckets.get(normalizedKey) ?? []).filter((ts) => ts > cutoff);

      if (existing.length >= maxRequests) {
        const oldest = existing[0] ?? now;
        const retryAfterMs = Math.max(1, oldest + windowMs - now);
        buckets.set(normalizedKey, existing);
        return {
          allowed: false,
          remaining: 0,
          retryAfterMs,
        };
      }

      if (!buckets.has(normalizedKey) && buckets.size >= maxBuckets) {
        pruneExpired(now);
        while (buckets.size >= maxBuckets) {
          const oldestKey = buckets.keys().next().value;
          if (!oldestKey) break;
          buckets.delete(oldestKey);
        }
      }

      const next = [...existing, now];
      buckets.set(normalizedKey, next);
      return {
        allowed: true,
        remaining: Math.max(0, maxRequests - next.length),
        retryAfterMs: 0,
      };
    },
  };
}
