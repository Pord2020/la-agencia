// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT

/**
 * @module officeMap
 * A camera-sized office campus with six departments, a guidance room and a
 * central hall.
 * The layout is original and uses RPG conventions only as interaction cues.
 */

export const TILE = 16;
export const MAP_W = 60;
export const MAP_H = 38;

/** The canvas is a viewport; the world is intentionally larger than the view. */
export const VIEWPORT_TILES_W = 40;
export const VIEWPORT_TILES_H = 24;
export const CANVAS_W = VIEWPORT_TILES_W * TILE;
export const CANVAS_H = VIEWPORT_TILES_H * TILE;
export const WORLD_W = MAP_W * TILE;
export const WORLD_H = MAP_H * TILE;

export interface DeskSlot {
  x: number;
  y: number;
}

export interface OfficeArea {
  id: string;
  label: string;
  labelEn: string;
  purpose: string;
  purposeEn: string;
  bounds: { left: number; top: number; right: number; bottom: number };
  /** Walkable tile inside the room, immediately after its door. */
  entry: DeskSlot;
  labelTile: DeskSlot;
}

export interface RoomVisual {
  accent: string;
  accentSoft: string;
  symbol: string;
  floorKey: string;
}

/** Shared visual tokens keep the canvas, minimap and UI in sync. */
export const ROOM_VISUALS: Record<string, RoomVisual> = {
  engineering: {
    accent: "#4f8dd6",
    accentSoft: "#dceaf8",
    symbol: "<>",
    floorKey: "engineering",
  },
  marketing: {
    accent: "#d98245",
    accentSoft: "#f7e5d6",
    symbol: "+",
    floorKey: "marketing",
  },
  design: {
    accent: "#8b6bb5",
    accentSoft: "#e9e0f3",
    symbol: "◇",
    floorKey: "design",
  },
  legal: {
    accent: "#60758f",
    accentSoft: "#e0e7ee",
    symbol: "§",
    floorKey: "legal",
  },
  qa: {
    accent: "#3d8b68",
    accentSoft: "#dceee6",
    symbol: "✓",
    floorKey: "quality",
  },
  operations: {
    accent: "#b78324",
    accentSoft: "#f4ead2",
    symbol: "⚙",
    floorKey: "operations",
  },
  guidance: {
    accent: "#c65353",
    accentSoft: "#f6dfd8",
    symbol: "★",
    floorKey: "guidance",
  },
  hall: {
    accent: "#ffd866",
    accentSoft: "#f7efcc",
    symbol: "i",
    floorKey: "carpet",
  },
};

export const OFFICE_AREAS: OfficeArea[] = [
  {
    id: "engineering",
    label: "Producto y tecnología",
    labelEn: "Product and technology",
    purpose: "Aquí el equipo convierte ideas en funciones que se pueden usar.",
    purposeEn: "The team turns ideas into working product features here.",
    bounds: { left: 1, top: 1, right: 23, bottom: 11 },
    entry: { x: 22, y: 6 },
    labelTile: { x: 3, y: 2 },
  },
  {
    id: "marketing",
    label: "Marketing y crecimiento",
    labelEn: "Marketing and growth",
    purpose:
      "Mensajes, contenidos y acciones para llegar a las personas correctas.",
    purposeEn: "Messaging, content and actions to reach the right people.",
    bounds: { left: 36, top: 1, right: 58, bottom: 11 },
    entry: { x: 37, y: 6 },
    labelTile: { x: 38, y: 2 },
  },
  {
    id: "design",
    label: "Diseño y experiencia",
    labelEn: "Design and experience",
    purpose:
      "Ordena pantallas y recorridos para que el producto sea fácil de entender.",
    purposeEn:
      "Shapes screens and journeys so the product is easy to understand.",
    bounds: { left: 1, top: 13, right: 23, bottom: 23 },
    entry: { x: 22, y: 18 },
    labelTile: { x: 3, y: 14 },
  },
  {
    id: "legal",
    label: "Legal y privacidad",
    labelEn: "Legal and privacy",
    purpose: "Revisa riesgos, privacidad y documentos antes de publicar.",
    purposeEn: "Reviews risks, privacy and documents before release.",
    bounds: { left: 36, top: 13, right: 58, bottom: 23 },
    entry: { x: 37, y: 18 },
    labelTile: { x: 38, y: 14 },
  },
  {
    id: "qa",
    label: "Calidad y seguridad",
    labelEn: "Quality and security",
    purpose:
      "Comprueba que lo construido funcione y conserva evidencia de las pruebas.",
    purposeEn: "Checks that delivered work functions and keeps test evidence.",
    bounds: { left: 1, top: 25, right: 23, bottom: 36 },
    entry: { x: 22, y: 30 },
    labelTile: { x: 3, y: 26 },
  },
  {
    id: "operations",
    label: "Operaciones y cuentas",
    labelEn: "Operations and accounts",
    purpose:
      "Ayuda con cuentas, herramientas y pasos que requieren tu participación.",
    purposeEn:
      "Helps with accounts, tools and steps that require your participation.",
    bounds: { left: 36, top: 25, right: 58, bottom: 36 },
    entry: { x: 37, y: 30 },
    labelTile: { x: 38, y: 26 },
  },
  {
    id: "guidance",
    label: "Acompañamiento",
    labelEn: "Project guidance",
    purpose:
      "Pau organiza el proyecto y Leo te ayuda a entender y configurar lo que el equipo necesita.",
    purposeEn:
      "Pau organizes the project and Leo helps you understand and configure what the team needs.",
    bounds: { left: 25, top: 30, right: 34, bottom: 36 },
    entry: { x: 29, y: 31 },
    labelTile: { x: 25, y: 30 },
  },
  {
    id: "hall",
    label: "Recepción y pasillo central",
    labelEn: "Reception and central hall",
    purpose: "Desde aquí puedes entrar a cualquiera de los departamentos.",
    purposeEn: "From here you can enter any department.",
    bounds: { left: 25, top: 1, right: 34, bottom: 29 },
    entry: { x: 30, y: 28 },
    labelTile: { x: 26, y: 26 },
  },
];

