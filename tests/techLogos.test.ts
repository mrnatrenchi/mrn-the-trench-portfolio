import { describe, expect, it } from "vitest";
import { SKILL_MARQUEE_ROWS } from "@/data/portfolio";
import { TECH_LOGO_KEYS, hasTechLogo } from "@/components/icons/TechLogos";

describe("TechLogos coverage for 04 // MAD HATTER marquee", () => {
  it("maps an explicit vector logo for every single technology across all 3 marquee rows", () => {
    const allTechnologies = SKILL_MARQUEE_ROWS.flatMap((row) =>
      row.items.map((item) => item.name)
    );
    expect(allTechnologies).toHaveLength(23);

    for (const tech of allTechnologies) {
      expect(hasTechLogo(tech), `Missing vector logo for: ${tech}`).toBe(true);
    }

    expect(TECH_LOGO_KEYS.length).toBeGreaterThanOrEqual(23);
  });
});
