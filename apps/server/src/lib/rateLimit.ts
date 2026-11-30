// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT

export interface RateLimitPolicy {
  max: number;
  windowMs: number;
}

export interface RateLimitDecision {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
}

/** Deliberately generous local limits; a single user can still poll the office. */
export const RATE_LIMIT_POLICIES: Record<string, RateLimitPolicy> = {
  session: { max: 30, windowMs: 60_000 },
  chat: { max: 20, windowMs: 60_000 },
  heavy: { max: 60, windowMs: 60_000 },
  write: { max: 240, windowMs: 60_000 },
  read: { max: 1_200, windowMs: 60_000 },
  sse: { max: 30, windowMs: 60_000 },
};

type Bucket = { startedAt: number; count: number };
const buckets = new Map<string, Bucket>();

function clientHint(request: Request): string {
  // This runtime is loopback-only. Forwarded IP, Origin and User-Agent are
  // client-controlled and must not become an authentication or quota signal.
  return (request.headers.get("cookie") || "anonymous").slice(0, 512);
}

function consume(key: string, policy: RateLimitPolicy, now: number): Bucket {
  const current = buckets.get(key);
  if (!current || now - current.startedAt >= policy.windowMs) {
    const next = { startedAt: now, count: 1 };
    buckets.set(key, next);
    return next;
  }
  current.count += 1;
  return current;
}

function retryAfter(
  bucket: Bucket,
  policy: RateLimitPolicy,
  now: number,
): number {
  return Math.max(
    1,
    Math.ceil((bucket.startedAt + policy.windowMs - now) / 1000),
  );
}

/** Checks both a client hint bucket and a process-wide bucket for the route family. */
export function checkRateLimit(
  request: Request,
  scope: string,
  policy = RATE_LIMIT_POLICIES[scope] || RATE_LIMIT_POLICIES.write,
  now = Date.now(),
): RateLimitDecision {
  if (buckets.size > 5_000) {
    for (const [key, bucket] of buckets) {
      if (now - bucket.startedAt >= policy.windowMs) buckets.delete(key);
    }
  }

  const client = consume(`client:${scope}:${clientHint(request)}`, policy, now);
  if (client.count > policy.max) {
    return {
      allowed: false,
      limit: policy.max,
      remaining: 0,
      retryAfterSeconds: retryAfter(client, policy, now),
    };
  }

  const globalPolicy = { ...policy, max: policy.max * 4 };
  const global = consume(`global:${scope}`, globalPolicy, now);
  if (global.count > globalPolicy.max) {
    return {
      allowed: false,
      limit: policy.max,
      remaining: 0,
      retryAfterSeconds: retryAfter(global, globalPolicy, now),
    };
  }

  return {
    allowed: true,
    limit: policy.max,
    remaining: Math.max(0, policy.max - client.count),
    retryAfterSeconds: 0,
  };
}

/** Test/process lifecycle hook; no persisted rate-limit state exists. */
export function resetRateLimits(): void {
  buckets.clear();
}