export const DEPARTMENT_AREAS = OFFICE_AREAS.filter(
  (area) => area.id !== "hall",
);

export interface OfficeDoor {
  areaId: string;
  tiles: [DeskSlot, DeskSlot];
  hallApproach: DeskSlot;
}

/** Two-tile doorways make every department entrance recognizable and reachable. */
export const OFFICE_DOORS: OfficeDoor[] = [
  {
    areaId: "engineering",
    tiles: [
      { x: 24, y: 6 },
      { x: 24, y: 7 },
    ],
    hallApproach: { x: 25, y: 6 },
  },
  {
    areaId: "marketing",
    tiles: [
      { x: 35, y: 6 },
      { x: 35, y: 7 },
    ],
    hallApproach: { x: 34, y: 6 },
  },
  {
    areaId: "design",
    tiles: [
      { x: 24, y: 18 },
      { x: 24, y: 19 },
    ],
    hallApproach: { x: 25, y: 18 },
  },
  {
    areaId: "legal",
    tiles: [
      { x: 35, y: 18 },
      { x: 35, y: 19 },
    ],
    hallApproach: { x: 34, y: 18 },
  },
  {
    areaId: "qa",
    tiles: [
      { x: 24, y: 27 },
      { x: 24, y: 28 },
    ],
    hallApproach: { x: 25, y: 27 },
  },
  {
    areaId: "operations",
    tiles: [
      { x: 35, y: 27 },
      { x: 35, y: 28 },
    ],
    hallApproach: { x: 34, y: 27 },
  },
  {
    areaId: "guidance",
    tiles: [
      { x: 29, y: 29 },
      { x: 30, y: 29 },
    ],
    hallApproach: { x: 29, y: 28 },
  },
];

/** Build walls and doors once so collision and rendering share one source. */
function buildMap(): string[] {
  const grid = Array.from({ length: MAP_H }, () =>
    Array.from({ length: MAP_W }, () => "."),
  );

  for (let x = 0; x < MAP_W; x += 1) {
    grid[0][x] = "W";
    grid[MAP_H - 1][x] = "W";
  }
  for (let y = 0; y < MAP_H; y += 1) {
    grid[y][0] = "W";
    grid[y][MAP_W - 1] = "W";
    grid[y][24] = "W";
    grid[y][35] = "W";
  }

  for (const y of [12, 24]) {
    for (let x = 1; x <= 23; x += 1) grid[y][x] = "W";
    for (let x = 36; x <= 58; x += 1) grid[y][x] = "W";
  }

  for (let y = 1; y <= 36; y += 1) {
    for (let x = 25; x <= 34; x += 1) grid[y][x] = "c";
  }

  for (const y of [6, 7, 18, 19, 27, 28]) {
    grid[y][24] = "D";
    grid[y][35] = "D";
  }
  for (let x = 25; x <= 34; x += 1) grid[29][x] = "W";
  grid[29][29] = "D";
  grid[29][30] = "D";
  grid[MAP_H - 1][29] = "D";
  grid[MAP_H - 1][30] = "D";

  // Every department gets a restrained but distinct floor treatment.
  const floorCharacters: Record<string, string> = {
    engineering: "e",
    marketing: "g",
    design: "d",
    legal: "l",
    qa: "q",
    operations: "o",
    guidance: "u",
  };
  for (const area of DEPARTMENT_AREAS) {
    const floorCharacter = floorCharacters[area.id];
    for (let y = area.bounds.top; y <= area.bounds.bottom; y += 1) {
      for (let x = area.bounds.left; x <= area.bounds.right; x += 1) {
        grid[y][x] = floorCharacter;
      }
    }
  }
  for (let y = 35; y <= 36; y += 1)
    for (let x = 28; x <= 31; x += 1) grid[y][x] = "m";

  return grid.map((row) => row.join(""));
}

