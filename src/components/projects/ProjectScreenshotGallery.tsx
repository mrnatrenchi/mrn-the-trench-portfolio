"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import type { ProjectPreviewSlide } from "@/data/portfolio";

export interface ProjectScreenshotGalleryProps {
  projectTitle: string;
  slides: readonly ProjectPreviewSlide[];
  variant?: "compact" | "expanded";
}

/**
 * Full-frame (zero-crop `object-contain`) multi-screenshot gallery for real
 * project captures, with feature switcher controls and a full-screen lightbox.
 */
export function ProjectScreenshotGallery({
  projectTitle,
  slides,
  variant = "compact",
}: ProjectScreenshotGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const count = slides.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;
  const current = slides[safeIndex];
  const isExpanded = variant === "expanded";

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxOpen(false);
      } else if (e.key === "ArrowRight" && count > 1) {
        setActiveIndex((i) => (i + 1) % count);
      } else if (e.key === "ArrowLeft" && count > 1) {
        setActiveIndex((i) => (i - 1 + count) % count);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, count]);

  if (!current) return null;

  const stepPrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIndex((i) => (i - 1 + count) % count);
  };

  const stepNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIndex((i) => (i + 1) % count);
  };

  return (
    <>
      <div className="group/gallery relative flex h-full w-full overflow-hidden bg-[#0B101B]">
        {/* Full Edge-to-Edge Screenshot Viewport (Exact 1366:820 Match — Zero Bars, Zero Crop) */}
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label={`Open full-screen view of ${projectTitle}: ${current.label}`}
          className="relative flex h-full w-full cursor-zoom-in items-center justify-center overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent-cyan)]"
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={current.src}
              src={current.src}
              alt={`${projectTitle} — ${current.label}`}
              initial={{ opacity: 0.25 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0.25 }}
              transition={{ duration: 0.18 }}
              draggable={false}
              className="h-full w-full object-cover object-top"
            />
          </AnimatePresence>

          {/* Subtle Expand Hint Pill (Top-Right) */}
          <span className="pointer-events-none absolute top-2.5 right-2.5 z-20 inline-flex items-center gap-1 rounded-full border border-white/22 bg-black/72 px-2.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-white opacity-0 backdrop-blur-md transition-opacity duration-200 group-hover/gallery:opacity-100">
            <Maximize2 className="h-2.5 w-2.5" aria-hidden="true" />
            <span>Full</span>
          </span>
        </button>

        {/* Left / Right Feature Switcher Arrows */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={stepPrev}
              aria-label={`Previous ${projectTitle} feature screenshot`}
              className="absolute top-1/2 left-2.5 z-20 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/22 bg-black/72 text-white backdrop-blur-md transition-all hover:border-white/50 hover:bg-black/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)]"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={stepNext}
              aria-label={`Next ${projectTitle} feature screenshot`}
              className="absolute top-1/2 right-2.5 z-20 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/22 bg-black/72 text-white backdrop-blur-md transition-all hover:border-white/50 hover:bg-black/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)]"
            >
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </>
        )}

        {/* Compact Floating Bottom-Center Feature Pill & Dot Switcher (Zero Pillarboxing) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-2 z-20 flex justify-center px-3">
          <div
            className={`pointer-events-auto inline-flex max-w-full items-center gap-2.5 rounded-full border border-white/18 bg-[#0B101B]/82 shadow-[0_8px_20px_rgba(0,0,0,0.45)] backdrop-blur-md ${
              isExpanded ? "px-3.5 py-1.5" : "px-3 py-1"
            }`}
          >
            <p
              className={`truncate font-mono uppercase tracking-[0.09em] text-white/90 ${
                isExpanded ? "text-[10px]" : "text-[8.5px]"
              }`}
            >
              <span className="tabular-clock text-[#38BDF8]">
                {safeIndex + 1}/{count}
              </span>
              <span className="mx-1.5 text-white/35">·</span>
              <span>{current.label}</span>
            </p>

            {count > 1 && (
              <div
                className="flex shrink-0 items-center gap-1.5"
                role="tablist"
                aria-label={`${projectTitle} feature screenshots`}
              >
                {slides.map((slide, idx) => (
                  <button
                    key={slide.src}
                    type="button"
                    role="tab"
                    aria-selected={idx === safeIndex}
                    aria-label={`View ${slide.label}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveIndex(idx);
                    }}
                    className={`h-1.5 cursor-pointer rounded-full transition-all duration-200 ${
                      idx === safeIndex
                        ? "w-4 bg-[#38BDF8]"
                        : "w-1.5 bg-white/35 hover:bg-white/65"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Full-Screen High-Resolution Screenshot Lightbox (Portaled to document.body) */}
      {lightboxOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${projectTitle} full screenshot viewer`}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/88 p-4 backdrop-blur-md sm:p-6"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92vh] w-full max-w-[1160px] flex-col overflow-hidden rounded-[20px] border border-white/15 bg-[#0B101B] shadow-[0_32px_90px_rgba(0,0,0,0.9)]"
            >
              {/* Lightbox Header */}
              <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
                <div className="min-w-0">
                  <p className="truncate font-display text-[14px] font-semibold text-white sm:text-[15px]">
                    {projectTitle}
                  </p>
                  <p className="truncate font-mono text-[10px] uppercase tracking-[0.12em] text-white/65">
                    <span className="tabular-clock text-[#38BDF8]">
                      {safeIndex + 1} / {count}
                    </span>
                    <span className="mx-1.5 text-white/30">·</span>
                    <span>{current.label}</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close full screenshot view"
                  className="flex h-8.5 w-8.5 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition-colors hover:border-white/35 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Full-Resolution Uncropped Screenshot */}
              <div className="relative flex min-h-0 flex-1 items-center justify-center bg-[#060911] p-3 sm:p-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={current.src}
                  alt={`${projectTitle} — ${current.label}`}
                  className="max-h-[68vh] w-auto max-w-full rounded-[10px] object-contain shadow-[0_18px_50px_rgba(0,0,0,0.75)] ring-1 ring-white/10"
                />

                {count > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={stepPrev}
                      aria-label="Previous screenshot"
                      className="absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/75 text-white transition-colors hover:border-white/50 hover:bg-black"
                    >
                      <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={stepNext}
                      aria-label="Next screenshot"
                      className="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/75 text-white transition-colors hover:border-white/50 hover:bg-black"
                    >
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>

              {/* Thumbnail Feature Strip */}
              {count > 1 && (
                <div className="flex items-center justify-center gap-2 overflow-x-auto border-t border-white/10 bg-[#0B101B] px-4 py-3">
                  {slides.map((slide, idx) => (
                    <button
                      key={slide.src}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`group flex shrink-0 cursor-pointer items-center gap-2 rounded-[10px] border px-2 py-1.5 text-left transition-all ${
                        idx === safeIndex
                          ? "border-[#38BDF8] bg-[#38BDF8]/12 text-white"
                          : "border-white/10 bg-white/[0.03] text-white/65 hover:border-white/25 hover:text-white"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={slide.src}
                        alt=""
                        aria-hidden="true"
                        className="h-8 w-12 rounded-[4px] object-cover object-top"
                      />
                      <span className="max-w-[130px] truncate font-mono text-[9.5px] uppercase tracking-[0.08em]">
                        {slide.label}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
