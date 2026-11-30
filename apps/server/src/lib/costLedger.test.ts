// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT

import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS } from "@la-agencia/shared";
import {
  assertModelBudget,
  assertRequestSize,
  getDayCostReport,
  recordUsage,
} from "./costLedger.js";

describe("cost ledger", () => {
  it("counts successful, failed and cancelled invocations honestly", () => {
    const agentId = `ledger-${Date.now()}`;
    for (const outcome of ["success", "failed", "cancelled"] as const) {
      recordUsage({
        agentId,
        label: "Ledger fixture",
        inputTokens: 100,
        outputTokens: 25,
        durationMs: 10,
        adapterId: "codex",
        source: "coding",
        estimated: true,
        outcome,
        errorCode: outcome === "success" ? undefined : outcome.toUpperCase(),
      });
    }

    const report = getDayCostReport();
    const summary = report.byAgent.find((entry) => entry.agentId === agentId);
    expect(summary).toMatchObject({
      calls: 3,
      failedCalls: 1,
      cancelledCalls: 1,
      inputTokens: 300,
      outputTokens: 75,
    });
    expect(report.samples).toBeGreaterThanOrEqual(3);
    expect(report.estimatedUsd).toBeGreaterThan(0);
  });

  it("blocks a request that exceeds the configured token ceiling", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      usage: { ...DEFAULT_SETTINGS.usage, maxRequestTokens: 256 },
    };

    expect(() => assertRequestSize(settings, "x".repeat(1_100), 2_048)).toThrow(
      "REQUEST_TOKEN_LIMIT",
    );
  });

  it("blocks direct-provider calls when the daily budget is exhausted", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      llm: { ...DEFAULT_SETTINGS.llm, apiKey: "test-api-key" },
      usage: {
        ...DEFAULT_SETTINGS.usage,
        dailyApiBudgetUsd: 0,
        maxRequestTokens: 12_000,
      },
    };

    expect(() => assertModelBudget(settings, "short prompt", 32)).toThrow(
      "DAILY_API_BUDGET_EXCEEDED",
    );
  });
});
