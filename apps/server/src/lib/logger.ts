// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT

import { redactSecrets } from "./safeOutput.js";

type LogLevel = "info" | "warn" | "error";

/** Emits structured, secret-redacted runtime events without stack traces. */
export function logEvent(
  level: LogLevel,
  event: string,
  fields: Record<string, unknown> = {},
): void {
  const payload = redactSecrets(
    JSON.stringify({
      at: new Date().toISOString(),
      level,
      event,
      ...fields,
    }),
  );
  if (level === "error") console.error(payload);
  else if (level === "warn") console.warn(payload);
  else console.log(payload);
}
