// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT

import { describe, expect, it } from "vitest";
import { redactSecrets, safeErrorCode } from "./safeOutput.js";

describe("safe output boundaries", () => {
  it("redacts bearer, assigned credentials, JWTs, provider keys and private blocks", () => {
    const value = redactSecrets(
      [
        "Authorization: Bearer bearer-value",
        "apiKey=plain-api-key",
        "password: plain-password",
        "token=plain-token",
        "jwt=eyJheader.payload.signature",
        "openai=sk-1234567890abcdef",
        "xai=xai-1234567890abcdef",
        "grok=gsk_1234567890abcdef",
        "github=ghp_1234567890abcdef",
        "-----BEGIN PRIVATE KEY-----secret-----END PRIVATE KEY-----",
      ].join(" "),
    );

    expect(value).not.toContain("plain-api-key");
    expect(value).not.toContain("plain-password");
    expect(value).not.toContain("bearer-value");
    expect(value).not.toContain("1234567890abcdef");
    expect(value).toContain("[REDACTED_SECRET]");
    expect(value).toContain("[REDACTED_SECRET_BLOCK]");
  });

  it("keeps only valid machine error codes and falls back for unknown values", () => {
    expect(safeErrorCode(new Error("SAFE_CODE"))).toBe("SAFE_CODE");
    expect(safeErrorCode(new Error("human readable failure"))).toBe(
      "INTERNAL_ERROR",
    );
    expect(safeErrorCode("not-an-error", "FALLBACK_CODE")).toBe(
      "FALLBACK_CODE",
    );
  });
});
