import { describe, expect, it } from "vitest";
import {
  generateTrenchReply,
  TRENCH_QUICK_PROMPTS,
} from "@/lib/trenchAssistant";

describe("trenchAssistant grounded portfolio responses", () => {
  it("answers thesis questions accurately with a direct project inspection action", () => {
    const reply = generateTrenchReply("What is Marian's thesis about?");
    expect(reply.text).toContain("Motorcycle Engine Fault Detection System");
    expect(reply.text).toContain("forward-chaining");
    expect(
      reply.actions?.some(
        (a) =>
          a.type === "project" &&
          a.projectId === "motorcycle-engine-fault-detection"
      )
    ).toBe(true);
  });

  it("summarizes all 6 verified credentials without inventing unverified entries", () => {
    const reply = generateTrenchReply("Show verified certifications");
    expect(reply.bullets).toHaveLength(6);
    expect(reply.bullets?.some((b) => b.includes("Associate Data Analyst"))).toBe(
      true
    );
    expect(reply.bullets?.some((b) => b.includes("PICSPRO"))).toBe(true);
    expect(reply.bullets?.some((b) => b.includes("Project RESIST"))).toBe(true);
  });

  it("returns OJT availability and verified LinkedIn / message actions", () => {
    const reply = generateTrenchReply("Is she open for OJT?");
    expect(reply.text.toLowerCase()).toContain("ojt");
    expect(reply.actions?.some((a) => a.type === "resume")).toBe(true);
    expect(reply.actions?.some((a) => a.type === "message")).toBe(true);
    expect(
      reply.actions?.some(
        (a) => a.type === "link" && a.href.includes("linkedin.com/in/marian-mindoro")
      )
    ).toBe(true);
  });

  it("covers every starter quick prompt and provides a grounded fallback for unknown queries", () => {
    for (const prompt of TRENCH_QUICK_PROMPTS) {
      const res = generateTrenchReply(prompt);
      expect(res.text.length).toBeGreaterThan(20);
    }

    const fallback = generateTrenchReply("What is the capital of Mars?");
    expect(fallback.text).toContain("verified portfolio");
    expect(fallback.followUps?.length).toBeGreaterThan(0);
  });
});
