"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Camera } from "lucide-react";
import {
  EXPERIENCE_GROUPS,
  EXPERIENCE_HEADER,
  type ExperienceEntry,
} from "@/data/portfolio";

/** Resting tilt / offset for each depth in the Instagram Instants squircle stack (0 = front). */
const PILE_ROTATE = [0, 6, -5, 8];
const PILE_X = [0, 7, -5, 9];
const PILE_Y = [0, 3, 5, 7];

const IG_SQUIRCLE_CLIP_ID = "ig-instant-squircle";
const IG_SQUIRCLE_PATH_NORM =
  "M 0.5 0 C 0.86 0 1 0.14 1 0.5 C 1 0.86 0.86 1 0.5 1 C 0.14 1 0 0.86 0 0.5 C 0 0.14 0.14 0 0.5 0 Z";
const IG_SQUIRCLE_RIM_100 =
  "M 50 0.8 C 85.4 0.8 99.2 14.6 99.2 50 C 99.2 85.4 85.4 99.2 50 99.2 C 14.6 99.2 0.8 85.4 0.8 50 C 0.8 14.6 14.6 0.8 50 0.8 Z";

const GROUP_LEFT_LABELS: Record<string, { title: string; subtitle: string }> = {
  "academic-organizational": {
    title: "Campus & Orgs",
    subtitle: "Undergraduate · BSU",
  },
  "industry-experience": {
    title: "Industry Track",
    subtitle: "Upcoming · OJT",
  },
};

/**
 * Instagram "Instants"-style full-bleed squircle photo stack: borderless
 * superellipse photo bubbles with a subtle peeking stack behind. Tapping pops
 * and cycles straight to the next instant photo.
 */
function InstantPhotoStack({ entry }: { entry: ExperienceEntry }) {
  const stories = entry.stories ?? [];
  const total = stories.length;
  const [state, setState] = useState<{ top: number; flippedId: string | null }>(
    { top: 0, flippedId: null }
  );

  if (total === 0) return null;

  const flipNext = () => {
    if (total <= 1) return;
    setState((prev) => ({
      top: (prev.top + 1) % total,
      flippedId: stories[prev.top].id,
    }));
  };

  const activeSlide = stories[state.top];

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={flipNext}
        aria-label={`${entry.title} photos — showing ${state.top + 1} of ${total}. Tap for next photo.`}
        className="group/pile relative h-[156px] w-[156px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-cyan)] sm:h-[168px] sm:w-[168px]"
      >
        {stories.map((slide, idx) => {
          const depth = (idx - state.top + total) % total;
          const visibleDepth = Math.min(depth, PILE_ROTATE.length - 1);
          const restRotate = PILE_ROTATE[visibleDepth];
          const restX = PILE_X[visibleDepth];
          const restY = PILE_Y[visibleDepth];
          const restScale = depth === 0 ? 1 : Math.max(0.84, 1 - visibleDepth * 0.065);
          const restOpacity = depth === 0 ? 1 : depth === 1 ? 0.62 : depth === 2 ? 0.34 : 0.16;
          const zIndex = total - depth;
          const justFlipped =
            slide.id === state.flippedId && depth === total - 1;

          return (
            <motion.div
              key={slide.id}
              initial={false}
              animate={
                justFlipped
                  ? {
                      x: [0, 84, restX],
                      y: [0, -8, restY],
                      rotate: [0, 12, restRotate],
                      zIndex: [total + 1, total + 1, zIndex],
                      scale: [1, 0.96, restScale],
                      opacity: [1, 0.92, restOpacity],
                    }
                  : {
                      x: restX,
                      y: restY,
                      rotate: restRotate,
                      zIndex,
                      scale: restScale,
                      opacity: restOpacity,
                    }
              }
              transition={
                justFlipped
                  ? {
                      duration: 0.52,
                      times: [0, 0.42, 1],
                      ease: [0.22, 1, 0.36, 1],
                    }
                  : { type: "spring", stiffness: 280, damping: 24 }
              }
              style={{ zIndex }}
              className={`absolute inset-0 transition-[filter] duration-300 ${
                depth === 0
                  ? "drop-shadow-[0_10px_20px_rgba(15,23,42,0.28)] group-hover/pile:drop-shadow-[0_14px_26px_rgba(15,23,42,0.38)] dark:drop-shadow-[0_12px_24px_rgba(0,0,0,0.68)] dark:group-hover/pile:drop-shadow-[0_16px_30px_rgba(0,0,0,0.82)]"
                  : "drop-shadow-[0_6px_14px_rgba(15,23,42,0.18)] dark:drop-shadow-[0_8px_16px_rgba(0,0,0,0.5)]"
              }`}
            >
              {/* Borderless Full-Bleed Superellipse Squircle Photo */}
              <div
                style={{ clipPath: `url(#${IG_SQUIRCLE_CLIP_ID})` }}
                className="relative h-full w-full overflow-hidden bg-[#141824]"
              >
                {slide.image ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={slide.image}
                    alt={`${entry.title} — ${slide.momentLabel}`}
                    draggable={false}
                    style={{
                      objectPosition: slide.imagePosition ?? "50% 22%",
                      ...(slide.imageScale
                        ? {
                            transform: `scale(${slide.imageScale})`,
                            transformOrigin: slide.imagePosition ?? "50% 22%",
                          }
                        : undefined),
                    }}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    style={{
                      background:
                        idx % 2 === 0
                          ? "radial-gradient(80% 70% at 30% 25%, rgba(56,189,248,0.32), transparent 70%), radial-gradient(70% 70% at 80% 85%, rgba(139,92,246,0.34), transparent 72%), #141824"
                          : "radial-gradient(80% 70% at 70% 25%, rgba(139,92,246,0.32), transparent 70%), radial-gradient(70% 70% at 20% 85%, rgba(56,189,248,0.3), transparent 72%), #141824",
                    }}
                    className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-3 text-center"
                  >
                    <Camera
                      className="h-4 w-4 text-white/75"
                      aria-hidden="true"
                    />
                    <span className="rounded-full border border-white/22 bg-white/10 px-2.5 py-0.5 font-mono text-[8.5px] font-medium uppercase tracking-[0.16em] text-white backdrop-blur-sm">
                      Soon
                    </span>
                    <span className="font-sans text-[9px] leading-tight text-white/65">
                      Next year&apos;s moments
                    </span>
                  </div>
                )}

                {/* Subtle glass specular sheen across top-left curve */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.16)_0%,transparent_40%)]"
                />
              </div>

              {/* Crisp Anti-Aliased Hairline Squircle Contour */}
              <svg
                viewBox="0 0 100 100"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <path
                  d={IG_SQUIRCLE_RIM_100}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.35"
                  className="text-black/14 dark:text-white/18"
                />
              </svg>
            </motion.div>
          );
        })}
      </button>

      {/* Subtle caption + progress dots cleanly beneath the squircle */}
      <div className="flex flex-col items-center gap-1">
        <span className="max-w-[164px] truncate font-mono text-[9px] tracking-[0.04em] text-[var(--text-secondary)]">
          {activeSlide.momentLabel}
        </span>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1" aria-hidden="true">
            {stories.map((slide, idx) => (
              <span
                key={slide.id}
                className={`h-1 rounded-full transition-all duration-300 ${
                  idx === state.top
                    ? "w-3 bg-[var(--accent-cyan)]"
                    : "w-1 bg-[var(--hairline-hover)]"
                }`}
              />
            ))}
          </div>
          {total > 1 && (
            <span className="font-mono text-[7.5px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Tap
            </span>
          )}
        </div>
      </div>

      <span className="sr-only" aria-live="polite">
        {activeSlide.caption}
      </span>
    </div>
  );
}

