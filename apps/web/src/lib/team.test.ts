// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT

import { describe, expect, it } from "vitest";
import catalog from "../../../../agents/catalog.json";
import { describeCatalogAgent } from "./agentCopy";
import { TEAM_BY_ID, TEAM_MEMBERS } from "./team";

describe("plain-language team profiles", () => {
  it("gives every visible worker a unique name and bilingual explanation", () => {
    expect(TEAM_MEMBERS.length).toBeGreaterThanOrEqual(13);
    expect(new Set(TEAM_MEMBERS.map((member) => member.name)).size).toBe(
      TEAM_MEMBERS.length,
    );
    for (const member of TEAM_MEMBERS) {
      expect(member.name.length).toBeGreaterThan(1);
      expect(member.role.length).toBeGreaterThan(5);
      expect(member.roleEn.length).toBeGreaterThan(5);
      expect(member.description.length).toBeGreaterThan(35);
      expect(member.descriptionEn.length).toBeGreaterThan(35);
      expect(member.askExample.length).toBeGreaterThan(20);
      expect(member.askExampleEn.length).toBeGreaterThan(20);
    }
  });

  it("explains why every catalog specialist can be hired", () => {
    expect(catalog.agents).toHaveLength(catalog.count);
    for (const agent of catalog.agents) {
      for (const locale of ["es", "en"] as const) {
        const summary = describeCatalogAgent(agent, locale);
        expect(summary.department.length).toBeGreaterThan(2);
        expect(summary.description).toContain(agent.name);
        expect(summary.description.length).toBeGreaterThan(35);
        expect(summary.useWhen.length).toBeGreaterThan(25);
      }
    }
  });

  it("keeps Pau and Leo in the guidance room with their user-facing roles", () => {
    expect(TEAM_BY_ID.pau).toMatchObject({
      role: "Project Manager (PM)",
      department: "guidance",
      talksToUser: true,
    });
    expect(TEAM_BY_ID.leo).toMatchObject({
      role: "Asistente del usuario",
      department: "guidance",
      talksToUser: true,
    });
  });
});