export const MAP = buildMap();

export function tileKeyAt(tx: number, ty: number): string {
  if (ty < 0 || ty >= MAP_H || tx < 0 || tx >= MAP_W) return "wall";
  const ch = MAP[ty][tx];
  switch (ch) {
    case "W":
      return "wall";
    case "k":
      return "kitchen";
    case "c":
      return "carpet";
    case "m":
      return "doormat";
    case "D":
      return "door";
    case "e":
      return "engineering";
    case "g":
      return "marketing";
    case "d":
      return "design";
    case "l":
      return "legal";
    case "q":
      return "quality";
    case "o":
      return "operations";
    case "u":
      return "guidance";
    default:
      return "floor";
  }
}

export function areaAt(tx: number, ty: number): OfficeArea {
  return (
    OFFICE_AREAS.find(
      ({ bounds }) =>
        tx >= bounds.left &&
        tx <= bounds.right &&
        ty >= bounds.top &&
        ty <= bounds.bottom,
    ) ?? OFFICE_AREAS[OFFICE_AREAS.length - 1]
  );
}

export interface FurniturePlacement {
  sprite: string;
  tx: number;
  ty: number;
}

const teamDesks: FurniturePlacement[] = [
  { sprite: "desk", tx: 6, ty: 5 },
  { sprite: "desk", tx: 41, ty: 5 },
  { sprite: "desk", tx: 32, ty: 33 },
  { sprite: "desk", tx: 41, ty: 17 },
  { sprite: "desk", tx: 6, ty: 29 },
  { sprite: "desk", tx: 41, ty: 29 },
  { sprite: "desk", tx: 15, ty: 9 },
  { sprite: "desk", tx: 50, ty: 9 },
  { sprite: "desk", tx: 15, ty: 21 },
  { sprite: "desk", tx: 50, ty: 21 },
  { sprite: "desk", tx: 15, ty: 33 },
  { sprite: "desk", tx: 50, ty: 33 },
];

export const FURNITURE_PLACEMENTS: FurniturePlacement[] = [
  ...teamDesks,
  { sprite: "desk", tx: 26, ty: 33 },
  { sprite: "whiteboard", tx: 3, ty: 1 },
  { sprite: "cabinet", tx: 21, ty: 2 },
  { sprite: "frame", tx: 39, ty: 0 },
  { sprite: "frame", tx: 43, ty: 0 },
  { sprite: "bookshelf", tx: 56, ty: 2 },
  { sprite: "whiteboard", tx: 3, ty: 13 },
  { sprite: "sofa", tx: 18, ty: 21 },
  { sprite: "cabinet", tx: 56, ty: 15 },
  { sprite: "cabinet", tx: 56, ty: 20 },
  { sprite: "whiteboard", tx: 3, ty: 25 },
  { sprite: "bookshelf", tx: 20, ty: 34 },
  { sprite: "kitchen", tx: 55, ty: 25 },
  { sprite: "cooler", tx: 55, ty: 34 },
  { sprite: "sign", tx: 29, ty: 0 },
  { sprite: "plant", tx: 26, ty: 4 },
  { sprite: "plant", tx: 33, ty: 14 },
  { sprite: "plant", tx: 26, ty: 26 },
  { sprite: "codeboard", tx: 20, ty: 9 },
  { sprite: "campaignboard", tx: 55, ty: 8 },
  { sprite: "prototype", tx: 20, ty: 15 },
  { sprite: "legalfiles", tx: 53, ty: 21 },
  { sprite: "testbench", tx: 20, ty: 26 },
  { sprite: "accountstation", tx: 53, ty: 29 },
];

