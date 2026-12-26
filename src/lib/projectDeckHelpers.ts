import type { CourtRank, ProjectItem, ProjectSuit } from "@/data/portfolio";

export interface CourtRankMeta {
  short: "A" | "J" | "Q" | "K";
  label: string;
}

const FALLBACK_DECK_RANKS = [
  "A",
  "K",
  "Q",
  "J",
  "10",
  "9",
  "8",
  "7",
  "6",
  "5",
] as const;

export function getProjectsForSuit(
  projects: readonly ProjectItem[],
  suit: ProjectSuit
): ProjectItem[] {
  return projects.filter((project) => project.suit === suit);
}

export function wrapCarouselIndex(
  currentIndex: number,
  delta: number,
  length: number
): number {
  if (length <= 0) return 0;
  return ((currentIndex + delta) % length + length) % length;
}

/**
 * Resolves touch/pointer horizontal drag into a slide step:
 *   +1 = next slide (swiped left), -1 = previous slide (swiped right), 0 = stay.
 */
export function resolveSwipeDirection(
  offsetX: number,
  velocityX: number
): -1 | 0 | 1 {
  const swipePower = Math.abs(offsetX) + Math.abs(velocityX) * 0.12;
  if (swipePower < 60) return 0;
  return offsetX < 0 ? 1 : -1;
}

/**
 * Strictly validates that a project carries a genuine deployed HTTP/HTTPS URL
 * before displaying any Live View control (never displays fake previews).
 */
export function hasLiveDeployment(project: {
  liveUrl: string | null;
}): boolean {
  if (!project.liveUrl) return false;
  const trimmed = project.liveUrl.trim();
  return /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(trimmed);
}

export function getCourtRankMeta(
  rank: CourtRank | undefined
): CourtRankMeta | null {
  if (!rank) return null;
  switch (rank) {
    case "ACE":
      return { short: "A", label: "Ace · Featured" };
    case "JACK":
      return { short: "J", label: "Jack · Experimental" };
    case "QUEEN":
      return { short: "Q", label: "Queen · Core System" };
    case "KING":
      return { short: "K", label: "King · Flagship" };
  }
}

/**
 * Assigns a unique classic playing-card rank ("K", "A", "Q", "J", "10", …) to every
 * project in a suit deck, honoring explicit `courtRank` first and falling back cleanly
 * to the next unused rank so no two cards in a fanned spread share a duplicate corner index.
 */
export function getDeckCardRanks(projects: readonly ProjectItem[]): string[] {
  const used = new Set<string>();
  return projects.map((project, idx) => {
    const preferred = getCourtRankMeta(project.courtRank)?.short;
    if (preferred && !used.has(preferred)) {
      used.add(preferred);
      return preferred;
    }
    const nextFallback =
      FALLBACK_DECK_RANKS.find((candidate) => !used.has(candidate)) ??
      String(idx + 1);
    used.add(nextFallback);
    return nextFallback;
  });
}

export function buildDeckPath(suit: ProjectSuit, rank: string | null): string {
  const suffix = rank ? rank.toLowerCase() : "reserve";
  return `~/deck/${suit}/${suffix}`;
}

export function buildDeckInspectCommand(
  suit: ProjectSuit,
  rank: string | null
): string {
  const token = rank ? rank.toLowerCase() : "reserve";
  return `inspect ${token}_of_${suit}`;
}

/**
 * Picks a deterministic random index different from `currentIndex` when length > 1.
 */
export function pickShuffledIndex(
  currentIndex: number,
  length: number,
  randomValue = Math.random()
): number {
  if (length <= 1) return 0;
  const clamped = Math.max(0, Math.min(0.999999, randomValue));
  const step = 1 + Math.floor(clamped * (length - 1));
  return (currentIndex + step) % length;
}

/**
 * Computes the shortest signed circular offset from `activeIndex` to `index`
 * inside a cyclic deck of `total` cards (e.g., for total=7, active=0: 6 -> -1, 5 -> -2, 1 -> +1).
 */
export function getCircularOffset(
  index: number,
  activeIndex: number,
  total: number
): number {
  if (total <= 1) return 0;
  let diff = ((index - activeIndex) % total + total) % total;
  if (diff > total / 2) {
    diff -= total;
  }
  return diff;
}

/**
 * Computes a stable project-id -> rank lookup by running `getDeckCardRanks`
 * independently per suit so every card keeps its exact rank in both single-suit
 * and All-Projects views.
 */
export function getProjectDeckRankMap(
  projects: readonly ProjectItem[]
): Record<string, string> {
  const rankMap: Record<string, string> = {};
  const suits: readonly ProjectSuit[] = ["spades", "hearts", "diamonds", "clubs"];
  for (const suit of suits) {
    const suitProjects = getProjectsForSuit(projects, suit);
    const suitRanks = getDeckCardRanks(suitProjects);
    suitProjects.forEach((project, idx) => {
      rankMap[project.id] = suitRanks[idx];
    });
  }
  return rankMap;
}

const SHORT_PREVIEW_SLUGS: Record<string, string> = {
  "motorcycle-engine-fault-detection": "engine_fault_thesis",
  "ai-study-rubric-exam-generator": "ai_rubric_exam",
  "voice-ai-startup-pitch-coach": "voice_pitch_coach",
};

/**
 * Formats the preview window chrome header path (`preview / <snake_slug>`).
 */
export function buildPreviewHeaderPath(
  projectId: string | null,
  fallbackSuit: ProjectSuit = "spades"
): string {
  if (!projectId) {
    return `preview / ${fallbackSuit}_reserve`;
  }
  const slug =
    SHORT_PREVIEW_SLUGS[projectId] ??
    projectId.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
  return `preview / ${slug}`;
}

/**
 * Generates deterministic, hydration-safe equalizer bar heights (22..100%)
 * for the right-hand SIGNAL visualizer strip per project id.
 */
export function getProjectSignalBars(seed: string, count = 15): number[] {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const bars: number[] = [];
  for (let i = 0; i < count; i++) {
    hash ^= i * 37 + 13;
    hash = Math.imul(hash, 16777619);
    const normalized = ((hash >>> 0) % 1000) / 1000;
    const wave = 0.5 + 0.5 * Math.sin(i * 1.15 + (hash % 7));
    const height = Math.round(24 + (normalized * 0.62 + wave * 0.38) * 74);
    bars.push(Math.max(22, Math.min(100, height)));
  }
  return bars;
}
