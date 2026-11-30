// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT

import type { PreviewDTO, ProjectDTO, SprintDTO } from "../lib/api";
import { t, type Locale } from "../lib/i18n";

export function SprintPanel({
  project,
  locale,
  onPlan,
  onRun,
  onFeedback,
  preview,
  onStartPreview,
  onSharePreview,
  onStopShare,
  busy,
}: {
  project: ProjectDTO;
  locale: Locale;
  onPlan: () => void;
  onRun: (sprintId: string) => void;
  onFeedback: (
    sprintId: string,
    decision: "approve" | "request_changes",
    comment: string,
  ) => void;
  preview: PreviewDTO | null;
  onStartPreview: () => void;
  onSharePreview: () => void;
  onStopShare: () => void;
  busy: boolean;
}) {
  const epics = project.epics || [];
  const currentEpic = epics.find((epic) => epic.status === "doing") || epics[0];
  const epicSprints = project.sprints.filter(
    (sprint) =>
      !currentEpic || sprint.epicId === currentEpic.id || !sprint.epicId,
  );
  const latest = project.sprints[project.sprints.length - 1] as
    SprintDTO | undefined;
  const statusLabels: Record<string, { es: string; en: string }> = {
    todo: { es: "Pendiente", en: "Pending" },
    doing: { es: "En curso", en: "In progress" },
    done: { es: "Listo", en: "Done" },
    blocked: { es: "Bloqueado", en: "Blocked" },
  };

  return (
    <section className="pixel-panel flex h-full flex-col overflow-hidden text-ink">
      <header className="border-b-2 border-ink bg-cream-dark px-4 py-3">
        <h2 className="text-lg font-semibold">{t(locale, "sprints")}</h2>
        <p className="mt-1 text-xs leading-relaxed text-ink-soft">
          {locale === "en"
            ? "Plan, run and review one delivery at a time."
            : "Planifica, ejecuta y revisa una entrega a la vez."}
        </p>
      </header>

      <div className="flex-1 space-y-4 overflow-auto p-4 text-sm">
        {currentEpic && (
          <section className="border border-ink/30 bg-cream-dark/40 p-3">
            <h3 className="text-sm font-semibold">
              {t(locale, "epic")} {currentEpic.order}: {currentEpic.title}
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {(epicSprints.length ? epicSprints : project.sprints).map(
                (sprint) => {
                  const done = sprint.status === "done";
                  const active =
                    sprint.status === "running" || sprint.status === "review";
                  return (
                    <div
                      key={sprint.id}
                      title={sprint.goal}
                      className={`flex h-8 w-8 items-center justify-center border-2 text-xs font-bold ${
                        done
                          ? "border-ink bg-ink text-cream"
                          : active
                            ? "border-sun bg-white"
                            : "border-ink/40 bg-white"
                      }`}
                    >
                      {done ? "✓" : sprint.number}
                    </div>
                  );
                },
              )}
            </div>
            {latest && (
              <p className="mt-2 text-xs leading-relaxed text-ink-soft">
                {t(locale, "sprintOf")} {latest.number}
                {epicSprints.length > 0
                  ? ` ${t(locale, "of")} ${Math.max(epicSprints.length, latest.number)}`
                  : ""}
                : {latest.goal.slice(0, 80)}
              </p>
            )}
          </section>
        )}

        <button
          type="button"
          className="pixel-btn pixel-btn-primary w-full"
          disabled={busy}
          onClick={onPlan}
        >
          {t(locale, "planSprint")}
        </button>

        <section className="border border-ink/30 p-3 text-xs">
          <h3 className="mb-2 text-sm font-semibold">
            {locale === "en" ? "Safe preview" : "Vista previa segura"}
          </h3>
          <p className="mb-3 leading-relaxed text-ink-soft">
            {locale === "en"
              ? "Open the work locally first. Public sharing always asks for permission."
              : "Abre el trabajo en tu equipo primero. Compartirlo públicamente siempre pide permiso."}
          </p>
          {!preview ? (
            <button
              type="button"
              className="pixel-btn w-full"
              disabled={busy}
              onClick={onStartPreview}
            >
              {locale === "en" ? "Open local preview" : "Abrir vista local"}
            </button>
          ) : (
            <>
              <a
                className="block break-all text-blue-700 underline"
                href={preview.publicUrl || preview.localUrl}
                target="_blank"
                rel="noreferrer"
              >
                {locale === "en" ? "Open preview" : "Abrir vista previa"}
              </a>
              {preview.mode === "shared" ? (
                <div className="mt-3">
                  <p className="mb-2 text-ink-soft">
                    {locale === "en" ? "Public until" : "Pública hasta"}{" "}
                    {preview.shareExpiresAt
                      ? new Date(preview.shareExpiresAt).toLocaleTimeString()
                      : "—"}
                  </p>
                  <button
                    type="button"
                    className="pixel-btn w-full"
                    onClick={onStopShare}
                  >
                    {locale === "en"
                      ? "Close public link"
                      : "Cerrar enlace público"}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="pixel-btn mt-3 w-full"
                  onClick={onSharePreview}
                >
                  {locale === "en"
                    ? "Share for 30 minutes"
                    : "Compartir por 30 minutos"}
                </button>
              )}
            </>
          )}
        </section>

        {project.sprints
          .slice()
          .reverse()
          .map((sprint) => (
            <article key={sprint.id} className="border border-ink/30 p-3">
              <h3 className="text-sm font-semibold leading-relaxed">
                #{sprint.number} {sprint.goal}
              </h3>
              <ul className="mt-3 space-y-2 text-xs">
                {sprint.tasks.map((task) => (
                  <li key={task.id} className="grid grid-cols-[72px_1fr] gap-2">
                    <span className="font-semibold text-ink-soft">
                      {statusLabels[task.status]?.[locale] || task.status}
                    </span>
                    <span>{task.title}</span>
                  </li>
                ))}
              </ul>
              {sprint.reportPath && (
                <p
                  className="mt-3 text-xs text-ink-soft"
                  title={sprint.reportPath}
                >
                  {locale === "en" ? "Report saved" : "Informe guardado"}
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                {sprint.status === "planned" && (
                  <button
                    type="button"
                    className="pixel-btn pixel-btn-primary"
                    disabled={busy}
                    onClick={() => onRun(sprint.id)}
                  >
                    {t(locale, "runSprint")}
                  </button>
                )}
                {(sprint.status === "review" ||
                  sprint.status === "running") && (
                  <>
                    <button
                      type="button"
                      className="pixel-btn pixel-btn-primary"
                      disabled={busy}
                      onClick={() =>
                        onFeedback(
                          sprint.id,
                          "approve",
                          "Todo bien, aprobamos.",
                        )
                      }
                    >
                      {t(locale, "approve")}
                    </button>
                    <button
                      type="button"
                      className="pixel-btn"
                      disabled={busy}
                      onClick={() =>
                        onFeedback(
                          sprint.id,
                          "request_changes",
                          "Necesitamos cambios.",
                        )
                      }
                    >
                      {t(locale, "changes")}
                    </button>
                  </>
                )}
              </div>
            </article>
          ))}
      </div>
    </section>
  );
}
