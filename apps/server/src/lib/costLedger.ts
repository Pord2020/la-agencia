// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT

/**
 * @module costLedger
 * Persistent day ledger of estimated token usage.
 *
 * We never claim this is a bill. It answers: “How hard did the team work today,
 * and what would that cost at public API list prices?”
 */

import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import {
  buildDayReport,
  estimateUsd,
  type DayCostReport,
  type AgencySettings,
  type TokenUsageSample,
} from "@la-agencia/shared";
import { CONFIG_DIR, ensureDir } from "./paths.js";
import { readJson, writeJsonAtomic } from "./jsonStore.js";

export const MAX_DAILY_SAMPLES = 10_000;
export const DEFAULT_DAILY_API_BUDGET_USD = 25;
export const DEFAULT_MAX_REQUEST_TOKENS = 12_000;
export const MAX_MODEL_OUTPUT_TOKENS = 2_048;
const inFlightBudgetUsd = new Map<string, number>();

export interface ModelBudgetReservation {
  date: string;
  amountUsd: number;
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function ledgerPath(date = todayKey()): string {
  ensureDir(CONFIG_DIR);
  const dir = join(CONFIG_DIR, "cost");
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  return join(dir, `${date}.json`);
}

function loadSamples(date = todayKey()): TokenUsageSample[] {
  return readJson(
    ledgerPath(date),
    z
      .array(
        z
          .object({
            agentId: z.string().min(1).max(160),
            label: z.string().min(1).max(160),
            inputTokens: z.number().int().min(0).max(10_000_000),
            outputTokens: z.number().int().min(0).max(10_000_000),
            durationMs: z.number().int().min(0).max(86_400_000),
            at: z.string().max(80),
            adapterId: z.string().max(80).optional(),
            source: z.enum(["chat", "planning", "coding", "verification"]),
            estimated: z.boolean(),
            outcome: z.enum(["success", "failed", "cancelled"]),
            errorCode: z.string().max(120).optional(),
          })
          .strict(),
      )
      .max(MAX_DAILY_SAMPLES),
    [],
  );
}

function saveSamples(samples: TokenUsageSample[], date = todayKey()) {
  writeJsonAtomic(ledgerPath(date), samples.slice(-MAX_DAILY_SAMPLES));
}

/**
 * Record a model call. When true token counts are unknown (CLI subscriptions),
 * pass honest estimates based on prompt/response length.
 */
export function recordUsage(
  sample: Omit<TokenUsageSample, "at"> & { at?: string },
): DayCostReport {
  const date = todayKey();
  const samples = loadSamples(date);
  samples.push({
    ...sample,
    at: sample.at ?? new Date().toISOString(),
  });
  saveSamples(samples, date);
  return buildDayReport(date, samples);
}

/** Approximate tokens from text length (4 chars ≈ 1 token). Explicitly labeled as estimate. */
export function estimateTokensFromText(text: string): number {
  if (!text) return 0;
  return Math.max(1, Math.ceil(text.length / 4));
}

export function getDayCostReport(date = todayKey()): DayCostReport {
  return buildDayReport(date, loadSamples(date));
}

/**
 * Enforces a request-size ceiling and a pre-flight daily API budget. Subscription
 * adapters do not incur this direct-provider budget, but still respect request size.
 */
export function assertModelBudget(
  settings: AgencySettings,
  prompt: string,
  outputTokens = MAX_MODEL_OUTPUT_TOKENS,
): ModelBudgetReservation | undefined {
  assertRequestSize(settings, prompt, outputTokens);
  if (!settings.llm.apiKey) return undefined;

  const dailyLimit =
    settings.usage.dailyApiBudgetUsd ?? DEFAULT_DAILY_API_BUDGET_USD;
  const current = getDayCostReport();
  const inputTokens = estimateTokensFromText(prompt);
  const projected = estimateUsd(inputTokens, outputTokens);
  const inFlight = inFlightBudgetUsd.get(current.date) || 0;
  if (
    dailyLimit <= 0 ||
    current.estimatedUsd + inFlight + projected > dailyLimit
  ) {
    throw new Error("DAILY_API_BUDGET_EXCEEDED");
  }
  inFlightBudgetUsd.set(current.date, inFlight + projected);
  return { date: current.date, amountUsd: projected };
}

/** Releases a pre-flight reservation after the provider call settles. */
export function releaseModelBudget(
  reservation: ModelBudgetReservation | undefined,
): void {
  if (!reservation) return;
  const remaining =
    (inFlightBudgetUsd.get(reservation.date) || 0) - reservation.amountUsd;
  if (remaining > 0) inFlightBudgetUsd.set(reservation.date, remaining);
  else inFlightBudgetUsd.delete(reservation.date);
}

/** Enforces the request-size ceiling for both subscriptions and direct APIs. */
export function assertRequestSize(
  settings: AgencySettings,
  prompt: string,
  outputTokens = MAX_MODEL_OUTPUT_TOKENS,
): void {
  const inputTokens = estimateTokensFromText(prompt);
  const maxRequestTokens =
    settings.usage.maxRequestTokens ?? DEFAULT_MAX_REQUEST_TOKENS;
  if (inputTokens + outputTokens > maxRequestTokens) {
    throw new Error("REQUEST_TOKEN_LIMIT");
  }
}
