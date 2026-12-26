import { describe, expect, it } from "vitest";
import {
  PROJECT_SUIT_DECKS,
  PROJECTS,
  type ProjectSuit,
} from "@/data/portfolio";
import {
  buildDeckInspectCommand,
  buildDeckPath,
  buildPreviewHeaderPath,
  getCircularOffset,
  getCourtRankMeta,
  getDeckCardRanks,
  getProjectDeckRankMap,
  getProjectSignalBars,
  getProjectsForSuit,
  hasLiveDeployment,
  pickShuffledIndex,
  resolveSwipeDirection,
  wrapCarouselIndex,
} from "@/lib/projectDeckHelpers";

describe("projectDeckHelpers Wonderland Card Deck navigation and Live View gating", () => {
  it("defines all four Alice-in-Wonderland playing-card suits in primary deck order", () => {
    expect(PROJECT_SUIT_DECKS.map((d) => d.suit)).toEqual([
      "spades",
      "hearts",
      "diamonds",
      "clubs",
    ]);
    expect(PROJECT_SUIT_DECKS.map((d) => d.symbol)).toEqual([
      "♠",
      "♥",
      "♦",
      "♣",
    ]);
    expect(PROJECT_SUIT_DECKS.map((d) => d.title)).toEqual([
      "Group Projects",
      "Personal Projects",
      "Vocational Projects",
      "Ideas & Experiments",
    ]);
    expect(
      PROJECT_SUIT_DECKS.find((d) => d.suit === "hearts")?.accentTone
    ).toBe("red");
    expect(
      PROJECT_SUIT_DECKS.find((d) => d.suit === "diamonds")?.accentTone
    ).toBe("yellow");
  });

  it("filters projects cleanly by suit without inventing fake entries", () => {
    const suits: ProjectSuit[] = ["spades", "hearts", "diamonds", "clubs"];
    const totalAcrossSuits = suits.reduce(
      (sum, suit) => sum + getProjectsForSuit(PROJECTS, suit).length,
      0
    );
    expect(totalAcrossSuits).toBe(PROJECTS.length);

    const groupProjects = getProjectsForSuit(PROJECTS, "spades");
    expect(groupProjects.some((p) => p.title === "SmokeFree")).toBe(true);
    expect(groupProjects.some((p) => p.title === "Smart Parking OCR")).toBe(true);
    expect(groupProjects.some((p) => p.title === "AgriGuard")).toBe(true);
    expect(
      groupProjects.some(
        (p) => p.title === "Motorcycle Engine Fault Detection System"
      )
    ).toBe(true);

    const ideas = getProjectsForSuit(PROJECTS, "clubs");
    expect(ideas.length).toBeGreaterThanOrEqual(2);
  });

  it("wraps carousel slide indices safely in both directions", () => {
    expect(wrapCarouselIndex(0, 1, 5)).toBe(1);
    expect(wrapCarouselIndex(4, 1, 5)).toBe(0);
    expect(wrapCarouselIndex(0, -1, 5)).toBe(4);
    expect(wrapCarouselIndex(2, -1, 5)).toBe(1);
    expect(wrapCarouselIndex(0, 1, 0)).toBe(0);
  });

  it("interprets horizontal touch swipe drag offsets and velocity cleanly", () => {
    expect(resolveSwipeDirection(-80, -200)).toBe(1);
    expect(resolveSwipeDirection(80, 200)).toBe(-1);
    expect(resolveSwipeDirection(-15, -50)).toBe(0);
    expect(resolveSwipeDirection(10, 40)).toBe(0);
  });

  it("gates Live View strictly to genuine https/http deployment URLs and never fakes previews", () => {
    expect(hasLiveDeployment({ liveUrl: null })).toBe(false);
    expect(hasLiveDeployment({ liveUrl: "" })).toBe(false);
    expect(hasLiveDeployment({ liveUrl: "#" })).toBe(false);
    expect(hasLiveDeployment({ liveUrl: "https://example.vercel.app" })).toBe(
      true
    );

    // Confirm no project currently carries a fabricated live deployment URL
    for (const project of PROJECTS) {
      if (project.liveUrl !== null) {
        expect(project.liveUrl).toMatch(/^https?:\/\//);
      }
    }
  });

  it("maps special court-card badges (ACE, JACK, QUEEN, KING) to concise labels", () => {
    expect(getCourtRankMeta("KING")).toEqual({
      short: "K",
      label: "King · Flagship",
    });
    expect(getCourtRankMeta("ACE")).toEqual({
      short: "A",
      label: "Ace · Featured",
    });
    expect(getCourtRankMeta("QUEEN")).toEqual({
      short: "Q",
      label: "Queen · Core System",
    });
    expect(getCourtRankMeta("JACK")).toEqual({
      short: "J",
      label: "Jack · Experimental",
    });
    expect(getCourtRankMeta(undefined)).toBeNull();
  });

  it("assigns unique classic playing-card ranks per deck and formats terminal deck paths cleanly", () => {
    const spadesProjects = getProjectsForSuit(PROJECTS, "spades");
    const ranks = getDeckCardRanks(spadesProjects);

    expect(ranks).toHaveLength(spadesProjects.length);
    expect(new Set(ranks).size).toBe(spadesProjects.length);
    expect(ranks[0]).toBe("K");
    expect(ranks[1]).toBe("A");
    expect(ranks[2]).toBe("Q");

    expect(buildDeckPath("spades", "K")).toBe("~/deck/spades/k");
    expect(buildDeckPath("hearts", null)).toBe("~/deck/hearts/reserve");
    expect(buildDeckInspectCommand("spades", "K")).toBe("inspect k_of_spades");
    expect(buildDeckInspectCommand("clubs", "10")).toBe("inspect 10_of_clubs");
  });

  it("shuffles to a different card index whenever the deck has more than one card", () => {
    expect(pickShuffledIndex(0, 1, 0.5)).toBe(0);
    expect(pickShuffledIndex(2, 5, 0.0)).not.toBe(2);
    expect(pickShuffledIndex(2, 5, 0.4)).not.toBe(2);
    expect(pickShuffledIndex(2, 5, 0.99)).not.toBe(2);

    for (let cur = 0; cur < 5; cur++) {
      const next = pickShuffledIndex(cur, 5, 0.37);
      expect(next).toBeGreaterThanOrEqual(0);
      expect(next).toBeLessThan(5);
      expect(next).not.toBe(cur);
    }
  });

  it("computes shortest signed circular offsets for the All Projects curved carousel", () => {
    // 7-card deck with index 0 active: 6 -> -1, 5 -> -2, 0 -> 0, 1 -> +1, 2 -> +2
    expect(getCircularOffset(0, 0, 7)).toBe(0);
    expect(getCircularOffset(1, 0, 7)).toBe(1);
    expect(getCircularOffset(6, 0, 7)).toBe(-1);
    expect(getCircularOffset(5, 0, 7)).toBe(-2);
    expect(getCircularOffset(0, 6, 7)).toBe(1);
    expect(getCircularOffset(0, 0, 0)).toBe(0);
  });

  it("assigns consistent per-suit card ranks across the full All Projects deck", () => {
    const rankMap = getProjectDeckRankMap(PROJECTS);
    expect(Object.keys(rankMap)).toHaveLength(PROJECTS.length);
    expect(rankMap["motorcycle-engine-fault-detection"]).toBe("K");
    expect(rankMap["smart-parking-ocr"]).toBe("A");
    expect(rankMap["smokefree"]).toBe("Q");
    expect(rankMap["ai-study-rubric-exam-generator"]).toBe("J");
    expect(rankMap["voice-ai-startup-pitch-coach"]).not.toBe("J");
  });

  it("formats preview header slugs and produces deterministic bounded signal bar heights", () => {
    expect(buildPreviewHeaderPath("smart-parking-ocr")).toBe(
      "preview / smart_parking_ocr"
    );
    expect(buildPreviewHeaderPath("motorcycle-engine-fault-detection")).toBe(
      "preview / engine_fault_thesis"
    );
    expect(buildPreviewHeaderPath(null, "hearts")).toBe(
      "preview / hearts_reserve"
    );

    const barsA = getProjectSignalBars("smart-parking-ocr", 15);
    const barsB = getProjectSignalBars("smart-parking-ocr", 15);
    const barsOther = getProjectSignalBars("smokefree", 15);

    expect(barsA).toHaveLength(15);
    expect(barsA).toEqual(barsB);
    expect(barsA).not.toEqual(barsOther);
    for (const value of barsA) {
      expect(value).toBeGreaterThanOrEqual(22);
      expect(value).toBeLessThanOrEqual(100);
    }
  });
});
