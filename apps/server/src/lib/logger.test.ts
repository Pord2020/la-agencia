// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT

import { afterEach, describe, expect, it, vi } from "vitest";
import { logEvent } from "./logger.js";

describe("structured logger", () => {
  afterEach(() => vi.restoreAllMocks());

  it("uses the appropriate console level and redacts fields", () => {
    const info = vi.spyOn(console, "log").mockImplementation(() => undefined);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const error = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);

    logEvent("info", "fixture.info", { apiKey: "secret-value" });
    logEvent("warn", "fixture.warn");
    logEvent("error", "fixture.error");

    expect(info).toHaveBeenCalledWith(
      expect.stringContaining('"level":"info"'),
    );
    expect(info).toHaveBeenCalledWith(
      expect.not.stringContaining("secret-value"),
    );
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('"level":"warn"'),
    );
    expect(error).toHaveBeenCalledWith(
      expect.stringContaining('"level":"error"'),
    );
  });
});
