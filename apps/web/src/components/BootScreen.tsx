// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT

import type { Locale } from "../lib/i18n";
import { DoorOpen, MessageSquareText, MousePointer2 } from "lucide-react";
import { DEPARTMENT_AREAS, ROOM_VISUALS } from "../pixel/office";

export function BootScreen({
  locale,
  onEnter,
}: {
  locale: Locale;
  onEnter: () => void;
}) {
  const departmentRooms = DEPARTMENT_AREAS.filter(
    (area) => area.id !== "guidance",
  );
  const guidanceRoom = DEPARTMENT_AREAS.find((area) => area.id === "guidance");

  return (
    <main className="boot-screen">
      <section className="boot-shell">
        <div className="boot-copy">
          <div className="boot-kicker">
            {locale === "en" ? "Your digital office" : "Tu oficina digital"}
          </div>
          <h1 className="font-pixel text-3xl leading-relaxed text-cream sm:text-5xl">
            LA AGENCIA
          </h1>
          <p className="boot-lead">
            {locale === "en"
              ? "Visit a digital team, understand what each person does and coordinate your project from one place."
              : "Visita un equipo digital, entiende qué hace cada persona y coordina tu proyecto desde un solo lugar."}
          </p>
          <button
            type="button"
            className="pixel-btn pixel-btn-primary boot-enter"
            onClick={onEnter}
          >
            {locale === "en" ? "Enter the office" : "Entrar a la oficina"}
          </button>
          <p className="boot-local-note">
            {locale === "en"
              ? "Runs locally on your computer. Nothing is published automatically."
              : "Funciona localmente en tu computador. Nada se publica automáticamente."}
          </p>
          <p className="boot-guides-note">
            <strong>Pau + Leo</strong>{" "}
            {locale === "en"
              ? "welcome you by the entrance: project coordination and step-by-step help."
              : "te reciben junto a la entrada: coordinación del proyecto y ayuda paso a paso."}
          </p>
        </div>

        <div className="boot-preview" aria-hidden="true">
          <div className="boot-preview-title">
            {locale === "en"
              ? "A team organized by rooms"
              : "Un equipo organizado por salas"}
          </div>
          <div className="boot-office-map">
            {departmentRooms.map((area, index) => (
              <div
                key={area.id}
                className={`boot-preview-room boot-preview-room-${area.id}`}
                style={{
                  backgroundColor: ROOM_VISUALS[area.id].accentSoft,
                  borderColor: ROOM_VISUALS[area.id].accent,
                }}
              >
                <span
                  className="boot-room-symbol"
                  style={{ color: ROOM_VISUALS[area.id].accent }}
                >
                  {ROOM_VISUALS[area.id].symbol}
                </span>
                <span>{locale === "en" ? area.labelEn : area.label}</span>
                {index % 2 === 0 && <span className="boot-person" />}
              </div>
            ))}
            <div className="boot-preview-hall">
              <span className="boot-you-dot" />
              <span>{locale === "en" ? "You" : "Tú"}</span>
            </div>
            {guidanceRoom && (
              <div
                className="boot-preview-guidance"
                style={{
                  backgroundColor: ROOM_VISUALS.guidance.accentSoft,
                  borderColor: ROOM_VISUALS.guidance.accent,
                }}
              >
                <span style={{ color: ROOM_VISUALS.guidance.accent }}>★</span>
                <strong>Pau + Leo</strong>
              </div>
            )}
          </div>
        </div>

        <ol className="boot-steps">
          <li>
            <MousePointer2 aria-hidden="true" />
            <span>
              <strong>{locale === "en" ? "1. Walk" : "1. Camina"}</strong>
              {locale === "en"
                ? "Click the map or use the arrow keys."
                : "Haz clic en el mapa o usa las flechas."}
            </span>
          </li>
          <li>
            <DoorOpen aria-hidden="true" />
            <span>
              <strong>
                {locale === "en" ? "2. Enter a room" : "2. Entra a una sala"}
              </strong>
              {locale === "en"
                ? "Each department has a clear purpose."
                : "Cada departamento tiene un propósito claro."}
            </span>
          </li>
          <li>
            <MessageSquareText aria-hidden="true" />
            <span>
              <strong>
                {locale === "en"
                  ? "3. Talk to someone"
                  : "3. Habla con alguien"}
              </strong>
              {locale === "en"
                ? "Press F or E when you are nearby."
                : "Presiona F o E cuando estés cerca."}
            </span>
          </li>
        </ol>
      </section>
    </main>
  );
}