const solidSet = new Set<string>();
const key = (x: number, y: number) => `${x},${y}`;

function addSolid(tx: number, ty: number, w = 1, h = 1) {
  for (let y = ty; y < ty + h; y += 1)
    for (let x = tx; x < tx + w; x += 1) solidSet.add(key(x, y));
}

for (let y = 0; y < MAP_H; y += 1)
  for (let x = 0; x < MAP_W; x += 1) if (MAP[y][x] === "W") addSolid(x, y);

const furnitureSolids: Record<string, { w: number; h: number }> = {
  desk: { w: 2, h: 1 },
  whiteboard: { w: 2, h: 1 },
  cabinet: { w: 1, h: 1 },
  bookshelf: { w: 2, h: 1 },
  sofa: { w: 2, h: 1 },
  kitchen: { w: 2, h: 1 },
  cooler: { w: 1, h: 1 },
  counter: { w: 3, h: 1 },
  plant: { w: 1, h: 1 },
  codeboard: { w: 2, h: 1 },
  campaignboard: { w: 2, h: 1 },
  prototype: { w: 2, h: 1 },
  legalfiles: { w: 2, h: 1 },
  testbench: { w: 2, h: 1 },
  accountstation: { w: 2, h: 1 },
};

for (const furniture of FURNITURE_PLACEMENTS) {
  const size = furnitureSolids[furniture.sprite];
  if (size) addSolid(furniture.tx, furniture.ty, size.w, size.h);
}

export function isStaticSolid(tx: number, ty: number): boolean {
  return solidSet.has(key(tx, ty));
}

/** Leaders are first so existing server activity IDs keep stable positions. */
export const DESK_SLOTS: DeskSlot[] = [
  { x: 6, y: 4 }, // Alex
  { x: 41, y: 4 }, // Maya
  { x: 32, y: 32 }, // Leo
  { x: 41, y: 16 }, // Nora
  { x: 6, y: 28 }, // Sam
  { x: 41, y: 28 }, // Ana
  { x: 15, y: 8 }, // Nico
  { x: 50, y: 8 }, // Vale
  { x: 15, y: 20 }, // Emi
  { x: 50, y: 20 }, // Tomas
  { x: 15, y: 32 }, // Sol
  { x: 50, y: 32 }, // Cami
];

export const LEADER_SLOTS: Record<string, number> = {
  alex: 0,
  maya: 1,
  leo: 2,
  nora: 3,
  sam: 4,
  ana: 5,
};

export const PO_SLOT: DeskSlot = { x: 26, y: 32 };
export const PLAYER_SPAWN: DeskSlot = { x: 29, y: 35 };

export interface Hotspot {
  id: string;
  label: string;
  tiles: DeskSlot[];
}

export const HOTSPOTS: Hotspot[] = [
  {
    id: "reception",
    label: "Sala de acompañamiento",
    tiles: [
      { x: 28, y: 33 },
      { x: 29, y: 33 },
      { x: 30, y: 33 },
    ],
  },
  {
    id: "whiteboard",
    label: "Pizarra de trabajo",
    tiles: [
      { x: 3, y: 2 },
      { x: 4, y: 2 },
      { x: 3, y: 14 },
      { x: 4, y: 14 },
      { x: 3, y: 26 },
      { x: 4, y: 26 },
    ],
  },
  {
    id: "book",
    label: "Biblioteca",
    tiles: [
      { x: 20, y: 33 },
      { x: 21, y: 33 },
    ],
  },
  {
    id: "kitchen",
    label: "Herramientas de operaciones",
    tiles: [
      { x: 55, y: 26 },
      { x: 56, y: 26 },
    ],
  },
];

export function hotspotAt(tx: number, ty: number): Hotspot | null {
  for (const hotspot of HOTSPOTS) {
    if (hotspot.tiles.some((tile) => tile.x === tx && tile.y === ty)) {
      return hotspot;
    }
  }
  return null;
}

/** Furniture tile to interaction zone, used when the clicked tile is solid. */
export const FURNITURE_HOTSPOT: Record<string, string> = {
  "3,1": "whiteboard",
  "4,1": "whiteboard",
  "3,13": "whiteboard",
  "4,13": "whiteboard",
  "3,25": "whiteboard",
  "4,25": "whiteboard",
  "20,34": "book",
  "21,34": "book",
  "55,25": "kitchen",
  "56,25": "kitchen",
  "26,33": "reception",
  "27,33": "reception",
};
