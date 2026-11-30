// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT

import type { Locale } from "../lib/i18n";
import { DEPARTMENT_AREAS, ROOM_VISUALS } from "../pixel/office";

function activityLabel(
  locale: Locale,
  areaId: string,
  active: boolean,
  projectStatus: string,
) {
  if (active) return locale === "en" ? "Working" : "Trabajando";
  if (projectStatus === "review" && areaId === "qa") {
    return locale === "en" ? "Review ready" : "Revisión lista";
  }
  if (projectStatus === "blocked" && areaId === "operations") {
    return locale === "en" ? "Needs attention" : "Necesita atención";
  }
  return locale === "en" ? "Available" : "Disponible";
}

export function OfficeActivityBar({
  locale,
  activeAreaIds,
  currentAreaId,
  projectStatus,
  latestEvent,
}: {
  locale: Locale;
  activeAreaIds: string[];
  currentAreaId: string;
  projectStatus: string;
  latestEvent?: string;
}) {
  const activeAreas = new Set(activeAreaIds);

  return (
    <section
      className="office-activity"
      aria-label={
        locale === "en" ? "Office activity" : "Actividad de la oficina"
      }
    >
      <div className="activity-heading">
        <strong>
          {locale === "en" ? "Office activity" : "Actividad de la oficina"}
        </strong>
        <span>
          {locale === "en"
            ? "Live, without interruptions"
            : "En vivo, sin interrupciones"}
        </span>
      </div>
      <ul className="activity-rooms">
        {DEPARTMENT_AREAS.map((area) => {
          const active = activeAreas.has(area.id);
          return (
            <li
              key={area.id}
              className={
                area.id === currentAreaId
                  ? "activity-room current"
                  : "activity-room"
              }
            >
              <span
                className="activity-room-dot"
                style={{ backgroundColor: ROOM_VISUALS[area.id].accent }}
                aria-hidden="true"
              />
              <span className="activity-room-copy">
                <strong>{locale === "en" ? area.labelEn : area.label}</strong>
                <span>
                  {activityLabel(locale, area.id, active, projectStatus)}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
      {latestEvent && (
        <div className="activity-latest" role="status" aria-live="polite">
          <strong>
            {locale === "en" ? "Latest update:" : "Última actualización:"}
          </strong>{" "}
          {latestEvent}
        </div>
      )}
    </section>
  );
}
