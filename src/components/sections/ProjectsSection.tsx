"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  FileText,
  Globe,
  Layers,
  Play,
  Shuffle,
} from "lucide-react";
import { GitHubIcon } from "@/components/icons/BrandIcons";
import { AgriGuardPreviewStage } from "@/components/projects/AgriGuardPreviewStage";
import { ProjectScreenshotGallery } from "@/components/projects/ProjectScreenshotGallery";
import {
  ProjectCoverBlueprint,
  SuitGlyph,
} from "@/components/icons/WonderlandSuitIcons";
import {
  PROJECT_SUIT_DECKS,
  PROJECTS,
  PROJECTS_HEADER,
  type ProjectItem,
  type ProjectSuit,
  type SuitAccentTone,
} from "@/data/portfolio";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import {
  buildPreviewHeaderPath,
  getCircularOffset,
  getDeckCardRanks,
  getProjectDeckRankMap,
  getProjectsForSuit,
  pickShuffledIndex,
  resolveSwipeDirection,
  wrapCarouselIndex,
} from "@/lib/projectDeckHelpers";
import { getProjectLiveMode } from "@/lib/previewHelpers";

export interface ProjectsSectionProps {
  onSelectProject: (project: ProjectItem) => void;
  onOpenLivePreview: (project: ProjectItem) => void;
}

interface FlyingDealCard {
  project: ProjectItem;
  rank: string;
  startX: number;
  startY: number;
  landX: number;
  landY: number;
  landRotate: number;
  landScale: number;
  landOpacity: number;
  zIndex: number;
  delay: number;
}

const SPRING_EASE = [0.22, 1, 0.36, 1] as const;

const SUIT_THEME: Record<
  SuitAccentTone,
  {
    tuckFrontClass: string;
    tuckSpineClass: string;
    tuckShadowActive: string;
    tuckShadowRest: string;
    tuckFrame: string;
    tuckPip: string;
    tuckGlow: string;
    glyphClass: string;
    cardInkClass: string;
    statusTextClass: string;
    dotClass: string;
    sourceHighlightClass: string;
  }
> = {
  cyan: {
    tuckFrontClass:
      "bg-gradient-to-br from-[#315CA8] via-[#274D91] to-[#1F3E78] dark:from-[#214E82] dark:via-[#1B426F] dark:to-[#143256]",
    tuckSpineClass:
      "bg-gradient-to-b from-[#1B3568] to-[#142850] dark:from-[#102B4B] dark:to-[#0B1F37]",
    tuckShadowActive:
      "shadow-[0_16px_30px_-10px_rgba(39,77,145,0.42),inset_0_1px_0_rgba(255,255,255,0.2)] dark:shadow-[0_18px_36px_-8px_rgba(0,0,0,0.68),inset_0_1px_0_rgba(255,255,255,0.28)]",
    tuckShadowRest:
      "shadow-[0_11px_22px_-10px_rgba(39,77,145,0.26),inset_0_1px_0_rgba(255,255,255,0.14)] dark:shadow-[0_12px_26px_-10px_rgba(0,0,0,0.56),inset_0_1px_0_rgba(255,255,255,0.18)]",
    tuckFrame: "rgba(250, 245, 234, 0.72)",
    tuckPip: "#FAF7F0",
    tuckGlow:
      "radial-gradient(65% 65% at 50% 55%, rgba(56, 189, 248, 0.38), transparent 72%)",
    glyphClass: "text-[#274D91] dark:text-[var(--accent-cyan)]",
    cardInkClass: "text-[#1E3A8A] dark:text-[#0F172A]",
    statusTextClass: "text-[#274D91] dark:text-[var(--accent-cyan)]",
    dotClass: "bg-[#274D91] dark:bg-[var(--accent-cyan)]",
    sourceHighlightClass: "text-[#274D91] dark:text-[var(--accent-cyan)]",
  },
  red: {
    tuckFrontClass:
      "bg-gradient-to-br from-[#BD3955] via-[#A62D48] to-[#8C233B] dark:from-[#9C263D] dark:via-[#861F33] dark:to-[#6B1626]",
    tuckSpineClass:
      "bg-gradient-to-b from-[#781C32] to-[#5E1426] dark:from-[#5A1220] dark:to-[#410C16]",
    tuckShadowActive:
      "shadow-[0_16px_30px_-10px_rgba(166,45,72,0.4),inset_0_1px_0_rgba(255,255,255,0.2)] dark:shadow-[0_18px_36px_-8px_rgba(0,0,0,0.68),inset_0_1px_0_rgba(255,255,255,0.28)]",
    tuckShadowRest:
      "shadow-[0_11px_22px_-10px_rgba(166,45,72,0.25),inset_0_1px_0_rgba(255,255,255,0.14)] dark:shadow-[0_12px_26px_-10px_rgba(0,0,0,0.56),inset_0_1px_0_rgba(255,255,255,0.18)]",
    tuckFrame: "rgba(250, 243, 234, 0.72)",
    tuckPip: "#FAF7F0",
    tuckGlow:
      "radial-gradient(65% 65% at 50% 55%, rgba(225, 29, 72, 0.36), transparent 72%)",
    glyphClass: "text-[#A62D48] dark:text-[#F43F5E]",
    cardInkClass: "text-[#A62D48] dark:text-[#E11D48]",
    statusTextClass: "text-[#A62D48] dark:text-[#FB7185]",
    dotClass: "bg-[#A62D48] dark:bg-[#F43F5E]",
    sourceHighlightClass: "text-[#A62D48] dark:text-[#FB7185]",
  },
  yellow: {
    tuckFrontClass:
      "bg-gradient-to-br from-[#CC8D2C] via-[#B67A21] to-[#9B6619] dark:from-[#946319] dark:via-[#7E5213] dark:to-[#623E0C]",
    tuckSpineClass:
      "bg-gradient-to-b from-[#825413] to-[#68420D] dark:from-[#4F3109] dark:to-[#382205]",
    tuckShadowActive:
      "shadow-[0_16px_30px_-10px_rgba(182,122,33,0.4),inset_0_1px_0_rgba(255,255,255,0.22)] dark:shadow-[0_18px_36px_-8px_rgba(0,0,0,0.68),inset_0_1px_0_rgba(255,255,255,0.28)]",
    tuckShadowRest:
      "shadow-[0_11px_22px_-10px_rgba(182,122,33,0.25),inset_0_1px_0_rgba(255,255,255,0.16)] dark:shadow-[0_12px_26px_-10px_rgba(0,0,0,0.56),inset_0_1px_0_rgba(255,255,255,0.18)]",
    tuckFrame: "rgba(252, 245, 224, 0.76)",
    tuckPip: "#FCF9F0",
    tuckGlow:
      "radial-gradient(65% 65% at 50% 55%, rgba(217, 165, 64, 0.36), transparent 72%)",
    glyphClass: "text-[#B67A21] dark:text-[#FACC15]",
    cardInkClass: "text-[#9B6619] dark:text-[#CA8A04]",
    statusTextClass: "text-[#9B6619] dark:text-[#FACC15]",
    dotClass: "bg-[#B67A21] dark:bg-[#FACC15]",
    sourceHighlightClass: "text-[#9B6619] dark:text-[#FACC15]",
  },
  violet: {
    tuckFrontClass:
      "bg-gradient-to-br from-[#7855B8] via-[#6645A3] to-[#54378A] dark:from-[#5A4399] dark:via-[#4B3683] dark:to-[#3A2869]",
    tuckSpineClass:
      "bg-gradient-to-b from-[#462C75] to-[#36215C] dark:from-[#2D1F54] dark:to-[#1F153C]",
    tuckShadowActive:
      "shadow-[0_16px_30px_-10px_rgba(102,69,163,0.4),inset_0_1px_0_rgba(255,255,255,0.2)] dark:shadow-[0_18px_36px_-8px_rgba(0,0,0,0.68),inset_0_1px_0_rgba(255,255,255,0.28)]",
    tuckShadowRest:
      "shadow-[0_11px_22px_-10px_rgba(102,69,163,0.25),inset_0_1px_0_rgba(255,255,255,0.14)] dark:shadow-[0_12px_26px_-10px_rgba(0,0,0,0.56),inset_0_1px_0_rgba(255,255,255,0.18)]",
    tuckFrame: "rgba(246, 241, 252, 0.72)",
    tuckPip: "#FAF7F0",
    tuckGlow:
      "radial-gradient(65% 65% at 50% 55%, rgba(139, 92, 246, 0.38), transparent 72%)",
    glyphClass: "text-[#6645A3] dark:text-[var(--accent-violet)]",
    cardInkClass: "text-[#5A3B94] dark:text-[#6D28D9]",
    statusTextClass: "text-[#6645A3] dark:text-[var(--accent-violet)]",
    dotClass: "bg-[#6645A3] dark:bg-[var(--accent-violet)]",
    sourceHighlightClass: "text-[#6645A3] dark:text-[var(--accent-violet)]",
  },
};

