// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT

/** Redacts common credential forms before text reaches a log or user response. */
export function redactSecrets(value: string): string {
  return value
    .replace(
      /-----BEGIN [^-]*(?:PRIVATE KEY|SECRET)[^-]*-----[\s\S]*?-----END [^-]*(?:PRIVATE KEY|SECRET)[^-]*-----/gi,
      "[REDACTED_SECRET_BLOCK]",
    )
    .replace(/(authorization\s*:\s*bearer\s+)[^\s,;]+/gi, "$1[REDACTED_SECRET]")
    .replace(
      /((?:"?(?:api|private|access|refresh|id)[_-]?key"?|"?(?:api|access|refresh|id)?[_-]?token"?|"?password"?|"?secret"?|"?cookie"?|"?aws_secret_access_key"?|"?github_token"?|"?npm_token"?|"?database_url"?)\s*[:=]\s*["']?)[^\s,;"}]+/gi,
      "$1[REDACTED_SECRET]",
    )
    .replace(
      /\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g,
      "[REDACTED_SECRET]",
    )
    .replace(
      /\b(?:sk-[A-Za-z0-9_-]{16,}|xai-[A-Za-z0-9_-]{16,}|gsk_[A-Za-z0-9_-]{16,}|gh[pousr]_[A-Za-z0-9_]{16,}|github_pat_[A-Za-z0-9_]{16,})\b/g,
      "[REDACTED_SECRET]",
    );
}

/** Returns only an intentionally machine-readable error code. */
export function safeErrorCode(
  error: unknown,
  fallback = "INTERNAL_ERROR",
): string {
  const candidate = error instanceof Error ? error.message : "";
  return /^[A-Z][A-Z0-9_]{1,63}$/.test(candidate) ? candidate : fallback;
}