export function ExperienceSection() {
  return (
    <section id="experience" className="scroll-mt-16 py-12 md:py-16">
      {/* Shared SVG Superellipse ClipPath for Authentic Instagram Instants Squircle Photos */}
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0"
      >
        <defs>
          <clipPath id={IG_SQUIRCLE_CLIP_ID} clipPathUnits="objectBoundingBox">
            <path d={IG_SQUIRCLE_PATH_NORM} />
          </clipPath>
        </defs>
      </svg>

      <div className="section-shell">
        {/* Bold Two-Tone Editorial Headline (coherent with Hero, About Me & Education) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <h2 className="font-display text-[clamp(1.7rem,2.9vw,2.35rem)] font-bold leading-[1.09] tracking-[-0.035em] text-[var(--text-primary)]">
            <span>Learning beyond </span>
            <span className="text-[#56649B] dark:text-[#9AA8D6]">
              the classroom.
            </span>
          </h2>
          <p className="mt-2.5 max-w-[58ch] font-sans text-[13px] leading-[1.56] text-[var(--text-body)] sm:text-[13.5px]">
            {EXPERIENCE_HEADER.subtitle}
          </p>
        </motion.div>

        {/* Unified 3-Column Vertical Timeline Spine (identical geometry & glass formula to Where I study) */}
        <div className="mt-5 md:mt-5">
          {/* Row 0 (Desktop): Future Dashed Lead-in matching Education's "TO UNFOLD" */}
          <div className="hidden md:grid md:grid-cols-[148px_36px_1fr] lg:grid-cols-[164px_44px_1fr]">
            <div aria-hidden="true" />
            <div className="flex justify-center" aria-hidden="true">
              <span className="h-[28px] border-l border-dashed border-[var(--hairline-hover)] [mask-image:linear-gradient(to_bottom,transparent_0%,black_45%,black_100%)]" />
            </div>
            <div className="flex items-end pb-1.5">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#56649B]/85 dark:text-[#9AA8D6]/85">
                To unfold
              </p>
            </div>
          </div>

          {EXPERIENCE_GROUPS.map((group, groupIndex) => {
            const isLastGroup = groupIndex === EXPERIENCE_GROUPS.length - 1;
            const isIndustry = group.id === "industry-experience";
            const leftMeta = GROUP_LEFT_LABELS[group.id] ?? {
              title: group.categoryLabel,
              subtitle: group.timeframeLabel,
            };

            return (
              <motion.div
                key={group.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.14 }}
                transition={{
                  duration: 0.55,
                  delay: groupIndex * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group/milestone grid grid-cols-1 md:grid-cols-[148px_36px_1fr] lg:grid-cols-[164px_44px_1fr]"
              >
                {/* Mobile Compact Milestone Header (< md) */}
                <div
                  className={`flex items-center gap-2.5 md:hidden ${
                    groupIndex > 0 ? "mt-6 mb-3" : "mb-3"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-2.5 w-2.5 rounded-full bg-[#CBD5E1] shadow-[0_0_0_4px_rgba(148,163,184,0.16)] transition-all duration-300 dark:bg-[#3F4658] dark:shadow-[0_0_0_4px_rgba(148,163,184,0.12)] ${
                      isIndustry
                        ? "group-hover/milestone:bg-[#10B981] group-hover/milestone:shadow-[0_0_0_4px_rgba(16,185,129,0.22),0_0_12px_rgba(16,185,129,0.45)] dark:group-hover/milestone:bg-[#10B981] dark:group-hover/milestone:shadow-[0_0_0_4px_rgba(16,185,129,0.22),0_0_12px_rgba(16,185,129,0.45)] group-focus-within/milestone:bg-[#10B981] group-focus-within/milestone:shadow-[0_0_0_4px_rgba(16,185,129,0.22),0_0_12px_rgba(16,185,129,0.45)] dark:group-focus-within/milestone:bg-[#10B981] dark:group-focus-within/milestone:shadow-[0_0_0_4px_rgba(16,185,129,0.22),0_0_12px_rgba(16,185,129,0.45)]"
                        : "group-hover/milestone:bg-[var(--accent-cyan)] group-hover/milestone:shadow-[0_0_0_4px_rgba(56,189,248,0.22),0_0_12px_rgba(56,189,248,0.45)] dark:group-hover/milestone:bg-[var(--accent-cyan)] dark:group-hover/milestone:shadow-[0_0_0_4px_rgba(56,189,248,0.22),0_0_12px_rgba(56,189,248,0.45)] group-focus-within/milestone:bg-[var(--accent-cyan)] group-focus-within/milestone:shadow-[0_0_0_4px_rgba(56,189,248,0.22),0_0_12px_rgba(56,189,248,0.45)] dark:group-focus-within/milestone:bg-[var(--accent-cyan)] dark:group-focus-within/milestone:shadow-[0_0_0_4px_rgba(56,189,248,0.22),0_0_12px_rgba(56,189,248,0.45)]"
                    }`}
                  />
                  <div>
                    <p className="font-display text-[14px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                      {leftMeta.title}
                    </p>
                    <p className="font-sans text-[12px] text-[var(--text-muted)]">
                      {leftMeta.subtitle}
                    </p>
                  </div>
                </div>

                {/* Desktop Left Period Metadata */}
                <div
                  className={`hidden pr-4 md:block ${
                    groupIndex > 0 ? "pt-6" : "pt-0.5"
                  }`}
                >
                  <p className="font-display text-[14px] font-semibold leading-snug tracking-[-0.015em] text-[var(--text-primary)]">
                    {leftMeta.title}
                  </p>
                  <p className="mt-0.5 font-sans text-[12px] leading-snug text-[var(--text-muted)]">
                    {leftMeta.subtitle}
                  </p>
                </div>

                {/* Desktop Center Vertical Milestone Dot + Continuous Hairline */}
                <div
                  className="hidden flex-col items-center md:flex"
                  aria-hidden="true"
                >
                  {groupIndex > 0 && (
                    <span className="h-[26px] w-px bg-[var(--hairline)]" />
                  )}
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full bg-[#CBD5E1] shadow-[0_0_0_4px_rgba(148,163,184,0.16)] transition-all duration-300 dark:bg-[#3F4658] dark:shadow-[0_0_0_4px_rgba(148,163,184,0.12)] group-hover/milestone:scale-110 group-focus-within/milestone:scale-110 ${
                      groupIndex === 0 ? "mt-[5px]" : ""
                    } ${
                      isIndustry
                        ? "group-hover/milestone:bg-[#10B981] group-hover/milestone:shadow-[0_0_0_5px_rgba(16,185,129,0.2),0_0_16px_rgba(16,185,129,0.5)] dark:group-hover/milestone:bg-[#10B981] dark:group-hover/milestone:shadow-[0_0_0_5px_rgba(16,185,129,0.2),0_0_16px_rgba(16,185,129,0.5)] group-focus-within/milestone:bg-[#10B981] group-focus-within/milestone:shadow-[0_0_0_5px_rgba(16,185,129,0.2),0_0_16px_rgba(16,185,129,0.5)] dark:group-focus-within/milestone:bg-[#10B981] dark:group-focus-within/milestone:shadow-[0_0_0_5px_rgba(16,185,129,0.2),0_0_16px_rgba(16,185,129,0.5)]"
                        : "group-hover/milestone:bg-[var(--accent-cyan)] group-hover/milestone:shadow-[0_0_0_5px_rgba(56,189,248,0.2),0_0_16px_rgba(56,189,248,0.55)] dark:group-hover/milestone:bg-[var(--accent-cyan)] dark:group-hover/milestone:shadow-[0_0_0_5px_rgba(56,189,248,0.2),0_0_16px_rgba(56,189,248,0.55)] group-focus-within/milestone:bg-[var(--accent-cyan)] group-focus-within/milestone:shadow-[0_0_0_5px_rgba(56,189,248,0.2),0_0_16px_rgba(56,189,248,0.55)] dark:group-focus-within/milestone:bg-[var(--accent-cyan)] dark:group-focus-within/milestone:shadow-[0_0_0_5px_rgba(56,189,248,0.2),0_0_16px_rgba(56,189,248,0.55)]"
                    }`}
                  />
                  <span
                    className={`mt-2 w-px flex-1 ${
                      isLastGroup
                        ? "min-h-[120px] bg-gradient-to-b from-[var(--hairline-hover)] via-[var(--hairline)] to-transparent"
                        : "min-h-[120px] bg-[var(--hairline)]"
                    }`}
                  />
                </div>

                {/* Desktop & Mobile Right Architectural Translucent Glass Dossier */}
                <div className={groupIndex > 0 ? "md:pt-5" : ""}>
                  <div className="relative overflow-hidden rounded-[18px] border border-[var(--hairline)] bg-white/65 px-5 py-1 backdrop-blur-[10px] shadow-[0_20px_50px_-24px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.85)] transition-colors duration-300 group-hover/milestone:border-[var(--hairline-hover)] dark:bg-white/[0.022] dark:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.06)] sm:px-7">
                    {/* Whisper-thin top architectural specular sheen */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent dark:via-white/18"
                    />

                    <div className="divide-y divide-[var(--hairline)]">
                      {group.entries.map((entry) => {
                        const hasStories = Boolean(
                          entry.stories && entry.stories.length > 0
                        );

                        return (
                          <article
                            key={entry.id}
                            className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:py-5"
                          >
                            {/* Left Narrative Column */}
                            <div className="min-w-0 flex-1">
                              {hasStories && entry.tag && (
                                <p className="mb-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#56649B] dark:text-[#9AA8D6]">
                                  {entry.tag}
                                </p>
                              )}

                              <div className="flex flex-wrap items-center gap-2.5">
                                <h3 className="font-display text-[17px] font-semibold leading-snug tracking-[-0.02em] text-[var(--text-primary)] sm:text-[18.5px]">
                                  {entry.title}
                                </h3>
                                {!hasStories && entry.tag && (
                                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#059669] dark:text-[#6EE7B7]">
                                    <span
                                      aria-hidden="true"
                                      className="h-1.5 w-1.5 rounded-full bg-[#10B981]"
                                    />
                                    {entry.tag}
                                  </span>
                                )}
                              </div>

                              <p className="mt-1.5 max-w-[54ch] font-sans text-[13px] leading-[1.58] text-[var(--text-body)]">
                                {entry.description}
                              </p>

                              {entry.highlights &&
                                entry.highlights.length > 0 && (
                                  <div className="mt-3.5 flex flex-wrap gap-2">
                                    {entry.highlights.map((highlight) => (
                                      <span
                                        key={highlight}
                                        className="rounded-full border border-[var(--hairline)] bg-white/70 px-3 py-1 font-sans text-[11.5px] text-[var(--text-secondary)] dark:bg-white/[0.025]"
                                      >
                                        {highlight}
                                      </span>
                                    ))}
                                  </div>
                                )}
                            </div>

                            {/* Right: Always-visible clickable Instants photo pile */}
                            {hasStories && (
                              <div className="flex shrink-0 justify-center pr-2 sm:pr-3">
                                <InstantPhotoStack entry={entry} />
                              </div>
                            )}
                          </article>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