const SUIT_AMBIENT_WASH: Record<SuitAccentTone, string> = {
  cyan: "radial-gradient(50% 42% at 50% 34%, rgba(99, 124, 248, 0.16), transparent 72%), radial-gradient(42% 44% at 18% 66%, rgba(56, 189, 248, 0.13), transparent 74%), radial-gradient(44% 44% at 84% 62%, rgba(139, 92, 246, 0.13), transparent 74%)",
  red: "radial-gradient(50% 42% at 50% 34%, rgba(159, 64, 108, 0.16), transparent 72%), radial-gradient(42% 44% at 18% 66%, rgba(244, 63, 94, 0.12), transparent 74%), radial-gradient(44% 44% at 84% 62%, rgba(99, 102, 241, 0.13), transparent 74%)",
  yellow:
    "radial-gradient(50% 42% at 50% 34%, rgba(180, 130, 56, 0.15), transparent 72%), radial-gradient(42% 44% at 18% 66%, rgba(250, 204, 21, 0.1), transparent 74%), radial-gradient(44% 44% at 84% 62%, rgba(99, 124, 248, 0.13), transparent 74%)",
  violet:
    "radial-gradient(50% 42% at 50% 34%, rgba(139, 92, 246, 0.17), transparent 72%), radial-gradient(42% 44% at 18% 66%, rgba(167, 139, 250, 0.13), transparent 74%), radial-gradient(44% 44% at 84% 62%, rgba(56, 189, 248, 0.12), transparent 74%)",
};

const DECK_BY_SUIT = Object.fromEntries(
  PROJECT_SUIT_DECKS.map((deck) => [deck.suit, deck])
) as Record<ProjectSuit, (typeof PROJECT_SUIT_DECKS)[number]>;

function shortCardTitle(title: string): string {
  if (title.length <= 22) return title;
  if (title.toLowerCase().includes("motorcycle")) return "ENGINE FAULT THESIS";
  if (title.toLowerCase().includes("steam-sense")) return "STEAM-SENSE NLP";
  if (title.toLowerCase().includes("study")) return "AI RUBRIC EXAM";
  if (title.toLowerCase().includes("voice")) return "VOICE PITCH COACH";
  return `${title.slice(0, 19).trim()}…`;
}

function getStatusPillText(project: ProjectItem): string {
  if (!project.statusBadge) return "Completed";
  if (project.statusBadge.toLowerCase().includes("thesis")) {
    return "Thesis · In Dev";
  }
  if (project.statusBadge.toLowerCase().includes("planning")) {
    return "In Planning";
  }
  return project.statusBadge;
}

