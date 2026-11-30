// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT

import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "../lib/api";
import { describeCatalogAgent } from "../lib/agentCopy";
import type { Locale } from "../lib/i18n";
import { OFFICE_AREAS } from "../pixel/office";
import { TEAM_MEMBERS } from "../lib/team";
import { lookForAgent } from "../lib/palettes";

interface CatalogAgentItem {
  id: string;
  name: string;
  type: string;
  category: string;
}

export function AgentsPanel({
  hired,
  locale,
  onHire,
  onClose,
  onVisitArea,
}: {
  hired: string[];
  locale: Locale;
  onHire: (ids: string[]) => void;
  onClose: () => void;
  onVisitArea: (areaId: string) => void;
}) {
  const [agents, setAgents] = useState<CatalogAgentItem[]>([]);
  const [count, setCount] = useState(0);
  const [view, setView] = useState<"office" | "specialists">("office");
  const [selectedType, setSelectedType] = useState("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [visibleLimit, setVisibleLimit] = useState(40);
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    void api.agents().then((response) => {
      setAgents(response.agents);
      setCount(response.count);
    });
  }, []);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = [
        ...dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        ),
      ].filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus();
    };
  }, []);

  const types = useMemo(
    () => ["all", ...new Set(agents.map((agent) => agent.type))],
    [agents],
  );
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filteredAgents = agents.filter((agent) => {
    if (selectedType !== "all" && agent.type !== selectedType) return false;
    if (!normalizedQuery) return true;
    const summary = describeCatalogAgent(agent, locale);
    return [
      agent.name,
      summary.department,
      summary.description,
      summary.useWhen,
    ]
      .join(" ")
      .toLocaleLowerCase()
      .includes(normalizedQuery);
  });
  const visibleAgents = filteredAgents.slice(0, visibleLimit);

  useEffect(() => {
    setVisibleLimit(40);
  }, [normalizedQuery, selectedType, view]);

  const toggle = (id: string) => {
    setSelected((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="modal-layer directory-layer fixed inset-0 z-40 flex items-center justify-center p-4">
      <section
        ref={dialogRef}
        className="pixel-panel directory-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="team-directory-title"
      >
        <header className="directory-header">
          <div>
            <h2
              id="team-directory-title"
              className="text-xl font-semibold text-ink"
            >
              {locale === "en"
                ? "People and specialists"
                : "Personas y especialistas"}
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-soft">
              {locale === "en"
                ? "Meet the people in each room or find a specialist by the outcome you need."
                : "Conoce a las personas de cada sala o busca un especialista según el resultado que necesitas."}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="directory-close"
            onClick={onClose}
          >
            {locale === "en" ? "Close" : "Cerrar"}
          </button>
        </header>

        <div className="directory-tabs">
          <button
            type="button"
            className={
              view === "office"
                ? "directory-tab directory-tab-active"
                : "directory-tab"
            }
            onClick={() => setView("office")}
          >
            {locale === "en" ? "Office team" : "Equipo de la oficina"}
          </button>
          <button
            type="button"
            className={
              view === "specialists"
                ? "directory-tab directory-tab-active"
                : "directory-tab"
            }
            onClick={() => setView("specialists")}
          >
            {locale === "en"
              ? `${count} specialists`
              : `${count} especialistas`}
          </button>
        </div>

        {view === "office" ? (
          <div className="directory-office-grid">
            {TEAM_MEMBERS.map((member, index) => {
              const area = OFFICE_AREAS.find(
                (item) => item.id === member.department,
              );
              const look = lookForAgent(
                member.id === "pau" ? "po-pau" : member.id,
                member.slotIndex ?? index,
              );
              return (
                <article key={member.id} className="team-card">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <span
                        className="team-avatar"
                        style={{ backgroundColor: look.palette.T }}
                        aria-hidden="true"
                      >
                        {member.name.slice(0, 1)}
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold text-ink">
                          {member.name}
                        </h3>
                        <p className="text-sm text-ink-soft">
                          {locale === "en" ? member.roleEn : member.role}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-ink-soft">
                      {locale === "en" ? area?.labelEn : area?.label}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-ink">
                    {locale === "en"
                      ? member.descriptionEn
                      : member.description}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-ink-soft">
                    <strong>
                      {locale === "en" ? "Good request:" : "Buen pedido:"}
                    </strong>{" "}
                    {locale === "en" ? member.askExampleEn : member.askExample}
                  </p>
                  <div className="mt-auto pt-4">
                    <button
                      type="button"
                      className="text-sm font-semibold text-ink underline"
                      onClick={() => {
                        onVisitArea(member.department);
                        onClose();
                      }}
                    >
                      {locale === "en" ? "Go to their room" : "Ir a su sala"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <>
            <div className="directory-specialist-layout">
              <aside className="directory-filter-panel">
                <label
                  className="block text-sm font-semibold text-ink"
                  htmlFor="agent-search"
                >
                  {locale === "en" ? "What do you need?" : "¿Qué necesitas?"}
                </label>
                <input
                  id="agent-search"
                  className="mt-2 w-full border-2 border-ink bg-white px-3 py-2 text-sm"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={
                    locale === "en" ? "Example: privacy" : "Ejemplo: privacidad"
                  }
                />
                <div className="mt-4 space-y-1">
                  {types.map((type) => {
                    const sample = agents.find((agent) => agent.type === type);
                    const label =
                      type === "all"
                        ? locale === "en"
                          ? "All departments"
                          : "Todas las áreas"
                        : sample
                          ? describeCatalogAgent(sample, locale).department
                          : type;
                    return (
                      <button
                        key={type}
                        type="button"
                        className={
                          selectedType === type
                            ? "directory-filter directory-filter-active"
                            : "directory-filter"
                        }
                        onClick={() => setSelectedType(type)}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </aside>

              <div className="directory-results">
                <p className="mb-3 text-sm text-ink-soft">
                  {locale === "en"
                    ? `${filteredAgents.length} matching specialists`
                    : `${filteredAgents.length} especialistas encontrados`}
                </p>
                <div className="grid gap-3 lg:grid-cols-2">
                  {visibleAgents.map((agent) => {
                    const isHired = hired.includes(agent.id);
                    const summary = describeCatalogAgent(agent, locale);
                    return (
                      <label key={agent.id} className="specialist-card">
                        <input
                          type="checkbox"
                          checked={selected.has(agent.id) || isHired}
                          disabled={isHired}
                          onChange={() => toggle(agent.id)}
                          aria-label={agent.name}
                        />
                        <span className="min-w-0">
                          <span className="flex items-start justify-between gap-2">
                            <strong className="text-sm text-ink">
                              {agent.name}
                            </strong>
                            <span className="text-xs text-ink-soft">
                              {summary.department}
                            </span>
                          </span>
                          <span className="mt-1 block text-sm leading-relaxed text-ink">
                            {summary.description}
                          </span>
                          <span className="mt-2 block text-xs leading-relaxed text-ink-soft">
                            {summary.useWhen}
                          </span>
                          {isHired && (
                            <span className="mt-2 block text-xs font-semibold text-ink">
                              {locale === "en"
                                ? "Already available"
                                : "Ya está disponible"}
                            </span>
                          )}
                        </span>
                      </label>
                    );
                  })}
                </div>
                {visibleAgents.length < filteredAgents.length && (
                  <button
                    type="button"
                    className="pixel-btn mx-auto mt-4 block"
                    onClick={() => setVisibleLimit((current) => current + 40)}
                  >
                    {locale === "en"
                      ? `Show ${Math.min(40, filteredAgents.length - visibleAgents.length)} more`
                      : `Mostrar ${Math.min(40, filteredAgents.length - visibleAgents.length)} más`}
                  </button>
                )}
              </div>
            </div>
            <footer className="directory-footer">
              <span className="text-sm text-ink-soft">
                {locale === "en"
                  ? `${selected.size} selected`
                  : `${selected.size} seleccionados`}
              </span>
              <button
                type="button"
                className="pixel-btn pixel-btn-primary"
                disabled={selected.size === 0}
                onClick={() => {
                  onHire([...selected]);
                  setSelected(new Set());
                }}
              >
                {locale === "en" ? "Add to project" : "Agregar al proyecto"}
              </button>
            </footer>
          </>
        )}
      </section>
    </div>
  );
}
