// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT

import type { Accessory, Palette } from "../pixel/sprites";

const INK = "#22223b";
export const pal = (
  skin: string,
  hair: string,
  top: string,
  pants = "#3f4a6b",
): Palette => ({
  K: INK,
  S: skin,
  H: hair,
  T: top,
  P: pants,
  Z: "#2a2438",
  E: INK,
  M: "#b5654a",
  A: "#ffd866",
});

export const PO_PALETTE: Palette = {
  ...pal("#f2c9a0", "#3b2f2f", "#2f3352"),
  A: "#e25c5c",
};
export const PLAYER_PALETTE = pal("#f2c9a0", "#7c4a1e", "#3e9b4f");

const POOL: Array<{ palette: Palette; accessory: Accessory }> = [
  { palette: pal("#f2c9a0", "#3b2f2f", "#2f4a8c"), accessory: "tie" },
  { palette: pal("#d9a066", "#c96f2e", "#0ea5a5"), accessory: "band" },
  { palette: pal("#f2c9a0", "#1e1e24", "#3e9b4f"), accessory: "glasses" },
  { palette: pal("#8d5524", "#1e1e24", "#635bff"), accessory: "cap" },
  { palette: pal("#f2c9a0", "#e25c5c", "#b5654a"), accessory: "bun" },
  { palette: pal("#d9a066", "#5b3a8c", "#1e1e24"), accessory: "glasses" },
  { palette: pal("#f2c9a0", "#3b2f2f", "#6c47ff"), accessory: "none" },
  { palette: pal("#e8c39e", "#7c4a1e", "#0c7c8c"), accessory: "band" },
];

/** Stable looks make named colleagues recognizable across rooms and sessions. */
const TEAM_LOOKS: Record<string, { palette: Palette; accessory: Accessory }> = {
  alex: {
    palette: pal("#f2c9a0", "#3b2f2f", "#4f8dd6", "#334f73"),
    accessory: "tie",
  },
  nico: {
    palette: pal("#d9a066", "#1e1e24", "#77a9e2", "#3f4a6b"),
    accessory: "cap",
  },
  maya: {
    palette: pal("#8d5524", "#1e1e24", "#d98245", "#6e4b3a"),
    accessory: "band",
  },
  vale: {
    palette: pal("#f2c9a0", "#c96f2e", "#c85f55", "#5b4967"),
    accessory: "bun",
  },
  leo: {
    palette: pal("#e8c39e", "#2f2745", "#8b6bb5", "#4f4568"),
    accessory: "glasses",
  },
  emi: {
    palette: pal("#d9a066", "#5b3a8c", "#aa83c2", "#51445f"),
    accessory: "band",
  },
  nora: {
    palette: pal("#f2c9a0", "#1e1e24", "#60758f", "#3d4657"),
    accessory: "glasses",
  },
  tomas: {
    palette: pal("#8d5524", "#3b2f2f", "#8092a5", "#364150"),
    accessory: "tie",
  },
  sam: {
    palette: pal("#d9a066", "#1e1e24", "#3d8b68", "#315b4b"),
    accessory: "cap",
  },
  sol: {
    palette: pal("#f2c9a0", "#b5654a", "#53a987", "#3d5661"),
    accessory: "glasses",
  },
  ana: {
    palette: pal("#8d5524", "#1e1e24", "#b78324", "#604b31"),
    accessory: "bun",
  },
  cami: {
    palette: pal("#e8c39e", "#7c4a1e", "#d5a64e", "#5c5268"),
    accessory: "band",
  },
};

export function lookForAgent(id: string, index: number) {
  if (id === "product-owner" || id === "po-pau")
    return { palette: PO_PALETTE, accessory: "tie" as Accessory };
  if (TEAM_LOOKS[id]) return TEAM_LOOKS[id];
  return POOL[index % POOL.length];
}
