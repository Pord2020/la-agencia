// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT

import { expect, test } from "@playwright/test";

test("the local-first office has a usable boot screen", async ({ page }) => {
  await page.goto("/#session=e2e-local-session-token-123456789012345");
  await expect(page.locator("button").first()).toBeVisible();
  await expect(page.locator("body")).toContainText(/Agencia/i);
  await expect(page.getByText(/1\. Camina|1\. Walk/i)).toBeVisible();
  await expect(
    page.getByText(/2\. Entra a una sala|2\. Enter a room/i),
  ).toBeVisible();
  await expect(
    page.getByText(/3\. Habla con alguien|3\. Talk to someone/i),
  ).toBeVisible();
  await expect
    .poll(async () =>
      page.request.get("/api/status").then((response) => response.status()),
    )
    .toBe(200);
});

test("a non-technical user can open the safe resource library", async ({
  page,
}) => {
  await page.goto("/#session=e2e-local-session-token-123456789012345");
  await page
    .getByRole("button", { name: /Entrar a la oficina|Enter the office/i })
    .click();
  await page.getByRole("button", { name: /Biblioteca|Library/i }).click();
  await expect(
    page.getByText(/BIBLIOTECA DE RECURSOS|RESOURCE LIBRARY/i),
  ).toBeVisible();
  await expect(
    page.getByText(
      /Nada se instala automáticamente|Nothing is installed automatically/i,
    ),
  ).toBeVisible();
});

test("the complete non-technical navigation switches between Spanish and English", async ({
  page,
}) => {
  await page.goto("/#session=e2e-local-session-token-123456789012345");
  await page
    .getByRole("button", { name: /Entrar a la oficina|Enter the office/i })
    .click();
  await expect(
    page.getByRole("button", { name: /Conexiones|Connections/i }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Cambiar a inglés" }).click();
  await expect(page.getByRole("button", { name: "Connections" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Team" })).toBeVisible();
  await expect(page.getByText(/Click to walk/i)).toBeVisible();
  await page.getByRole("button", { name: "Switch to Spanish" }).click();
  await expect(page.getByRole("button", { name: "Conexiones" })).toBeVisible();
  await expect(page.getByText(/Haz clic para caminar/i)).toBeVisible();
});

test("the expanded office has real rooms and named workers", async ({
  page,
}) => {
  await page.goto("/#session=e2e-local-session-token-123456789012345");
  await page
    .getByRole("button", { name: /Entrar a la oficina|Enter the office/i })
    .click();

  await expect(
    page.getByRole("application", {
      name: /Mapa interactivo|Interactive office map/i,
    }),
  ).toBeVisible();
  await expect(page.getByTestId("office-minimap")).toBeVisible();
  await expect(page.getByTestId("current-area")).toContainText(
    /Acompañamiento|Project guidance/i,
  );
  await page
    .getByRole("button", {
      name: /Operaciones y cuentas|Operations and accounts/i,
    })
    .click();
  await expect(page.getByTestId("current-area")).toContainText(
    /Operaciones y cuentas|Operations and accounts/i,
    { timeout: 15_000 },
  );
  await expect(
    page.getByText(
      /Entraste a Operaciones y cuentas|You entered Operations and accounts/i,
    ),
  ).toBeVisible();

  await page.getByRole("button", { name: /Equipo|Team/i }).click();
  const directory = page.getByRole("dialog", {
    name: /Personas y especialistas|People and specialists/i,
  });
  await expect(directory).toBeVisible();
  await expect(directory.getByText("Pau", { exact: true })).toBeVisible();
  await expect(directory.getByText(/Project Manager \(PM\)/i)).toBeVisible();
  await expect(directory.getByText("Leo", { exact: true })).toBeVisible();
  await expect(
    directory.getByText(/Asistente del usuario|User assistant/i),
  ).toBeVisible();
  await expect(directory.getByText("Nico", { exact: true })).toBeVisible();
  await expect(
    directory.getByText(/Constructor de producto|Product builder/i),
  ).toBeVisible();
  await expect(
    directory.getByText(
      /Construye pantallas y funciones|Builds screens and features/i,
    ),
  ).toBeVisible();
});

test("the office remains usable on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#session=e2e-local-session-token-123456789012345");
  await expect(page.getByText(/1\. Camina|1\. Walk/i)).toBeVisible();
  await page
    .getByRole("button", { name: /Entrar a la oficina|Enter the office/i })
    .click();

  await expect(page.getByTestId("office-minimap")).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Equipo|Team/i }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Equipo|Team/i }).click();
  const directory = page.getByRole("dialog");
  await expect(directory).toBeVisible();
  await expect(directory.getByText("Pau", { exact: true })).toBeVisible();
  await directory
    .getByRole("button", { name: /168 especialistas|168 specialists/i })
    .click();
  await expect(
    directory.getByPlaceholder(/Ejemplo: privacidad|Example: privacy/i),
  ).toBeVisible();
  await expect(
    directory.getByRole("button", {
      name: /Agregar al proyecto|Add to project/i,
    }),
  ).toBeVisible();
});
