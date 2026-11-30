// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT

import { useState } from "react";
import type { Locale } from "../lib/i18n";
import {
  MAP_H,
  MAP_W,
  OFFICE_AREAS,
  OFFICE_DOORS,
  ROOM_VISUALS,
} from "../pixel/office";

export function OfficeMiniMap({
  locale,
  currentAreaId,
  playerTile,
}: {
  locale: Locale;
  currentAreaId: string;
  playerTile: { x: number; y: number };
}) {
  const [collapsed, setCollapsed] = useState(false);
  const currentArea =
    OFFICE_AREAS.find((area) => area.id === currentAreaId) ??
    OFFICE_AREAS[OFFICE_AREAS.length - 1];
  const locationLabel =
    locale === "en" ? currentArea.labelEn : currentArea.label;

  return (
    <aside
      className="office-minimap"
      data-collapsed={collapsed}
      data-testid="office-minimap"
      aria-label={locale === "en" ? "Office map" : "Plano de la oficina"}
    >
      <div className="minimap-header">
        <div>
          <div className="minimap-title">
            {locale === "en" ? "Office map" : "Plano de la oficina"}
          </div>
          {!collapsed && (
            <div className="minimap-location">
              {locale === "en" ? "You are in" : "Estás en"}: {locationLabel}
            </div>
          )}
        </div>
        <button
          type="button"
          className="minimap-toggle"
          aria-expanded={!collapsed}
          aria-label={
            collapsed
              ? locale === "en"
                ? "Show office map"
                : "Mostrar plano de la oficina"
              : locale === "en"
                ? "Hide office map"
                : "Ocultar plano de la oficina"
          }
          onClick={() => setCollapsed((value) => !value)}
        >
          {collapsed ? "+" : "−"}
        </button>
      </div>

      {!collapsed && (
        <svg
          className="minimap-map"
          viewBox={`0 0 ${MAP_W} ${MAP_H}`}
          role="img"
          aria-label={
            locale === "en"
              ? `Office layout. Your location: ${locationLabel}.`
              : `Distribución de la oficina. Tu ubicación: ${locationLabel}.`
          }
        >
          <rect width={MAP_W} height={MAP_H} fill="#22223b" />
          {OFFICE_AREAS.map((area) => {
            const visual = ROOM_VISUALS[area.id];
            const { left, top, right, bottom } = area.bounds;
            const active = area.id === currentAreaId;
            return (
              <g key={area.id}>
                <rect
                  x={left}
                  y={top}
                  width={right - left + 1}
                  height={bottom - top + 1}
                  fill={visual.accentSoft}
                  stroke={active ? "#fffdf5" : visual.accent}
                  strokeWidth={active ? 1.2 : 0.5}
                />
                <text
                  x={(left + right) / 2}
                  y={(top + bottom) / 2 + 1.3}
                  textAnchor="middle"
                  fontSize="3.6"
                  fontWeight="700"
                  fill="#22223b"
                >
                  {visual.symbol}
                </text>
              </g>
            );
          })}
          {OFFICE_DOORS.flatMap((door) =>
            door.tiles.map((tile) => (
              <rect
                key={`${door.areaId}-${tile.x}-${tile.y}`}
                x={tile.x}
                y={tile.y}
                width="1"
                height="1"
                fill={ROOM_VISUALS[door.areaId].accent}
              />
            )),
          )}
          <circle
            cx={playerTile.x + 0.5}
            cy={playerTile.y + 0.5}
            r="1.7"
            fill="#ffd866"
            stroke="#22223b"
            strokeWidth="0.8"
          />
        </svg>
      )}
    </aside>
  );
}
