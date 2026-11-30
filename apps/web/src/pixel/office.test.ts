// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT

import { describe, expect, it } from "vitest";
import {
  CANVAS_H,
  CANVAS_W,
  DEPARTMENT_AREAS,
  MAP,
  MAP_H,
  MAP_W,
  OFFICE_DOORS,
  PLAYER_SPAWN,
  ROOM_VISUALS,
  TILE,
  WORLD_H,
  WORLD_W,
  areaAt,
  isStaticSolid,
  tileKeyAt,
} from "./office";

function canReach(
  start: { x: number; y: number },
  goal: { x: number; y: number },
) {
  const queue = [start];
  const visited = new Set([`${start.x},${start.y}`]);
  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current.x === goal.x && current.y === goal.y) return true;
    for (const next of [
      { x: current.x + 1, y: current.y },
      { x: current.x - 1, y: current.y },
      { x: current.x, y: current.y + 1 },
      { x: current.x, y: current.y - 1 },
    ]) {
      const key = `${next.x},${next.y}`;
      if (
        next.x < 0 ||
        next.x >= MAP_W ||
        next.y < 0 ||
        next.y >= MAP_H ||
        visited.has(key) ||
        isStaticSolid(next.x, next.y)
      ) {
        continue;
      }
      visited.add(key);
      queue.push(next);
    }
  }
  return false;
}

describe("expanded office map", () => {
  it("uses a camera viewport smaller than the complete campus", () => {
    expect(WORLD_W).toBe(MAP_W * TILE);
    expect(WORLD_H).toBe(MAP_H * TILE);
    expect(CANVAS_W).toBeLessThan(WORLD_W);
    expect(CANVAS_H).toBeLessThan(WORLD_H);
    expect(MAP).toHaveLength(MAP_H);
    expect(MAP.every((row) => row.length === MAP_W)).toBe(true);
  });

  it("provides a reachable room behind a door for every department", () => {
    expect(DEPARTMENT_AREAS).toHaveLength(7);
    for (const area of DEPARTMENT_AREAS) {
      expect(areaAt(area.entry.x, area.entry.y).id).toBe(area.id);
      expect(isStaticSolid(area.entry.x, area.entry.y)).toBe(false);
      expect(canReach(PLAYER_SPAWN, area.entry), area.id).toBe(true);
    }
  });

  it("keeps project guidance beside the entrance", () => {
    const guidance = DEPARTMENT_AREAS.find((area) => area.id === "guidance");
    expect(guidance).toBeDefined();
    expect(guidance?.bounds.bottom).toBeGreaterThanOrEqual(PLAYER_SPAWN.y);
    expect(areaAt(PLAYER_SPAWN.x, PLAYER_SPAWN.y).id).toBe("guidance");
  });

  it("gives every department a distinct floor and a visible two-tile doorway", () => {
    expect(OFFICE_DOORS).toHaveLength(DEPARTMENT_AREAS.length);
    const floorKeys = new Set<string>();
    for (const area of DEPARTMENT_AREAS) {
      const visual = ROOM_VISUALS[area.id];
      expect(visual.accent).toMatch(/^#[0-9a-f]{6}$/i);
      expect(tileKeyAt(area.entry.x, area.entry.y)).toBe(visual.floorKey);
      floorKeys.add(visual.floorKey);

      const door = OFFICE_DOORS.find((item) => item.areaId === area.id);
      expect(door?.tiles).toHaveLength(2);
      for (const tile of door?.tiles || []) {
        expect(tileKeyAt(tile.x, tile.y)).toBe("door");
        expect(isStaticSolid(tile.x, tile.y)).toBe(false);
      }
    }
    expect(floorKeys.size).toBe(DEPARTMENT_AREAS.length);
  });
});