export function ProjectsSection({
  onSelectProject,
  onOpenLivePreview,
}: ProjectsSectionProps) {
  const reducedMotion = useReducedMotion();
  const [selectedSuit, setSelectedSuit] = useState<ProjectSuit>("spades");
  const [showFullDeck, setShowFullDeck] = useState(true);
  const [cardIndex, setCardIndex] = useState(0);
  const [dealStage, setDealStage] = useState<"awaiting" | "dealing" | "ready">(
    "awaiting"
  );
  const [flyingCards, setFlyingCards] = useState<FlyingDealCard[]>([]);

  const sectionRef = useRef<HTMLElement | null>(null);
  const fullDeckStageRef = useRef<HTMLDivElement | null>(null);
  const tuckBoxRefs = useRef<Partial<Record<ProjectSuit, HTMLDivElement | null>>>(
    {}
  );
  const hasDealtOnceRef = useRef(false);
  const hasDealtViaNavRef = useRef(false);
  const pendingDealRef = useRef(false);
  const isInViewRef = useRef(false);
  const dealStartTimerRef = useRef<number | null>(null);
  const dealFinishTimerRef = useRef<number | null>(null);

  const globalRankMap = useMemo(() => getProjectDeckRankMap(PROJECTS), []);

  const clearDealTimers = useCallback(() => {
    if (dealStartTimerRef.current !== null) {
      window.clearTimeout(dealStartTimerRef.current);
      dealStartTimerRef.current = null;
    }
    if (dealFinishTimerRef.current !== null) {
      window.clearTimeout(dealFinishTimerRef.current);
      dealFinishTimerRef.current = null;
    }
  }, []);

  const launchFullDeckDeal = useCallback(() => {
    clearDealTimers();
    if (reducedMotion) {
      hasDealtOnceRef.current = true;
      setShowFullDeck(true);
      setCardIndex(0);
      setFlyingCards([]);
      setDealStage("ready");
      return;
    }

    const sectionEl = sectionRef.current;
    const stageEl = fullDeckStageRef.current;
    if (!sectionEl || !stageEl) {
      hasDealtOnceRef.current = true;
      setDealStage("ready");
      return;
    }

    const secRect = sectionEl.getBoundingClientRect();
    const stageRect = stageEl.getBoundingClientRect();
    const stageCx = stageRect.left - secRect.left + stageRect.width / 2;
    const stageCy = stageRect.top - secRect.top + stageRect.height / 2;
    const total = PROJECTS.length;

    // Order cards so reserve/wing cards deal out first and the flagship top card (rel = 0) lands last on top
    const ordered = PROJECTS.map((project, idx) => {
      const rel = getCircularOffset(idx, 0, total);
      const priority =
        rel === 0
          ? 6
          : rel === -1
            ? 5
            : rel === 1
              ? 4
              : rel === -2
                ? 3
                : 1;
      return { project, idx, rel, priority };
    }).sort((a, b) => a.priority - b.priority || a.idx - b.idx);

    const cards: FlyingDealCard[] = ordered.map((entry, orderIdx) => {
      const boxEl = tuckBoxRefs.current[entry.project.suit];
      const boxRect = boxEl?.getBoundingClientRect();
      const startX = boxRect
        ? boxRect.left - secRect.left + boxRect.width / 2
        : stageCx;
      const startY = boxRect
        ? boxRect.top - secRect.top + boxRect.height / 2
        : Math.max(80, stageCy - 220);

      let landX = stageCx;
      let landY = stageCy + 8;
      let landRotate = entry.rel < 0 ? -4 : 4;
      let landScale = 0.86;
      let landOpacity = 0;
      let zIndex = 12 + orderIdx;

      if (entry.rel === -2) {
        landX = stageCx - 224;
        landY = stageCy + 8;
        landRotate = -3.8;
        landScale = 0.9;
        landOpacity = 0.56;
        zIndex = 20;
      } else if (entry.rel === -1) {
        landX = stageCx - 74;
        landY = stageCy + 1;
        landRotate = -1.6;
        landScale = 0.99;
        landOpacity = 0.96;
        zIndex = 30;
      } else if (entry.rel === 0) {
        landX = stageCx + 72;
        landY = stageCy - 2;
        landRotate = 1.6;
        landScale = 1.03;
        landOpacity = 1;
        zIndex = 45;
      } else if (entry.rel === 1) {
        landX = stageCx + 224;
        landY = stageCy + 8;
        landRotate = 3.8;
        landScale = 0.9;
        landOpacity = 0.56;
        zIndex = 22;
      }

      return {
        project: entry.project,
        rank: globalRankMap[entry.project.id] ?? "A",
        startX,
        startY,
        landX,
        landY,
        landRotate,
        landScale,
        landOpacity,
        zIndex,
        delay: 0.08 + orderIdx * 0.085,
      };
    });

    hasDealtOnceRef.current = true;
    pendingDealRef.current = false;
    setShowFullDeck(true);
    setCardIndex(0);
    setFlyingCards(cards);
    setDealStage("dealing");

    const totalMs = Math.round((0.08 + (cards.length - 1) * 0.085 + 0.72) * 1000);
    dealFinishTimerRef.current = window.setTimeout(() => {
      setFlyingCards([]);
      setDealStage("ready");
    }, totalMs);
  }, [clearDealTimers, globalRankMap, reducedMotion]);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const scheduleLaunch = (delayMs: number) => {
      clearDealTimers();
      dealStartTimerRef.current = window.setTimeout(() => {
        launchFullDeckDeal();
      }, delayMs);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some(
          (entry) => entry.isIntersecting && entry.intersectionRatio >= 0.2
        );
        isInViewRef.current = visible;
        if (visible && (!hasDealtOnceRef.current || pendingDealRef.current)) {
          scheduleLaunch(150);
        }
      },
      { threshold: [0.2, 0.45] }
    );

    observer.observe(sectionEl);

    const onNavDealRequest = () => {
      setShowFullDeck(true);
      setCardIndex(0);
      if (hasDealtViaNavRef.current) return;
      hasDealtViaNavRef.current = true;
      pendingDealRef.current = true;
      setDealStage("awaiting");
      if (isInViewRef.current) {
        scheduleLaunch(120);
      }
    };

    window.addEventListener("mrn:deal-projects", onNavDealRequest);
    return () => {
      observer.disconnect();
      window.removeEventListener("mrn:deal-projects", onNavDealRequest);
      clearDealTimers();
    };
  }, [clearDealTimers, launchFullDeckDeal]);

  const effectiveDealStage = reducedMotion ? "ready" : dealStage;

  const deckProjects = useMemo(
    () =>
      showFullDeck ? [...PROJECTS] : getProjectsForSuit(PROJECTS, selectedSuit),
    [selectedSuit, showFullDeck]
  );

  const deckRanks = useMemo(
    () =>
      showFullDeck
        ? deckProjects.map((project) => globalRankMap[project.id] ?? "A")
        : getDeckCardRanks(deckProjects),
    [deckProjects, globalRankMap, showFullDeck]
  );

  const safeIndex =
    deckProjects.length > 0 ? cardIndex % deckProjects.length : 0;
  const activeProject = deckProjects[safeIndex] ?? null;
  const activeRank = activeProject ? deckRanks[safeIndex] : null;

  const activeDeck = useMemo(() => {
    if (!showFullDeck) {
      return DECK_BY_SUIT[selectedSuit];
    }
    if (activeProject) {
      return DECK_BY_SUIT[activeProject.suit];
    }
    return DECK_BY_SUIT[selectedSuit];
  }, [activeProject, selectedSuit, showFullDeck]);

  const suitTheme = SUIT_THEME[activeDeck.accentTone];

  const selectSuit = useCallback(
    (suit: ProjectSuit) => {
      clearDealTimers();
      hasDealtOnceRef.current = true;
      pendingDealRef.current = false;
      setFlyingCards([]);
      setDealStage("ready");
      setSelectedSuit(suit);
      setShowFullDeck(false);
      setCardIndex(0);
    },
    [clearDealTimers]
  );

  const toggleFullDeck = useCallback(() => {
    clearDealTimers();
    hasDealtOnceRef.current = true;
    pendingDealRef.current = false;
    setFlyingCards([]);
    setDealStage("ready");
    setShowFullDeck((prev) => !prev);
    setCardIndex(0);
  }, [clearDealTimers]);

  const stepCard = useCallback(
    (delta: number) => {
      if (deckProjects.length <= 1) return;
      setCardIndex((prev) => wrapCarouselIndex(prev, delta, deckProjects.length));
    },
    [deckProjects.length]
  );

  const shuffleCard = useCallback(() => {
    if (deckProjects.length <= 1) return;
    setCardIndex((prev) => pickShuffledIndex(prev, deckProjects.length));
  }, [deckProjects.length]);

  const handleCardDragEnd = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      const dir = resolveSwipeDirection(info.offset.x, info.velocity.x);
      if (dir !== 0) {
        stepCard(dir);
      }
    },
    [stepCard]
  );

  const handleDeckKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      stepCard(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepCard(-1);
    }
  };

  const liveMode = activeProject ? getProjectLiveMode(activeProject) : "none";

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="relative scroll-mt-16 overflow-x-clip py-10 md:py-12"
    >
      {/* Feathered Multi-Tone Studio Ambient Light Backdrop (fades to 0% at top/bottom — zero seam) */}
      <div
        aria-hidden="true"
        style={{ background: SUIT_AMBIENT_WASH[activeDeck.accentTone] }}
        className="pointer-events-none absolute -inset-y-16 inset-x-0 opacity-50 transition-all duration-700 [mask-image:linear-gradient(to_bottom,transparent_0%,black_20%,black_80%,transparent_100%)] dark:opacity-100"
      />

      <div className="section-shell relative z-10">
        {/* Centered Bold Two-Tone Editorial Header (unified with Hero, About, Education, Tech & Credentials) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: SPRING_EASE }}
          className="mx-auto mb-7 max-w-[660px] text-center sm:mb-8"
        >
          <h2 className="font-display text-[clamp(1.7rem,2.9vw,2.35rem)] font-bold leading-[1.09] tracking-[-0.035em] text-[var(--text-primary)]">
            <span>The Wonderland </span>
            <span className="text-[#56649B] dark:text-[#9AA8D6]">
              Card Deck.
            </span>
          </h2>
          <p className="mx-auto mt-2.5 max-w-[56ch] text-balance font-sans text-[13px] leading-[1.56] text-[var(--text-body)] sm:text-[13.5px]">
            {PROJECTS_HEADER.subtitle}
          </p>
        </motion.div>

        {/* TOP ROW: 4 Collectible 3D Playing-Card Tuck-Box Decks (Pure Suit Emblem, No "Wonderland" Text) */}
        <div
          role="tablist"
          aria-label="Project playing-card suit decks"
          className="mb-7 grid grid-cols-2 gap-x-4 gap-y-6 pt-1 sm:grid-cols-4 sm:gap-x-6"
        >
          {PROJECT_SUIT_DECKS.map((deck) => {
            const count = getProjectsForSuit(PROJECTS, deck.suit).length;
            const selected = !showFullDeck && selectedSuit === deck.suit;
            const theme = SUIT_THEME[deck.accentTone];
            const countText =
              count === 0
                ? "In reserve"
                : `${count} ${count === 1 ? "card" : "cards"}`;

            return (
              <button
                key={deck.suit}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => selectSuit(deck.suit)}
                className="group relative flex cursor-pointer flex-col items-center text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-cyan)]"
              >
                {/* Deck Title & Card Count Directly Above Tuck-Box */}
                <p
                  className={`font-display text-[13.5px] font-semibold leading-tight tracking-[-0.015em] transition-colors sm:text-[14.5px] ${
                    selected
                      ? "text-[var(--text-primary)]"
                      : "text-[var(--text-primary)]/82 group-hover:text-[var(--text-primary)]"
                  }`}
                >
                  {deck.title}
                </p>
                <p className="mt-1 mb-4 font-sans text-[11.5px] leading-none text-[var(--text-muted)] tabular-nums">
                  {countText}
                </p>

                {/* 3D Physical Collectible Tuck-Box Assembly */}
                <motion.div
                  ref={(el) => {
                    tuckBoxRefs.current[deck.suit] = el;
                  }}
                  animate={
                    effectiveDealStage === "dealing" && count > 0
                      ? {
                          y: [0, -10, -2, 0],
                          scale: [1, 1.06, 1.01, 1],
                          rotate:
                            deck.suit === "spades"
                              ? [0, -4.5, 2, 0]
                              : [0, 4.5, -2, 0],
                        }
                      : { y: 0, scale: 1, rotate: 0 }
                  }
                  transition={{
                    duration: 0.65,
                    ease: SPRING_EASE,
                  }}
                  className={`relative pr-[16px] transition-transform duration-300 ease-out sm:pr-[18px] ${
                    selected
                      ? "-translate-y-2"
                      : "translate-y-0 opacity-90 group-hover:-translate-y-1.5 group-hover:opacity-100"
                  }`}
                >
                  {/* Restrained Ambient Glow Behind Tuck-Box (flares softly while dealing cards out) */}
                  <span
                    aria-hidden="true"
                    style={{ background: theme.tuckGlow }}
                    className={`pointer-events-none absolute -inset-4 blur-xl transition-opacity duration-300 ${
                      effectiveDealStage === "dealing" && count > 0
                        ? "opacity-90 dark:opacity-100"
                        : selected
                          ? "opacity-45 dark:opacity-95"
                          : "opacity-16 group-hover:opacity-35 dark:opacity-35 dark:group-hover:opacity-75"
                    }`}
                  />

                  {/* Front Face + Flush Angled 3D Right Spine */}
                  <div className="relative h-[126px] w-[92px] sm:h-[142px] sm:w-[104px]">
                    {/* 3D Receding Right Spine */}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute top-0 left-[calc(100%-2px)] h-full w-[17px] origin-top-left -skew-y-[24deg] rounded-r-[4px] border-y border-r border-black/15 shadow-[inset_2px_0_5px_rgba(0,0,0,0.18)] dark:border-black/25 dark:shadow-[inset_3px_0_6px_rgba(0,0,0,0.42)] sm:w-[19px] ${theme.tuckSpineClass}`}
                    />

                    {/* Front Soft-Touch Matte Cardstock Tuck-Box Face */}
                    <span
                      style={{ color: theme.tuckPip }}
                      className={`relative z-10 flex h-full w-full items-center justify-center overflow-hidden rounded-[7px] border transition-shadow duration-300 ${theme.tuckFrontClass} ${
                        selected
                          ? `border-white/25 dark:border-white/30 ${theme.tuckShadowActive}`
                          : `border-white/14 group-hover:border-white/22 dark:border-white/14 dark:group-hover:border-white/24 ${theme.tuckShadowRest}`
                      }`}
                    >
                      {/* Soft-Touch Matte Linen Cardstock Micro-Grain */}
                      <span
                        aria-hidden="true"
                        style={{
                          backgroundImage:
                            "repeating-linear-gradient(135deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 1px, transparent 1px, transparent 4px)",
                        }}
                        className="pointer-events-none absolute inset-0 opacity-90 dark:opacity-55"
                      />

                      {/* Diffused Soft-Touch Matte Light Falloff (Zero Plastic Gloss) */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-[linear-gradient(145deg,rgba(255,255,255,0.08)_0%,transparent_46%,rgba(15,23,42,0.1)_100%)] dark:bg-[linear-gradient(135deg,rgba(255,255,255,0.14)_0%,transparent_44%,rgba(0,0,0,0.16)_100%)]"
                      />

                      {/* Classic Cream-Gold Outer Ornamental Border Frame */}
                      <span
                        aria-hidden="true"
                        style={{ borderColor: theme.tuckFrame }}
                        className="pointer-events-none absolute inset-[6px] rounded-[3.5px] border"
                      />

                      {/* Delicate Secondary Inner Hairline Frame */}
                      <span
                        aria-hidden="true"
                        style={{ borderColor: theme.tuckFrame }}
                        className="pointer-events-none absolute inset-[9px] rounded-[2px] border opacity-35"
                      />

                      {/* Pure Sculpted Ivory Suit Emblem (No "Wonderland" Label) */}
                      <SuitGlyph
                        suit={deck.suit}
                        solid
                        className="relative z-10 h-9 w-9 drop-shadow-[0_2px_6px_rgba(15,23,42,0.2)] transition-transform duration-300 group-hover:scale-110 dark:drop-shadow-[0_2px_6px_rgba(0,0,0,0.34)] sm:h-10 sm:w-10"
                      />
                    </span>
                  </div>
                </motion.div>

                {/* Subtle Active Selection Indicator Dot Beneath Selected Box */}
                <span
                  aria-hidden="true"
                  className={`mt-3 h-1 rounded-full transition-all duration-300 ${
                    selected
                      ? `w-6 ${theme.dotClass}`
                      : "w-1.5 bg-transparent group-hover:bg-[var(--hairline-hover)]"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* MAIN 2-COLUMN SPLIT: Unified Fixed-Height Left Card Deck · Right Visual Preview Dossier */}
        <div
          onKeyDown={handleDeckKeyDown}
          tabIndex={0}
          aria-label={
            showFullDeck
              ? "Full Deck interactive card carousel"
              : `${activeDeck.title} interactive card deck`
          }
          className="grid grid-cols-1 gap-5 focus:outline-none md:grid-cols-[0.98fr_1.08fr] md:items-stretch"
        >
          {/* LEFT PANEL: Unified Fixed-Height Illuminated Playing-Card Stage with View Full Deck Toggle */}
          <div className="relative flex min-h-[460px] flex-col justify-between overflow-hidden rounded-[18px] border border-[#1E2952]/10 bg-white/86 p-4 shadow-[0_20px_48px_-22px_rgba(59,82,168,0.16),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-[12px] dark:border-[var(--hairline)] dark:bg-[#0D111E]/74 dark:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.08)] sm:p-5 md:h-full">
            {/* Subtle Top Specular Glass Rim Highlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[var(--accent-cyan)]/40 to-transparent"
            />
            {!showFullDeck && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 rounded-[12px] border border-dashed border-[var(--hairline)]"
              />
            )}

            {/* Luminous Studio Spotlight Behind Cards */}
            <div
              aria-hidden="true"
              style={{
                background:
                  activeDeck.accentTone === "cyan"
                    ? "radial-gradient(64% 58% at 50% 48%, rgba(56, 189, 248, 0.2), rgba(99, 102, 241, 0.08) 48%, transparent 76%)"
                    : activeDeck.accentTone === "red"
                      ? "radial-gradient(64% 58% at 50% 48%, rgba(244, 63, 94, 0.2), rgba(139, 92, 246, 0.07) 48%, transparent 76%)"
                      : activeDeck.accentTone === "yellow"
                        ? "radial-gradient(64% 58% at 50% 48%, rgba(250, 204, 21, 0.18), rgba(180, 83, 9, 0.07) 48%, transparent 76%)"
                        : "radial-gradient(64% 58% at 50% 48%, rgba(139, 92, 246, 0.22), rgba(56, 189, 248, 0.07) 48%, transparent 76%)",
              }}
              className="pointer-events-none absolute inset-0"
            />

            {/* Inside-Deck Header Strip: Active Suit Context + View Full Deck Toggle */}
            <div className="relative z-20 flex items-center justify-between gap-2 px-1 pb-1">
              <div className="flex min-w-0 items-center gap-2 text-[12px]">
                <span className={`font-mono text-[13px] ${suitTheme.glyphClass}`}>
                  {activeDeck.symbol}
                </span>
                <span className="truncate font-display font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                  {showFullDeck
                    ? `Full Deck · ${activeDeck.title}`
                    : activeDeck.title}
                </span>
              </div>

              <button
                type="button"
                onClick={toggleFullDeck}
                aria-pressed={showFullDeck}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 font-sans text-[11.5px] font-medium tracking-[-0.01em] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)] ${
                  showFullDeck
                    ? "border-[var(--accent-cyan)]/55 bg-[var(--accent-cyan)]/14 text-[var(--text-primary)]"
                    : "border-[var(--hairline)] bg-white/75 text-[var(--text-secondary)] hover:border-[var(--hairline-hover)] hover:text-[var(--text-primary)] dark:bg-white/[0.04]"
                }`}
              >
                <Layers className="h-3 w-3 text-[var(--accent-cyan)]" aria-hidden="true" />
                <span>
                  {showFullDeck
                    ? `Back to ${DECK_BY_SUIT[selectedSuit].symbol}`
                    : `View Full Deck (${PROJECTS.length})`}
                </span>
              </button>
            </div>

            {/* CARD STAGE */}
            {showFullDeck ? (
              /* FULL DECK VIEW: 4-Card Horizontal Curved Coverflow Carousel */
              <div
                ref={fullDeckStageRef}
                className="relative z-10 -mx-4 flex flex-1 items-center justify-center overflow-hidden py-3 sm:-mx-5"
              >
                {deckProjects.map((project, idx) => {
                  const total = deckProjects.length;
                  const rel = getCircularOffset(idx, safeIndex, total);
                  const isActive = rel === 0;
                  const isVisibleSlot = rel >= -2 && rel <= 1;
                  const rank = deckRanks[idx];
                  const cardDeck = DECK_BY_SUIT[project.suit];
                  const cardTheme = SUIT_THEME[cardDeck.accentTone];
                  const isCardsReady = effectiveDealStage === "ready";

                  let targetX = rel < 0 ? -360 : 360;
                  let targetY = 14;
                  let targetRotate = rel < 0 ? -7 : 7;
                  let targetScale = 0.85;
                  let targetOpacity = 0;
                  let zIndex = 1;

                  if (rel === -2) {
                    targetX = -224;
                    targetY = 8;
                    targetRotate = -3.8;
                    targetScale = 0.9;
                    targetOpacity = 0.56;
                    zIndex = 10;
                  } else if (rel === -1) {
                    targetX = -74;
                    targetY = 1;
                    targetRotate = -1.6;
                    targetScale = 0.99;
                    targetOpacity = 0.96;
                    zIndex = 20;
                  } else if (rel === 0) {
                    targetX = 72;
                    targetY = -2;
                    targetRotate = 1.6;
                    targetScale = 1.03;
                    targetOpacity = 1;
                    zIndex = 30;
                  } else if (rel === 1) {
                    targetX = 224;
                    targetY = 8;
                    targetRotate = 3.8;
                    targetScale = 0.9;
                    targetOpacity = 0.56;
                    zIndex = 10;
                  }

                  return (
                    <motion.button
                      key={project.id}
                      type="button"
                      tabIndex={isVisibleSlot ? 0 : -1}
                      aria-hidden={!isVisibleSlot}
                      onClick={() =>
                        isActive ? onSelectProject(project) : setCardIndex(idx)
                      }
                      drag={isActive && total > 1 ? "x" : false}
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.22}
                      onDragEnd={isActive ? handleCardDragEnd : undefined}
                      initial={false}
                      animate={{
                        x: targetX,
                        y: targetY,
                        rotate: targetRotate,
                        scale: targetScale,
                        opacity: isCardsReady ? targetOpacity : 0,
                      }}
                      whileHover={
                        isActive
                          ? { y: targetY - 4, scale: 1.05 }
                          : isVisibleSlot
                            ? {
                                y: targetY - 4,
                                opacity: Math.min(1, targetOpacity + 0.14),
                              }
                            : undefined
                      }
                      transition={{
                        type: "spring",
                        stiffness: 270,
                        damping: 27,
                      }}
                      style={{ zIndex }}
                      aria-label={
                        isActive
                          ? `${project.title} — ${rank} of ${cardDeck.suitName} (click to inspect details)`
                          : `Select ${project.title} — ${rank} of ${cardDeck.suitName}`
                      }
                      className={`absolute flex aspect-[5/7] w-[144px] flex-col justify-between overflow-hidden rounded-[13px] border border-[#1E2952]/14 p-3 text-left transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)] dark:border-black/15 sm:w-[162px] sm:p-3.5 xl:w-[172px] ${
                        !isVisibleSlot ? "pointer-events-none" : ""
                      } ${
                        isActive
                          ? "cursor-grab bg-white shadow-[-8px_0_20px_rgba(59,82,168,0.12),0_18px_36px_-10px_rgba(37,60,130,0.24)] ring-1 ring-white/80 active:cursor-grabbing dark:bg-[#ECE8E0] dark:shadow-[-12px_0_26px_rgba(0,0,0,0.34),0_20px_42px_rgba(0,0,0,0.52)] dark:ring-white/50"
                          : rel === -1
                            ? "cursor-pointer bg-[#F5F7FC] shadow-[0_14px_26px_-10px_rgba(37,60,130,0.18)] dark:bg-[#DCD8CF] dark:shadow-[0_16px_34px_rgba(0,0,0,0.44)]"
                            : "cursor-pointer bg-[#EEF2FA] shadow-[0_10px_22px_-10px_rgba(37,60,130,0.14)] dark:bg-[#CFCBC2] dark:shadow-[0_12px_26px_rgba(0,0,0,0.36)]"
                      }`}
                    >
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-white/55 via-white/15 to-transparent"
                        />
                      )}

                      <div
                        className={`relative z-10 flex flex-col items-center self-start leading-none ${cardTheme.cardInkClass}`}
                      >
                        <span className="font-serif text-[20px] font-bold leading-none sm:text-[22px]">
                          {rank}
                        </span>
                        <SuitGlyph
                          suit={project.suit}
                          solid
                          className="mt-0.5 h-3.5 w-3.5"
                        />
                      </div>

                      <div className="relative z-10 flex flex-col items-center px-1 text-center">
                        <SuitGlyph
                          suit={project.suit}
                          solid
                          className={`h-10 w-10 sm:h-11 sm:w-11 ${cardTheme.cardInkClass}`}
                        />
                        <span className="mt-3 line-clamp-2 font-mono text-[8.5px] font-medium uppercase tracking-[0.14em] text-[#18181B]/78 sm:text-[9px]">
                          {shortCardTitle(project.title)}
                        </span>
                      </div>

                      <div
                        aria-hidden="true"
                        className={`relative z-10 flex rotate-180 flex-col items-center self-end leading-none ${cardTheme.cardInkClass}`}
                      >
                        <span className="font-serif text-[20px] font-bold leading-none sm:text-[22px]">
                          {rank}
                        </span>
                        <SuitGlyph
                          suit={project.suit}
                          solid
                          className="mt-0.5 h-3.5 w-3.5"
                        />
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            ) : (
              /* INDIVIDUAL SUIT VIEW: Hand-Held Fanned Playing-Card Spread */
              <div className="relative z-10 flex flex-1 w-full items-center justify-center py-4">
                {deckProjects.length > 0 ? (
                  deckProjects.map((project, idx) => {
                    const isActive = idx === safeIndex;
                    const rank = deckRanks[idx];
                    const total = deckProjects.length;
                    const centerOffset = idx - (total - 1) / 2;

                    const fanStepX = total <= 2 ? 58 : total <= 3 ? 46 : 36;
                    const targetX = isActive
                      ? centerOffset * fanStepX
                      : centerOffset * fanStepX + (idx < safeIndex ? -8 : 8);
                    const targetY = isActive
                      ? -10
                      : 10 + Math.abs(centerOffset) * 5;
                    const targetRotate = isActive ? -3 : centerOffset * 6;
                    const zIndex = isActive
                      ? 30
                      : 20 - Math.abs(idx - safeIndex);

                    return (
                      <motion.button
                        key={project.id}
                        type="button"
                        onClick={() =>
                          isActive
                            ? onSelectProject(project)
                            : setCardIndex(idx)
                        }
                        drag={isActive && total > 1 ? "x" : false}
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.22}
                        onDragEnd={isActive ? handleCardDragEnd : undefined}
                        initial={false}
                        animate={{
                          x: targetX,
                          y: targetY,
                          rotate: targetRotate,
                          scale: isActive ? 1.04 : 0.92,
                          opacity: isActive ? 1 : 0.9,
                        }}
                        whileHover={
                          isActive
                            ? { y: targetY - 4, scale: 1.06 }
                            : { y: targetY - 6, opacity: 1 }
                        }
                        transition={{
                          type: "spring",
                          stiffness: 290,
                          damping: 26,
                        }}
                        style={{ zIndex }}
                        aria-label={
                          isActive
                            ? `${project.title} — ${rank} of ${activeDeck.suitName} (click to inspect details)`
                            : `Select ${project.title} — ${rank} of ${activeDeck.suitName}`
                        }
                        className={`absolute flex aspect-[5/7] w-[138px] flex-col justify-between rounded-[12px] border border-[#1E2952]/14 p-3 text-left transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)] dark:border-black/15 sm:w-[152px] xl:w-[168px] xl:p-3.5 ${
                          isActive
                            ? "cursor-grab bg-white shadow-[0_16px_34px_-10px_rgba(37,60,130,0.24),0_4px_12px_-4px_rgba(30,41,82,0.1)] ring-1 ring-white/90 active:cursor-grabbing dark:bg-[#F4F2EC] dark:shadow-[0_18px_38px_rgba(0,0,0,0.52)] dark:ring-white/50"
                            : "cursor-pointer bg-[#F6F8FD] shadow-[0_12px_24px_-10px_rgba(37,60,130,0.16)] dark:bg-[#F4F2EC] dark:brightness-[0.94] dark:shadow-[0_18px_38px_rgba(0,0,0,0.52)]"
                        }`}
                      >
                        <div
                          className={`flex flex-col items-center self-start leading-none ${suitTheme.cardInkClass}`}
                        >
                          <span className="font-serif text-[20px] font-bold leading-none sm:text-[22px]">
                            {rank}
                          </span>
                          <SuitGlyph
                            suit={activeDeck.suit}
                            solid
                            className="mt-0.5 h-3.5 w-3.5"
                          />
                        </div>

                        <div className="flex flex-col items-center px-1 text-center">
                          <SuitGlyph
                            suit={activeDeck.suit}
                            solid
                            className={`h-10 w-10 sm:h-11 sm:w-11 ${suitTheme.cardInkClass}`}
                          />
                          <span className="mt-3 line-clamp-2 font-mono text-[8.5px] font-medium uppercase tracking-[0.14em] text-[#18181B]/72 sm:text-[9px]">
                            {shortCardTitle(project.title)}
                          </span>
                        </div>

                        <div
                          aria-hidden="true"
                          className={`flex rotate-180 flex-col items-center self-end leading-none ${suitTheme.cardInkClass}`}
                        >
                          <span className="font-serif text-[20px] font-bold leading-none sm:text-[22px]">
                            {rank}
                          </span>
                          <SuitGlyph
                            suit={activeDeck.suit}
                            solid
                            className="mt-0.5 h-3.5 w-3.5"
                          />
                        </div>
                      </motion.button>
                    );
                  })
                ) : (
                  /* Reserve Fanned Card Visual for Upcoming Personal / Vocational Suits */
                  <div className="relative flex items-center justify-center">
                    <div
                      aria-hidden="true"
                      className="absolute h-[215px] w-[152px] translate-x-7 translate-y-2 rotate-[8deg] rounded-[12px] border border-[#1E2952]/10 bg-[#F3F6FD] shadow-[0_12px_24px_-10px_rgba(37,60,130,0.16)] dark:border-black/10 dark:bg-[#ECEAE2]/75 dark:shadow-lg sm:h-[234px] sm:w-[164px]"
                    />
                    <div className="relative z-10 flex h-[215px] w-[152px] -rotate-[3deg] flex-col justify-between rounded-[12px] border border-[#1E2952]/14 bg-white p-3.5 shadow-[0_16px_34px_-10px_rgba(37,60,130,0.24)] dark:border-black/15 dark:bg-[#F4F2EC] dark:shadow-[0_18px_38px_rgba(0,0,0,0.52)] sm:h-[234px] sm:w-[164px]">
                      <div
                        className={`flex flex-col items-center self-start leading-none ${suitTheme.cardInkClass}`}
                      >
                        <span className="font-serif text-[20px] font-bold">R</span>
                        <SuitGlyph
                          suit={activeDeck.suit}
                          solid
                          className="mt-0.5 h-3.5 w-3.5"
                        />
                      </div>
                      <div className="flex flex-col items-center text-center">
                        <SuitGlyph
                          suit={activeDeck.suit}
                          solid
                          className={`h-10 w-10 ${suitTheme.cardInkClass}`}
                        />
                        <span className="mt-3 font-mono text-[8.5px] font-medium uppercase tracking-[0.14em] text-[#18181B]/70">
                          RESERVE CARD
                        </span>
                      </div>
                      <div
                        aria-hidden="true"
                        className={`flex rotate-180 flex-col items-center self-end leading-none ${suitTheme.cardInkClass}`}
                      >
                        <span className="font-serif text-[20px] font-bold">R</span>
                        <SuitGlyph
                          suit={activeDeck.suit}
                          solid
                          className="mt-0.5 h-3.5 w-3.5"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Bottom Controls Bar: ← Prev · 1 / N · Next → · Shuffle */}
            <div className="relative z-10 flex flex-wrap items-center justify-center gap-2 pt-2 pb-1">
              <button
                type="button"
                onClick={() => stepCard(-1)}
                disabled={deckProjects.length <= 1}
                aria-label="Previous project card"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--hairline)] bg-white/75 px-3.5 py-1.5 font-sans text-[11.5px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--hairline-hover)] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)] dark:bg-white/[0.04]"
              >
                <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                <span>Prev</span>
              </button>

              <span className="min-w-[44px] text-center font-mono text-[11px] tracking-[0.08em] text-[var(--text-muted)] tabular-nums">
                {deckProjects.length > 0
                  ? `${safeIndex + 1} / ${deckProjects.length}`
                  : "0 / 0"}
              </span>

              <button
                type="button"
                onClick={() => stepCard(1)}
                disabled={deckProjects.length <= 1}
                aria-label="Next project card"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--hairline)] bg-white/75 px-3.5 py-1.5 font-sans text-[11.5px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--hairline-hover)] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[var(--accent-cyan)] dark:bg-white/[0.04]"
              >
                <span>Next</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={shuffleCard}
                disabled={deckProjects.length <= 1}
                aria-label="Shuffle project card deck"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--hairline)] bg-white/75 px-3.5 py-1.5 font-sans text-[11.5px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--hairline-hover)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[var(--accent-violet)] dark:bg-white/[0.04]"
              >
                <Shuffle className="h-3 w-3" aria-hidden="true" />
                <span>Shuffle</span>
              </button>
            </div>
          </div>

          {/* RIGHT PANEL: Unified Fixed-Proportion Illuminated Preview Frame + Dossier */}
          <div className="relative flex flex-col overflow-hidden rounded-[18px] border border-[#1E2952]/10 bg-white/86 shadow-[0_20px_48px_-22px_rgba(59,82,168,0.16),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-[12px] dark:border-[var(--hairline)] dark:bg-[#0D111E]/74 dark:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.08)]">
            {/* Subtle Top Specular Sheen + Soft Ambient Corner Light Inside Dossier */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-0 z-30 h-px bg-gradient-to-r from-transparent via-[var(--accent-violet)]/40 to-transparent"
            />
            <div
              aria-hidden="true"
              style={{ background: suitTheme.tuckGlow }}
              className="pointer-events-none absolute -right-12 -bottom-16 h-56 w-56 opacity-45 blur-3xl dark:opacity-55"
            />
            {/* 1. Fixed Window Chrome Bar (38px) */}
            <div className="flex h-[38px] shrink-0 items-center justify-between border-b border-[var(--hairline)] px-4 sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className="flex shrink-0 items-center gap-1.5"
                  aria-hidden="true"
                >
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--hairline-hover)]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--hairline-hover)] opacity-75" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--hairline-hover)] opacity-50" />
                </div>
                <span className="truncate font-mono text-[10.5px] tracking-[0.04em] text-[var(--text-muted)]">
                  {buildPreviewHeaderPath(
                    activeProject ? activeProject.id : null,
                    activeDeck.suit
                  )}
                </span>
              </div>

              <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--text-secondary)]">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    liveMode !== "none" ? "bg-emerald-400" : suitTheme.dotClass
                  }`}
                />
                <span
                  className={
                    liveMode !== "none"
                      ? "text-emerald-400"
                      : suitTheme.statusTextClass
                  }
                >
                  {liveMode !== "none"
                    ? "LIVE"
                    : activeProject
                      ? "PREVIEW"
                      : "RESERVE"}
                </span>
              </span>
            </div>

            {/* 2. Unified Exact-Aspect Visual Preview Stage (1366:820 — Full Edge-to-Edge, Never Changes Height Per Card) */}
            <div className="relative aspect-[1366/820] w-full shrink-0 overflow-hidden border-b border-[var(--hairline)] bg-gradient-to-br from-[#F3F7FF] via-[#F9FAFF] to-[#F4F0FF] dark:bg-[var(--surface-inset)] dark:bg-none">
              <AnimatePresence mode="wait">
                {activeProject ? (
                  <motion.div
                    key={`visual-${activeProject.id}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22, ease: SPRING_EASE }}
                    className="h-full w-full"
                  >
                    {activeProject.id === "agriguard" ? (
                      <AgriGuardPreviewStage variant="compact" />
                    ) : activeProject.previewGallery &&
                      activeProject.previewGallery.length > 0 ? (
                      <ProjectScreenshotGallery
                        key={activeProject.id}
                        projectTitle={activeProject.title}
                        slides={activeProject.previewGallery}
                        variant="compact"
                      />
                    ) : activeProject.previewImage &&
                    activeProject.previewFit === "contain" ? (
                      <div className="flex h-full w-full items-center justify-center px-4 py-3.5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={activeProject.previewImage}
                          alt={`${activeProject.title} visual preview`}
                          className="h-full w-auto max-w-full rounded-[10px] bg-white object-contain shadow-[0_10px_26px_-10px_rgba(30,41,82,0.32)] ring-1 ring-[#1E2952]/8 dark:shadow-[0_14px_34px_-12px_rgba(0,0,0,0.85)] dark:ring-white/12"
                        />
                      </div>
                    ) : activeProject.previewImage ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={activeProject.previewImage}
                        alt={`${activeProject.title} visual preview`}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <ProjectCoverBlueprint
                        kind={activeProject.blueprintKind}
                        suit={activeProject.suit}
                        courtRank={activeProject.courtRank}
                        accentTone={activeProject.accentTone}
                        minimal
                      />
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key={`visual-reserve-${activeDeck.suit}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22, ease: SPRING_EASE }}
                    className="relative flex h-full w-full items-center justify-center"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute h-36 w-36 rounded-full border border-dashed border-[var(--hairline-hover)]"
                    />
                    <div className="flex flex-col items-center gap-2 text-center">
                      <SuitGlyph
                        suit={activeDeck.suit}
                        solid
                        className={`h-9 w-9 opacity-80 ${suitTheme.glyphClass}`}
                      />
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                        {activeDeck.suitName} Suit Reserve
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Top-Left Preview / Live View Pill Badge (omitted on full screenshot galleries so corners stay 100% unobstructed) */}
              {activeProject && liveMode !== "none" ? (
                <button
                  type="button"
                  onClick={() => {
                    if (liveMode === "live-external" && activeProject.liveUrl) {
                      window.open(
                        activeProject.liveUrl,
                        "_blank",
                        "noopener,noreferrer"
                      );
                    } else {
                      onOpenLivePreview(activeProject);
                    }
                  }}
                  className="absolute top-3 left-3 z-20 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-emerald-400/35 bg-[var(--surface-nav)]/90 px-2.5 py-1 font-mono text-[9.5px] font-medium uppercase tracking-[0.14em] text-emerald-400 backdrop-blur-md transition-colors hover:border-emerald-400"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span>
                    {liveMode === "demo-video" ? "LIVE DEMO" : "LIVE VIEW"}
                  </span>
                </button>
              ) : activeProject?.previewGallery?.length ? null : (
                <span className="pointer-events-none absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 rounded-full border border-[var(--hairline-hover)] bg-[var(--surface-nav)]/88 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[var(--text-secondary)] backdrop-blur-md">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${suitTheme.dotClass}`}
                  />
                  <span>{activeProject ? "SYSTEM PREVIEW" : "RESERVE SLOT"}</span>
                </span>
              )}
            </div>

            {/* 3. Clean Full-Width Status / Stack Readout Strip (52px) */}
            <div className="flex h-[52px] shrink-0 flex-col justify-center border-b border-[var(--hairline)] bg-[var(--surface-inset)]/45 px-4 py-1.5 sm:px-5">
              <div className="min-w-0 space-y-1 font-mono text-[10.5px] leading-[1.4]">
                <p className="flex items-center gap-3">
                  <span className="w-12 shrink-0 text-[var(--text-muted)]">
                    status
                  </span>
                  <span
                    className={`truncate font-medium ${suitTheme.statusTextClass}`}
                  >
                    {activeProject
                      ? getStatusPillText(activeProject)
                      : "Reserve · Open"}
                  </span>
                </p>

                <p className="flex items-center gap-3">
                  <span className="w-12 shrink-0 text-[var(--text-muted)]">
                    {activeProject ? "stack" : "suit"}
                  </span>
                  <span className="truncate text-[var(--text-primary)]">
                    {activeProject
                      ? activeProject.technologies.slice(0, 4).join(" · ")
                      : `${activeDeck.suitName} · ${activeDeck.tagline}`}
                  </span>
                </p>
              </div>
            </div>

            {/* 4. Fixed-Height Identity, Problem Highlight, Solution & Action Footer (Never Shifts Between Cards) */}
            <AnimatePresence mode="wait">
              {activeProject ? (
                <motion.div
                  key={activeProject.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: SPRING_EASE }}
                  className="flex h-[228px] shrink-0 flex-col justify-between overflow-hidden px-4 py-3.5 sm:px-5"
                >
                  <div>
                    <div className="mb-1.5 flex items-center gap-2">
                      <span className="inline-flex items-center rounded-md border border-[var(--hairline)] bg-[var(--surface-inset)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--text-primary)]">
                        {activeRank}
                        {activeDeck.symbol}
                      </span>
                      <span className="inline-flex items-center rounded-md border border-[var(--hairline)] bg-[var(--surface-inset)] px-2.5 py-0.5 font-sans text-[10.5px] text-[var(--text-secondary)]">
                        {activeDeck.title}
                      </span>
                    </div>

                    <h3
                      title={activeProject.title}
                      className="truncate font-display text-[18px] font-bold leading-tight tracking-[-0.025em] text-[var(--text-primary)] sm:text-[19.5px]"
                    >
                      {activeProject.title}
                    </h3>

                    {/* Highlighted Problem Callout */}
                    <div className="mt-2 rounded-[10px] border border-amber-500/28 border-l-[3px] border-l-amber-500 bg-amber-500/[0.08] px-2.5 py-1.5 dark:border-amber-400/25 dark:border-l-amber-400 dark:bg-amber-400/[0.08]">
                      <p className="line-clamp-2 font-sans text-[11.5px] leading-[1.42] text-[var(--text-primary)]">
                        <span className="mr-1.5 inline-block rounded bg-amber-500/18 px-1.5 py-[1px] font-mono text-[8.5px] font-semibold uppercase tracking-[0.12em] text-amber-800 dark:bg-amber-400/20 dark:text-amber-300">
                          Problem
                        </span>
                        {activeProject.problemStatement}
                      </p>
                    </div>

                    {/* Paired Solution Summary */}
                    <p className="mt-1.5 line-clamp-2 font-sans text-[12px] leading-[1.45] text-[var(--text-body)]">
                      <span className="mr-1.5 inline-block font-mono text-[8.5px] font-semibold uppercase tracking-[0.12em] text-[#0284C7] dark:text-[#38BDF8]">
                        Solution
                      </span>
                      {activeProject.shortDescription}
                    </p>
                  </div>

                  <div className="relative z-10 flex flex-wrap items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => onSelectProject(activeProject)}
                      className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-[var(--cta-bg)] py-1 pr-1 pl-4 font-sans text-[12px] font-medium tracking-[-0.01em] text-[var(--cta-text)] transition-colors hover:bg-[var(--cta-bg-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)]"
                    >
                      <span>Inspect Full Card</span>
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--cta-badge-bg)] text-[var(--cta-badge-text)] transition-transform duration-200 group-hover:scale-105">
                        {activeProject.repoUrl ? (
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <FileText className="h-3 w-3" aria-hidden="true" />
                        )}
                      </span>
                    </button>

                    {liveMode === "live-embed" && (
                      <button
                        type="button"
                        onClick={() => onOpenLivePreview(activeProject)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--accent-cyan)]/45 bg-white/70 px-3.5 py-1.5 font-sans text-[12px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-cyan)] dark:bg-white/[0.04]"
                      >
                        <Globe
                          className="h-3.5 w-3.5 text-[var(--accent-cyan)]"
                          aria-hidden="true"
                        />
                        <span>Live View</span>
                      </button>
                    )}

                    {liveMode === "live-external" && activeProject.liveUrl && (
                      <a
                        href={activeProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-cyan)]/45 bg-white/70 px-3.5 py-1.5 font-sans text-[12px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-cyan)] dark:bg-white/[0.04]"
                      >
                        <Globe
                          className="h-3.5 w-3.5 text-[var(--accent-cyan)]"
                          aria-hidden="true"
                        />
                        <span>Live View</span>
                      </a>
                    )}

                    {liveMode === "demo-video" && (
                      <button
                        type="button"
                        onClick={() => onOpenLivePreview(activeProject)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--accent-cyan)]/45 bg-white/70 px-3.5 py-1.5 font-sans text-[12px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-cyan)] dark:bg-white/[0.04]"
                      >
                        <Play
                          className="h-3.5 w-3.5 text-[var(--accent-cyan)]"
                          aria-hidden="true"
                        />
                        <span>Live Demo</span>
                      </button>
                    )}

                    {activeProject.repoUrl && (
                      <a
                        href={activeProject.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hairline)] bg-white/70 px-3.5 py-1.5 font-sans text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--hairline-hover)] hover:text-[var(--text-primary)] dark:bg-white/[0.04]"
                      >
                        <GitHubIcon className="h-3.5 w-3.5" />
                        <span>Source</span>
                      </a>
                    )}

                    {activeProject.docUrl && (
                      <a
                        href={activeProject.docUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hairline)] bg-white/70 px-3.5 py-1.5 font-sans text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--hairline-hover)] hover:text-[var(--text-primary)] dark:bg-white/[0.04]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Docs</span>
                      </a>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key={`reserve-${activeDeck.suit}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: SPRING_EASE }}
                  className="flex h-[228px] shrink-0 flex-col justify-between overflow-hidden px-4 py-4 sm:px-5"
                >
                  <div>
                    <div className="mb-2.5 flex items-center gap-2">
                      <span className="inline-flex items-center rounded-md border border-[var(--hairline)] bg-[var(--surface-inset)] px-2 py-0.5 font-mono text-[10.5px] font-medium text-[var(--text-primary)]">
                        R{activeDeck.symbol}
                      </span>
                      <span className="inline-flex items-center rounded-md border border-[var(--hairline)] bg-[var(--surface-inset)] px-2.5 py-0.5 font-sans text-[11px] text-[var(--text-secondary)]">
                        {activeDeck.title}
                      </span>
                    </div>

                    <h3 className="truncate font-display text-[19px] font-bold leading-tight tracking-[-0.025em] text-[var(--text-primary)] sm:text-[21px]">
                      {activeDeck.emptyStateTitle}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 font-sans text-[13px] leading-[1.52] text-[var(--text-body)]">
                      {activeDeck.emptyStateBody}
                    </p>
                  </div>

                  <div className="relative z-10 pt-2">
                    <a
                      href={activeDeck.emptyActionHref}
                      target={
                        activeDeck.emptyActionExternal ? "_blank" : undefined
                      }
                      rel={
                        activeDeck.emptyActionExternal
                          ? "noopener noreferrer"
                          : undefined
                      }
                      className="group inline-flex items-center gap-2.5 rounded-full bg-[var(--cta-bg)] py-1 pr-1 pl-4 font-sans text-[12px] font-medium tracking-[-0.01em] text-[var(--cta-text)] transition-colors hover:bg-[var(--cta-bg-hover)]"
                    >
                      {activeDeck.emptyActionExternal && (
                        <GitHubIcon className="h-3.5 w-3.5" />
                      )}
                      <span>{activeDeck.emptyActionLabel}</span>
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--cta-badge-bg)] text-[var(--cta-badge-text)] transition-transform duration-200 group-hover:scale-105">
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </span>
                    </a>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Unclipped Full-Section Deal Flight Layer: Cards Physically Launch Out of Their 3D Tuck-Boxes Into the Full Deck Grid */}
      {effectiveDealStage === "dealing" && flyingCards.length > 0 && (
        <div
          aria-hidden="true"
          style={{ perspective: 1200 }}
          className="pointer-events-none absolute inset-0 z-30 overflow-visible"
        >
          {flyingCards.map((card) => {
            const cardDeck = DECK_BY_SUIT[card.project.suit];
            const cardTheme = SUIT_THEME[cardDeck.accentTone];
            const midX = card.startX + (card.landX - card.startX) * 0.28;
            const peakY = card.startY - 46;
            const launchTilt = card.landX >= card.startX ? -15 : 15;
            const isHeroLanding = card.landOpacity === 1;

            return (
              <motion.div
                key={`deal-${card.project.id}`}
                style={{
                  left: 0,
                  top: 0,
                  zIndex: card.zIndex,
                  transformStyle: "preserve-3d",
                }}
                initial={{
                  x: card.startX,
                  y: card.startY,
                  scale: 0.48,
                  rotate: launchTilt * 0.6,
                  rotateY: 165,
                  opacity: 0,
                }}
                animate={{
                  x: [card.startX, midX, card.landX],
                  y: [card.startY, peakY, card.landY],
                  scale: [0.48, 0.84, card.landScale],
                  rotate: [launchTilt * 0.6, launchTilt, card.landRotate],
                  rotateY: [165, 55, 0],
                  opacity: [0, 1, card.landOpacity],
                }}
                transition={{
                  duration: 0.7,
                  delay: card.delay,
                  times: [0, 0.28, 1],
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="absolute will-change-transform"
              >
                <div
                  className={`flex aspect-[5/7] w-[144px] -translate-x-1/2 -translate-y-1/2 flex-col justify-between overflow-hidden rounded-[13px] border border-[#1E2952]/14 p-3 text-left dark:border-black/15 sm:w-[162px] sm:p-3.5 xl:w-[172px] ${
                    isHeroLanding
                      ? "bg-white shadow-[-8px_0_20px_rgba(59,82,168,0.12),0_18px_36px_-10px_rgba(37,60,130,0.24)] ring-1 ring-white/80 dark:bg-[#ECE8E0] dark:shadow-[-12px_0_26px_rgba(0,0,0,0.34),0_20px_42px_rgba(0,0,0,0.52)] dark:ring-white/50"
                      : "bg-[#F5F7FC] shadow-[0_14px_26px_-10px_rgba(37,60,130,0.18)] dark:bg-[#DCD8CF] dark:shadow-[0_16px_34px_rgba(0,0,0,0.44)]"
                  }`}
                >
                  <div
                    className={`flex flex-col items-center self-start leading-none ${cardTheme.cardInkClass}`}
                  >
                    <span className="font-serif text-[20px] font-bold leading-none sm:text-[22px]">
                      {card.rank}
                    </span>
                    <SuitGlyph
                      suit={card.project.suit}
                      solid
                      className="mt-0.5 h-3.5 w-3.5"
                    />
                  </div>

                  <div className="flex flex-col items-center px-1 text-center">
                    <SuitGlyph
                      suit={card.project.suit}
                      solid
                      className={`h-10 w-10 sm:h-11 sm:w-11 ${cardTheme.cardInkClass}`}
                    />
                    <span className="mt-3 line-clamp-2 font-mono text-[8.5px] font-medium uppercase tracking-[0.14em] text-[#18181B]/78 sm:text-[9px]">
                      {shortCardTitle(card.project.title)}
                    </span>
                  </div>

                  <div
                    className={`flex rotate-180 flex-col items-center self-end leading-none ${cardTheme.cardInkClass}`}
                  >
                    <span className="font-serif text-[20px] font-bold leading-none sm:text-[22px]">
                      {card.rank}
                    </span>
                    <SuitGlyph
                      suit={card.project.suit}
                      solid
                      className="mt-0.5 h-3.5 w-3.5"
                    />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}
