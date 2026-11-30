// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT
// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { OfficeActivityBar } from "./OfficeActivityBar";
import { OfficeMiniMap } from "./OfficeMiniMap";

describe("office orientation", () => {
  afterEach(cleanup);

  it("shows the current room and lets the user collapse the minimap", () => {
    render(
      <OfficeMiniMap
        locale="es"
        currentAreaId="design"
        playerTile={{ x: 12, y: 18 }}
      />,
    );

    expect(screen.getByText(/Estás en: Diseño y experiencia/)).toBeVisible();
    const toggle = screen.getByRole("button", {
      name: "Ocultar plano de la oficina",
    });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(toggle);
    expect(
      screen.getByRole("button", { name: "Mostrar plano de la oficina" }),
    ).toHaveAttribute("aria-expanded", "false");
  });

  it("derives calm room activity from real project state", () => {
    render(
      <OfficeActivityBar
        locale="es"
        activeAreaIds={["engineering"]}
        currentAreaId="engineering"
        projectStatus="review"
        latestEvent="La verificación terminó."
      />,
    );

    expect(screen.getByText("Trabajando")).toBeVisible();
    expect(screen.getByText("Revisión lista")).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent(
      "La verificación terminó.",
    );
  });
});
