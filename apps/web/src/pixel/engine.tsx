// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT

// ─────────────────────────────────────────────────────────────
// VibeMap · Motor de la oficina (canvas 448×256, escalado por CSS)
// Movimiento por baldosas: flechas/WASD, clic para caminar (BFS),
// teclas F / E / espacio para hablar (estilo Pokémon).
// ─────────────────────────────────────────────────────────────

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import {
  CANVAS_H,
  CANVAS_W,
  DESK_SLOTS,
  FURNITURE_HOTSPOT,
  FURNITURE_PLACEMENTS,
  HOTSPOTS,
  MAP_H,
  MAP_W,
  OFFICE_DOORS,
  OFFICE_AREAS,
  PLAYER_SPAWN,
  PO_SLOT,
  ROOM_VISUALS,
  TILE,
  WORLD_H,
  WORLD_W,
  areaAt,
  hotspotAt,
  isStaticSolid,
  tileKeyAt,
} from "./office";
import {
  FURNITURE,
  TILES,
  buildCharacter,
  drawSprite,
  type Accessory,
  type Direction,
  type Palette,
  type SpriteMap,
  type WorkPose,
} from "./sprites";
import { sfx } from "../lib/sfx";
import type { Locale } from "../lib/i18n";

export interface NPCPlacement {
  id: string;
  slotIndex: number; // índice en DESK_SLOTS
  palette: Palette;
  accessory: Accessory;
  hasNew: boolean;
  /** Working indicator above head */
  busy?: boolean;
  /** Visual work animation while busy */
  pose?: WorkPose;
  /** If false, player cannot open dialogue (sub-agent in room) */
  interactable?: boolean;
  displayName?: string;
  roleLabel?: string;
}

export interface EngineProps {
  npcs: NPCPlacement[];
  playerPalette: Palette;
  playerAccessory: Accessory;
  poPalette: Palette;
  highlightTile?: { x: number; y: number } | null;
  onInteract: (id: string) => void;
  onAreaChange?: (areaId: string) => void;
  onPlayerMove?: (tile: { x: number; y: number }) => void;
  controlsEnabled: boolean;
  locale: Locale;
  poDisplayName: string;
  poRoleLabel: string;
}

export interface EngineHandle {
  walkTo: (tx: number, ty: number, thenInteract?: string) => void;
  playerTile: () => { x: number; y: number };
}

// Sprites auxiliares
const ARROW: SpriteMap = [
  "..KKKKK..",
  ".KYYYYYK.",
  "KYYYYYYYK",
  ".KYYYYYK.",
  "..KKYKK..",
  "...KYK...",
  "....K....",
];
const ARROW_PAL: Palette = { Y: "#ffd866", K: "#22223b" };
const BUBBLE: SpriteMap = [
  ".KKKKK.",
  "KWWWWWK",
  "KWKKWKK",
  "KWKKWK.",
  "KW.KWK.",
  "KWKKWK.",
  "KWWWWWK",
  ".KKKKK.",
  "...K...",
];
const BUBBLE_PAL: Palette = { K: "#22223b", W: "#fffdf5" };

