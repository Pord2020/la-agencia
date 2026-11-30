// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT

import { t, type Locale } from "../lib/i18n";

export function OfficeSidebar({
  locale,
  offices,
  activeId,
  collapsed,
  onToggleCollapse,
  onSelect,
  onNew,
}: {
  locale: Locale;
  offices: Array<{
    id: string;
    name: string;
    adapterId: string | null;
    projectId: string | null;
  }>;
  activeId: string;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onSelect: (id: string) => void;
  onNew: () => void;
}) {
  return (
    <aside
      className={`flex shrink-0 flex-col border-r border-cream/15 bg-ink transition-[width] duration-150 ${
        collapsed ? "w-11" : "w-56"
      }`}
    >
      <button
        type="button"
        className="min-h-11 border-b border-cream/15 px-3 py-2 text-left text-xs font-semibold text-sun"
        onClick={onToggleCollapse}
        title={t(locale, "offices")}
      >
        {collapsed ? "›" : `‹ ${t(locale, "offices")}`}
      </button>
      {!collapsed && (
        <>
          {offices.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => onSelect(o.id)}
              className={`border-b border-cream/10 px-3 py-3 text-left text-sm ${
                activeId === o.id
                  ? "bg-sun/20 text-sun"
                  : "text-cream/80 hover:bg-cream/5"
              }`}
            >
              <div className="truncate font-semibold">{o.name}</div>
              <div className="mt-1 truncate text-xs opacity-70">
                {o.projectId
                  ? locale === "en"
                    ? "Project ready"
                    : "Proyecto disponible"
                  : locale === "en"
                    ? "No project linked"
                    : "Sin proyecto vinculado"}
              </div>
            </button>
          ))}
          <button
            type="button"
            className="pixel-btn pixel-btn-primary m-3"
            onClick={onNew}
          >
            {t(locale, "newOffice")}
          </button>
        </>
      )}
    </aside>
  );
}
