// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT

import { describe, expect, it } from "vitest";
import { checkRateLimit, resetRateLimits } from "./rateLimit.js";

describe("local API rate limits", () => {
  it("blocks a burst and exposes a retry window", () => {
    resetRateLimits();
    const policy = { max: 2, windowMs: 1_000 };
    const request = new Request("http://127.0.0.1/api/session", {
      headers: { Origin: "http://localhost:5173" },
    });
    expect(checkRateLimit(request, "fixture", policy, 10)).toMatchObject({
      allowed: true,
      remaining: 1,
    });
    expect(checkRateLimit(request, "fixture", policy, 11).allowed).toBe(true);
    const blocked = checkRateLimit(request, "fixture", policy, 12);
    expect(blocked).toMatchObject({
      allowed: false,
      remaining: 0,
      retryAfterSeconds: 1,
    });
    expect(checkRateLimit(request, "fixture", policy, 1_011).allowed).toBe(
      true,
    );
    resetRateLimits();
  });

  it("does not let spoofed forwarding or browser headers create new buckets", () => {
    resetRateLimits();
    const first = new Request("http://127.0.0.1/api/chat", {
      headers: {
        Cookie: "agency_session=owner",
        "X-Forwarded-For": "10.0.0.1",
        Origin: "http://localhost:5173",
        "User-Agent": "fixture-a",
      },
    });
    const second = new Request("http://127.0.0.1/api/chat", {
      headers: {
        Cookie: "agency_session=owner",
        "X-Forwarded-For": "10.0.0.2",
        Origin: "http://localhost:4173",
        "User-Agent": "fixture-b",
      },
    });
    const policy = { max: 1, windowMs: 1_000 };
    expect(checkRateLimit(first, "spoof", policy, 10).allowed).toBe(true);
    expect(checkRateLimit(second, "spoof", policy, 11).allowed).toBe(false);
    resetRateLimits();
  });

  it("enforces the process-wide ceiling and falls back for unknown scopes", () => {
    resetRateLimits();
    const policy = { max: 1, windowMs: 1_000 };
    for (let index = 0; index < 4; index += 1) {
      expect(
        checkRateLimit(
          new Request("http://127.0.0.1/api/write", {
            headers: { Cookie: `agency_session=user-${index}` },
          }),
          "unknown-scope",
          policy,
          10,
        ).allowed,
      ).toBe(true);
    }
    expect(
      checkRateLimit(
        new Request("http://127.0.0.1/api/write", {
          headers: { Cookie: "agency_session=user-5" },
        }),
        "unknown-scope",
        policy,
        11,
      ),
    ).toMatchObject({ allowed: false, limit: 1, remaining: 0 });

    resetRateLimits();
    expect(
      checkRateLimit(new Request("http://127.0.0.1/api/write"), "unknown-scope")
        .allowed,
    ).toBe(true);
    resetRateLimits();
  });

  it("evicts stale buckets when the in-memory map grows", () => {
    resetRateLimits();
    const policy = { max: 100_000, windowMs: 1_000 };
    for (let index = 0; index < 5_001; index += 1) {
      checkRateLimit(
        new Request("http://127.0.0.1/api/read", {
          headers: { Cookie: `agency_session=eviction-${index}` },
        }),
        "eviction",
        policy,
        10,
      );
    }
    expect(
      checkRateLimit(
        new Request("http://127.0.0.1/api/read", {
          headers: { Cookie: "agency_session=eviction-fresh" },
        }),
        "eviction",
        policy,
        2_010,
      ).allowed,
    ).toBe(true);
    resetRateLimits();
  });
});