interface Vec {
  x: number;
  y: number;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

function drawNameplate(
  ctx: CanvasRenderingContext2D,
  name: string,
  role: string,
  worldX: number,
  worldY: number,
  camera: Vec,
  accent = "#ffd866",
) {
  const x = Math.round(worldX - camera.x);
  const y = Math.round(worldY - camera.y);
  if (x < -80 || x > CANVAS_W + 80 || y < -30 || y > CANVAS_H + 30) return;

  ctx.font = "bold 9px IBM Plex Sans, sans-serif";
  const nameWidth = ctx.measureText(name).width;
  ctx.font = "bold 8px IBM Plex Sans, sans-serif";
  const roleWidth = ctx.measureText(role).width;
  const width = Math.ceil(Math.max(nameWidth, roleWidth)) + 14;
  const left = Math.round(x - width / 2 + 8);
  ctx.fillStyle = "rgba(27, 28, 43, 0.97)";
  ctx.fillRect(left, y, width, 26);
  ctx.strokeStyle = "rgba(255, 253, 245, 0.9)";
  ctx.strokeRect(left + 0.5, y + 0.5, width - 1, 25);
  ctx.fillStyle = accent;
  ctx.fillRect(left, y, 4, 26);
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.font = "bold 9px IBM Plex Sans, sans-serif";
  ctx.fillStyle = "#fffdf5";
  ctx.fillText(name, x + 8, y + 3);
  ctx.font = "bold 8px IBM Plex Sans, sans-serif";
  ctx.fillStyle = "#ffd866";
  ctx.fillText(role, x + 8, y + 15);
  ctx.textAlign = "start";
}

const tileCenter = (t: Vec): Vec => ({
  x: t.x * TILE + TILE / 2,
  y: t.y * TILE + TILE / 2,
});

function bfsPath(start: Vec, goal: Vec, blocked: Set<string>): Vec[] {
  if (start.x === goal.x && start.y === goal.y) return [];
  const prev = new Map<string, Vec | null>();
  const q: Vec[] = [start];
  prev.set(`${start.x},${start.y}`, null);
  const dirs = [
    { x: 0, y: -1 },
    { x: 0, y: 1 },
    { x: -1, y: 0 },
    { x: 1, y: 0 },
  ];
  while (q.length) {
    const cur = q.shift()!;
    if (cur.x === goal.x && cur.y === goal.y) {
      const path: Vec[] = [];
      let c: Vec | null = cur;
      while (c && !(c.x === start.x && c.y === start.y)) {
        path.unshift(c);
        c = prev.get(`${c.x},${c.y}`) ?? null;
      }
      return path;
    }
    for (const d of dirs) {
      const n = { x: cur.x + d.x, y: cur.y + d.y };
      const k = `${n.x},${n.y}`;
      if (n.x < 0 || n.y < 0 || n.x >= MAP_W || n.y >= MAP_H) continue;
      if (prev.has(k) || blocked.has(k)) continue;
      prev.set(k, cur);
      q.push(n);
    }
  }
  return [];
}

const poFrames = buildCharacter("tie");
const characterFrameCache = new Map<
  Accessory,
  ReturnType<typeof buildCharacter>
>();

function framesFor(accessory: Accessory) {
  const cached = characterFrameCache.get(accessory);
  if (cached) return cached;
  const frames = buildCharacter(accessory);
  characterFrameCache.set(accessory, frames);
  return frames;
}

function nearbyDoor(tile: Vec) {
  return OFFICE_DOORS.find((door) =>
    door.tiles.some(
      (doorTile) =>
        Math.abs(doorTile.x - tile.x) + Math.abs(doorTile.y - tile.y) <= 2,
    ),
  );
}

export const OfficeEngine = forwardRef<EngineHandle, EngineProps>(
  function OfficeEngine(props, ref) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const propsRef = useRef(props);
    propsRef.current = props;

    // Estado mutable del juego
    const game = useRef({
      pos: tileCenter(PLAYER_SPAWN) as Vec,
      tile: { ...PLAYER_SPAWN } as Vec,
      dir: "up" as Direction,
      moving: false,
      frame: 0,
      frameTimer: 0,
      path: [] as Vec[],
      pendingInteract: null as string | null,
      keys: [] as Direction[],
      bobTimer: 0,
      arrowTimer: 0,
      camera: {
        x: clamp(PLAYER_SPAWN.x * TILE - CANVAS_W / 2, 0, WORLD_W - CANVAS_W),
        y: clamp(PLAYER_SPAWN.y * TILE - CANVAS_H / 2, 0, WORLD_H - CANVAS_H),
      } as Vec,
      areaId: "hall",
      reportedTileKey: "",
    });

    const walkTo = (tx: number, ty: number, thenInteract?: string) => {
      const g = game.current;
      const blocked = blockedTiles();
      blocked.delete(`${tx},${ty}`);
      const goal = { x: tx, y: ty };
      if (isStaticSolid(tx, ty) || occupiedByNpc(tx, ty)) {
        // buscar vecino caminable más cercano al objetivo
        const neighbors = [
          { x: tx, y: ty + 1 },
          { x: tx, y: ty - 1 },
          { x: tx - 1, y: ty },
          { x: tx + 1, y: ty },
        ].filter((n) => !blocked.has(`${n.x},${n.y}`));
        let best: Vec[] = [];
        for (const n of neighbors) {
          const p = bfsPath(g.tile, n, blocked);
          if (p.length && (!best.length || p.length < best.length)) best = p;
        }
        if (!best.length) {
          if (neighbors.length) best = bfsPath(g.tile, neighbors[0], blocked);
        }
        g.path = best.map(tileCenter);
      } else {
        g.path = bfsPath(g.tile, goal, blocked).map(tileCenter);
      }
      g.pendingInteract = thenInteract ?? null;
      // Si ya estamos en el destino, disparar la interacción de inmediato
      if (g.path.length === 0 && g.pendingInteract) {
        const id = g.pendingInteract;
        g.pendingInteract = null;
        setTimeout(() => propsRef.current.onInteract(id), 60);
      }
    };

    const occupiedByNpc = (tx: number, ty: number): boolean => {
      if (tx === PO_SLOT.x && ty === PO_SLOT.y) return true;
      return propsRef.current.npcs.some((n) => {
        const s = DESK_SLOTS[n.slotIndex];
        return s && s.x === tx && s.y === ty;
      });
    };

    const interactionIdFor = (npc: NPCPlacement): string =>
      `${npc.interactable === false ? "worker" : "npc"}:${npc.id}`;

    const blockedTiles = (): Set<string> => {
      const b = new Set<string>();
      for (let y = 0; y < MAP_H; y++)
        for (let x = 0; x < MAP_W; x++)
          if (isStaticSolid(x, y)) b.add(`${x},${y}`);
      b.add(`${PO_SLOT.x},${PO_SLOT.y}`);
      propsRef.current.npcs.forEach((n) => {
        const s = DESK_SLOTS[n.slotIndex];
        if (s) b.add(`${s.x},${s.y}`);
      });
      return b;
    };

    useImperativeHandle(ref, () => ({
      walkTo,
      playerTile: () => ({ ...game.current.tile }),
    }));

    useEffect(() => {
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext("2d")!;
      ctx.imageSmoothingEnabled = false;

      const keyMap: Record<string, Direction> = {
        ArrowUp: "up",
        ArrowDown: "down",
        ArrowLeft: "left",
        ArrowRight: "right",
        w: "up",
        s: "down",
        a: "left",
        d: "right",
        W: "up",
        S: "down",
        A: "left",
        D: "right",
      };

      const tryInteract = () => {
        if (!propsRef.current.controlsEnabled) return;
        const g = game.current;
        const ahead: Vec = {
          x: g.tile.x + (g.dir === "left" ? -1 : g.dir === "right" ? 1 : 0),
          y: g.tile.y + (g.dir === "up" ? -1 : g.dir === "down" ? 1 : 0),
        };
        const candidates: Vec[] = [
          g.tile,
          ahead,
          { x: g.tile.x, y: g.tile.y + 1 },
          { x: g.tile.x, y: g.tile.y - 1 },
          { x: g.tile.x - 1, y: g.tile.y },
          { x: g.tile.x + 1, y: g.tile.y },
        ];
        for (const c of candidates) {
          if (c.x === PO_SLOT.x && c.y === PO_SLOT.y) {
            propsRef.current.onInteract("po");
            return;
          }
          const npc = propsRef.current.npcs.find((n) => {
            const s = DESK_SLOTS[n.slotIndex];
            return s && s.x === c.x && s.y === c.y;
          });
          if (npc) {
            propsRef.current.onInteract(interactionIdFor(npc));
            return;
          }
          const h = hotspotAt(c.x, c.y);
          if (h) {
            propsRef.current.onInteract(h.id);
            return;
          }
        }
        sfx.denied();
      };

      const onKeyDown = (e: KeyboardEvent) => {
        if (!propsRef.current.controlsEnabled) return;
        const dir = keyMap[e.key];
        if (dir) {
          e.preventDefault();
          const g = game.current;
          if (!g.keys.includes(dir)) g.keys.push(dir);
          return;
        }
        if (
          e.key === "e" ||
          e.key === "E" ||
          e.key === "f" ||
          e.key === "F" ||
          e.key === " " ||
          e.key === "Enter"
        ) {
          e.preventDefault();
          tryInteract();
        }
      };
      const onKeyUp = (e: KeyboardEvent) => {
        const dir = keyMap[e.key];
        if (dir) {
          const g = game.current;
          g.keys = g.keys.filter((k) => k !== dir);
        }
      };

      const onClick = (e: MouseEvent) => {
        if (!propsRef.current.controlsEnabled) return;
        const rect = canvas.getBoundingClientRect();
        const ix =
          ((e.clientX - rect.left) / rect.width) * CANVAS_W +
          game.current.camera.x;
        const iy =
          ((e.clientY - rect.top) / rect.height) * CANVAS_H +
          game.current.camera.y;
        const tx = Math.floor(ix / TILE);
        const ty = Math.floor(iy / TILE);
        const g = game.current;
        // ¿clic en el PO?
        if (tx === PO_SLOT.x && ty === PO_SLOT.y) {
          walkTo(tx, ty, "po");
          return;
        }
        // ¿clic en un NPC?
        const npc = propsRef.current.npcs.find((n) => {
          const s = DESK_SLOTS[n.slotIndex];
          return s && s.x === tx && s.y === ty;
        });
        if (npc) {
          walkTo(tx, ty, interactionIdFor(npc));
          return;
        }
        const h = hotspotAt(tx, ty);
        if (h) {
          walkTo(tx, ty, h.id);
          return;
        }
        g.pendingInteract = null;
        const blocked = blockedTiles();
        if (blocked.has(`${tx},${ty}`)) {
          // ¿Es el escritorio de alguien del equipo?
          const deskOwner = propsRef.current.npcs.find((n) => {
            const s = DESK_SLOTS[n.slotIndex];
            return s && ty === s.y + 1 && (tx === s.x || tx === s.x + 1);
          });
          if (deskOwner) {
            walkTo(tx, ty, interactionIdFor(deskOwner));
            return;
          }
          // ¿Es un mueble con zona interactiva?
          const hsId = FURNITURE_HOTSPOT[`${tx},${ty}`];
          const hs = hsId ? HOTSPOTS.find((h) => h.id === hsId) : null;
          if (hs) {
            let best: Vec[] = [];
            let bestTile = hs.tiles[0];
            for (const t of hs.tiles) {
              if (blocked.has(`${t.x},${t.y}`)) continue;
              const p = bfsPath(g.tile, t, blocked);
              if (p.length && (!best.length || p.length < best.length)) {
                best = p;
                bestTile = t;
              }
            }
            if (best.length || !blocked.has(`${bestTile.x},${bestTile.y}`)) {
              walkTo(bestTile.x, bestTile.y, hs.id);
            }
          }
          return;
        }
        g.path = bfsPath(g.tile, { x: tx, y: ty }, blocked).map(tileCenter);
      };

      window.addEventListener("keydown", onKeyDown);
      window.addEventListener("keyup", onKeyUp);
      canvas.addEventListener("click", onClick);

      // ── Bucle principal ──────────────────────────────────────
      let raf = 0;
      let last = performance.now();
      let stepSfxTimer = 0;

      const loop = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const g = game.current;
        const SPEED = 68;

        // Movimiento
        if (g.path.length) {
          const target = g.path[0];
          const dx = target.x - g.pos.x;
          const dy = target.y - g.pos.y;
          const dist = Math.hypot(dx, dy);
          g.moving = true;
          if (Math.abs(dx) > Math.abs(dy)) g.dir = dx > 0 ? "right" : "left";
          else if (Math.abs(dy) > 0.5) g.dir = dy > 0 ? "down" : "up";
          if (dist <= SPEED * dt) {
            g.pos = { ...target };
            g.tile = {
              x: Math.floor(g.pos.x / TILE),
              y: Math.floor(g.pos.y / TILE),
            };
            g.path.shift();
            if (!g.path.length && g.pendingInteract) {
              const id = g.pendingInteract;
              g.pendingInteract = null;
              propsRef.current.onInteract(id);
            }
          } else {
            g.pos.x += (dx / dist) * SPEED * dt;
            g.pos.y += (dy / dist) * SPEED * dt;
          }
          g.frameTimer += dt;
          stepSfxTimer += dt;
          if (stepSfxTimer > 0.28) {
            stepSfxTimer = 0;
            sfx.step();
          }
          if (g.frameTimer > 0.16) {
            g.frameTimer = 0;
            g.frame = (g.frame + 1) % 2;
          }
        } else {
          g.moving = false;
          g.frame = 0;
          // Entrada por teclado: siguiente baldosa
          if (propsRef.current.controlsEnabled && g.keys.length) {
            const dir = g.keys[g.keys.length - 1];
            g.dir = dir;
            const nt = {
              x: g.tile.x + (dir === "left" ? -1 : dir === "right" ? 1 : 0),
              y: g.tile.y + (dir === "up" ? -1 : dir === "down" ? 1 : 0),
            };
            const blocked = blockedTiles();
            if (!blocked.has(`${nt.x},${nt.y}`)) {
              g.path = [tileCenter(nt)];
            }
          }
        }
        g.bobTimer += dt;
        g.arrowTimer += dt;

        const targetCamera = {
          x: clamp(g.pos.x - CANVAS_W / 2, 0, WORLD_W - CANVAS_W),
          y: clamp(g.pos.y - CANVAS_H / 2, 0, WORLD_H - CANVAS_H),
        };
        const cameraEase = Math.min(1, dt * 8);
        g.camera.x += (targetCamera.x - g.camera.x) * cameraEase;
        g.camera.y += (targetCamera.y - g.camera.y) * cameraEase;

        const currentArea = areaAt(g.tile.x, g.tile.y);
        if (currentArea.id !== g.areaId) {
          g.areaId = currentArea.id;
          propsRef.current.onAreaChange?.(currentArea.id);
        }
        const playerTileKey = `${g.tile.x},${g.tile.y}`;
        if (playerTileKey !== g.reportedTileKey) {
          g.reportedTileKey = playerTileKey;
          propsRef.current.onPlayerMove?.({ ...g.tile });
        }

        // ── Dibujo ─────────────────────────────────────────────
        ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

        // Baldosas
        const firstTileX = Math.max(0, Math.floor(g.camera.x / TILE) - 1);
        const lastTileX = Math.min(
          MAP_W - 1,
          Math.ceil((g.camera.x + CANVAS_W) / TILE) + 1,
        );
        const firstTileY = Math.max(0, Math.floor(g.camera.y / TILE) - 1);
        const lastTileY = Math.min(
          MAP_H - 1,
          Math.ceil((g.camera.y + CANVAS_H) / TILE) + 1,
        );
        for (let y = firstTileY; y <= lastTileY; y += 1) {
          for (let x = firstTileX; x <= lastTileX; x += 1) {
            const drawX = Math.round(x * TILE - g.camera.x);
            const drawY = Math.round(y * TILE - g.camera.y);
            const key = tileKeyAt(x, y);
            if (key === "door") {
              const door = OFFICE_DOORS.find((candidate) =>
                candidate.tiles.some((tile) => tile.x === x && tile.y === y),
              );
              const visual = ROOM_VISUALS[door?.areaId || "hall"];
              ctx.fillStyle = "#22223b";
              ctx.fillRect(drawX, drawY, TILE, TILE);
              ctx.fillStyle = visual.accent;
              ctx.fillRect(drawX + 2, drawY + 2, TILE - 4, TILE - 4);
              ctx.fillStyle = "#fffdf5";
              ctx.fillRect(drawX + 6, drawY + 4, 4, 8);
              ctx.fillStyle = "#22223b";
              ctx.fillRect(drawX + 7, drawY + 6, 2, 4);
              continue;
            }
            const t = TILES[key] ?? TILES.floor;
            drawSprite(ctx, t.map, t.palette, drawX, drawY);
          }
        }

        // Room signs are part of the map so they follow the camera.
        const activeAreaIds = new Set(
          propsRef.current.npcs
            .filter((npc) => npc.busy)
            .map((npc) => {
              const slot = DESK_SLOTS[npc.slotIndex];
              return slot ? areaAt(slot.x, slot.y).id : "";
            }),
        );
        for (const area of OFFICE_AREAS) {
          if (area.id === "hall") continue;
          const x = Math.round(area.labelTile.x * TILE - g.camera.x);
          const y = Math.round(area.labelTile.y * TILE - g.camera.y);
          if (x < -180 || x > CANVAS_W || y < -20 || y > CANVAS_H) continue;
          const label =
            propsRef.current.locale === "en" ? area.labelEn : area.label;
          const visual = ROOM_VISUALS[area.id];
          ctx.font = "bold 9px IBM Plex Sans, sans-serif";
          const width = Math.ceil(ctx.measureText(label).width) + 10;
          ctx.fillStyle = "rgba(255, 253, 245, 0.98)";
          ctx.fillRect(x, y, width, 19);
          ctx.strokeStyle = "#22223b";
          ctx.strokeRect(x + 0.5, y + 0.5, width - 1, 18);
          ctx.fillStyle = visual.accent;
          ctx.fillRect(x, y, 4, 19);
          ctx.fillStyle = "#22223b";
          ctx.textBaseline = "top";
          ctx.fillText(label, x + 6, y + 5);
          if (activeAreaIds.has(area.id)) {
            const activityLabel =
              propsRef.current.locale === "en" ? "Active" : "En curso";
            ctx.font = "bold 7px IBM Plex Sans, sans-serif";
            const activityWidth =
              Math.ceil(ctx.measureText(activityLabel).width) + 9;
            ctx.fillStyle = "rgba(34, 34, 59, 0.92)";
            ctx.fillRect(x, y + 20, activityWidth, 12);
            ctx.fillStyle = visual.accent;
            ctx.fillRect(x + 2, y + 24, 4, 4);
            ctx.fillStyle = "#fffdf5";
            ctx.fillText(activityLabel, x + 8, y + 22);
          }
        }

        // Objetos ordenados por profundidad (pies)
        type Drawable = { feetY: number; draw: () => void };
        const drawables: Drawable[] = [];

        // Muebles
        for (const f of FURNITURE_PLACEMENTS) {
          const spr = FURNITURE[f.sprite];
          if (!spr) continue;
          drawables.push({
            feetY: f.ty * TILE + spr.map.length,
            draw: () =>
              drawSprite(
                ctx,
                spr.map,
                spr.palette,
                Math.round(f.tx * TILE - g.camera.x),
                Math.round(f.ty * TILE - g.camera.y),
              ),
          });
        }

        // PO (Pau) en recepción
        const poBob = Math.floor(g.bobTimer / 0.7) % 2 === 0 ? 0 : 1;
        drawables.push({
          feetY: PO_SLOT.y * TILE + 17,
          draw: () =>
            drawSprite(
              ctx,
              poFrames.down[poBob === 0 ? 0 : 1],
              propsRef.current.poPalette,
              Math.round(PO_SLOT.x * TILE - g.camera.x),
              Math.round(PO_SLOT.y * TILE - 1 - g.camera.y),
            ),
        });

        // NPCs del equipo
        for (const n of propsRef.current.npcs) {
          const s = DESK_SLOTS[n.slotIndex];
          if (!s) continue;
          const bob =
            Math.floor(g.bobTimer / 0.7 + n.slotIndex * 0.3) % 2 === 0 ? 0 : 1;
          drawables.push({
            feetY: s.y * TILE + 17,
            draw: () => {
              // Pick pose: typing / thinking while busy, else idle bob
              const pose = n.pose ?? (n.busy ? "type" : "idle");
              const npcFrames = framesFor(n.accessory);
              let frame: SpriteMap;
              if (pose === "type") {
                frame = npcFrames.type[bob === 0 ? 0 : 1];
              } else if (pose === "think") {
                frame = npcFrames.think[bob === 0 ? 0 : 1];
              } else {
                frame = npcFrames.down[bob === 0 ? 0 : 1];
              }
              const spriteX = Math.round(s.x * TILE - g.camera.x);
              const spriteY = Math.round(s.y * TILE - 1 - g.camera.y);
              drawSprite(ctx, frame, n.palette, spriteX, spriteY);
              if (n.busy) {
                // A compact fixed marker indicates active work without pulsing.
                ctx.fillStyle = "#ffd866";
                ctx.fillRect(spriteX + 5, spriteY - 5, 7, 3);
              } else if (n.hasNew) {
                const bounce = Math.sin(g.arrowTimer * 5 + n.slotIndex) * 1.5;
                drawSprite(
                  ctx,
                  BUBBLE,
                  BUBBLE_PAL,
                  spriteX + 4,
                  spriteY - 14 + bounce,
                );
              }
            },
          });
        }

        // Jugador
        const playerFrames = framesFor(propsRef.current.playerAccessory);
        const pFrames = playerFrames[g.dir];
        const pSprite = g.moving ? pFrames[g.frame === 0 ? 1 : 2] : pFrames[0];
        drawables.push({
          feetY: g.pos.y + 9,
          draw: () => {
            const playerX = Math.round(g.pos.x - 8 - g.camera.x);
            const playerY = Math.round(g.pos.y - 9 - g.camera.y);
            ctx.fillStyle = "rgba(34, 34, 59, 0.35)";
            ctx.beginPath();
            ctx.ellipse(playerX + 8, playerY + 17, 8, 3, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#fffdf5";
            ctx.lineWidth = 2;
            ctx.strokeRect(playerX - 2, playerY - 2, 20, 22);
            drawSprite(
              ctx,
              pSprite,
              propsRef.current.playerPalette,
              playerX,
              playerY,
            );
          },
        });

        drawables.sort((a, b) => a.feetY - b.feetY);
        drawables.forEach((d) => d.draw());

        drawNameplate(
          ctx,
          propsRef.current.poDisplayName,
          propsRef.current.poRoleLabel,
          PO_SLOT.x * TILE,
          PO_SLOT.y * TILE + 20,
          g.camera,
          "#e25c5c",
        );
        for (const member of propsRef.current.npcs) {
          const slot = DESK_SLOTS[member.slotIndex];
          if (!slot || !member.displayName || !member.roleLabel) continue;
          drawNameplate(
            ctx,
            member.displayName,
            member.roleLabel,
            slot.x * TILE,
            slot.y * TILE + 20,
            g.camera,
            member.palette.T || "#ffd866",
          );
        }

        const playerScreenX = Math.round(g.pos.x - g.camera.x);
        const playerScreenY = Math.round(g.pos.y - 44 - g.camera.y);
        const playerLabel = propsRef.current.locale === "en" ? "You" : "Tú";
        ctx.font = "bold 8px IBM Plex Sans, sans-serif";
        const playerLabelWidth =
          Math.ceil(ctx.measureText(playerLabel).width) + 8;
        ctx.fillStyle = "#22223b";
        ctx.fillRect(
          playerScreenX - playerLabelWidth / 2,
          playerScreenY,
          playerLabelWidth,
          13,
        );
        ctx.fillStyle = "#ffd866";
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(playerLabel, playerScreenX, playerScreenY + 3);
        ctx.textAlign = "start";

        const door = nearbyDoor(g.tile);
        if (door) {
          const area = OFFICE_AREAS.find(
            (candidate) => candidate.id === door.areaId,
          );
          if (area) {
            const label =
              propsRef.current.locale === "en"
                ? `Enter: ${area.labelEn}`
                : `Entrar: ${area.label}`;
            ctx.font = "bold 8px IBM Plex Sans, sans-serif";
            const width = Math.ceil(ctx.measureText(label).width) + 18;
            const left = Math.round((CANVAS_W - width) / 2);
            ctx.fillStyle = "rgba(34, 34, 59, 0.94)";
            ctx.fillRect(left, CANVAS_H - 30, width, 20);
            ctx.strokeStyle = ROOM_VISUALS[area.id].accent;
            ctx.strokeRect(left + 0.5, CANVAS_H - 29.5, width - 1, 19);
            ctx.fillStyle = "#fffdf5";
            ctx.textAlign = "center";
            ctx.fillText(label, CANVAS_W / 2, CANVAS_H - 24);
            ctx.textAlign = "start";
          }
        }

        // Flecha de highlight
        const hl = propsRef.current.highlightTile;
        if (hl) {
          const bounce = Math.sin(g.arrowTimer * 6) * 2;
          drawSprite(
            ctx,
            ARROW,
            ARROW_PAL,
            Math.round(hl.x * TILE + 3 - g.camera.x),
            Math.round(hl.y * TILE - 10 + bounce - g.camera.y),
          );
        }

        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);

      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("keyup", onKeyUp);
        canvas.removeEventListener("click", onClick);
      };
    }, []);

    return (
      <canvas
        ref={canvasRef}
        width={CANVAS_W}
        height={CANVAS_H}
        className="office-canvas h-auto w-full cursor-crosshair [image-rendering:pixelated]"
        aria-label={
          props.locale === "en"
            ? "Interactive office map. Use arrow keys or WASD to move, and F or E to talk."
            : "Mapa interactivo de la oficina. Usa las flechas o WASD para moverte, y F o E para hablar."
        }
        role="application"
        tabIndex={0}
        style={{ display: "block" }}
      />
    );
  },
);
