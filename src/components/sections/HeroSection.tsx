"use client";

import { useRef, type RefObject } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, Download, Star } from "lucide-react";
import { HERO_CONTENT, PROFILE } from "@/data/portfolio";
import { ArmillarySphereCanvas } from "@/components/canvas/ArmillarySphereCanvas";
import { TechLogo } from "@/components/icons/TechLogos";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export interface HeroSectionProps {
  armillarySlotRef: RefObject<HTMLDivElement | null>;
  revealProgress: number;
  sphereVisible: boolean;
  handoffTimeSec: number;
}

const HERO_FOCUS_STARS = [
  "Software",
  "Embedded Systems",
  "Computer Vision",
  "IoT",
  "Hardware–Software",
] as const;

const HERO_FEATURED_STACK = [
  { name: "Python", caption: "Backend & AI" },
  { name: "C / C++", caption: "Systems & MCU" },
  { name: "Flask", caption: "Web Framework" },
  { name: "OpenCV", caption: "Computer Vision" },
  { name: "ESP8266", caption: "Wi-Fi SoC" },
  { name: "PostgreSQL", caption: "Relational DB" },
] as const;

export function HeroSection({
  armillarySlotRef,
  revealProgress,
  sphereVisible,
  handoffTimeSec,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    mass: 0.3,
  });

  // Scroll-driven armillary expansion & soft fade behind the hero text
  const logoScale = useTransform(smoothScroll, [0, 0.55, 1], [1, 3.1, 4.0]);
  const logoY = useTransform(smoothScroll, [0, 0.65, 1], [0, 175, 265]);
  const logoOpacity = useTransform(
    smoothScroll,
    [0, 0.22, 0.58, 0.92],
    [1, 0.42, 0.14, 0]
  );

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative flex min-h-[calc(100svh-4rem)] flex-col pt-2 pb-5 sm:pt-3 sm:pb-6 lg:h-[calc(100svh-4rem)] lg:min-h-[480px] lg:pb-6"
    >
      {/* Centered Hero Core — vertically balanced above the bottom tech strip */}
      <div className="relative mx-auto my-auto flex w-full max-w-[1120px] flex-col items-center px-5 text-center sm:px-8">
        {/* Compacted, Strictly Center-Aligned Identity Lockup (Clock + THE TRENCH + Marian Mindoro) */}
        <div className="-mt-4 mb-6 flex flex-col items-center sm:-mt-7 sm:mb-8">
          {/* Resting Anchor for Pre-Intro Match-Cut (z-0 so expanding clock glides behind text on scroll) */}
          <div
            id="hero-armillary-slot"
            ref={armillarySlotRef}
            className="pointer-events-none relative z-0 -mb-1 h-[66px] w-[66px] sm:-mb-1.5 sm:h-[74px] sm:w-[74px]"
          >
            <motion.div
              style={
                reducedMotion
                  ? undefined
                  : {
                      scale: logoScale,
                      y: logoY,
                      opacity: logoOpacity,
                    }
              }
              className="h-full w-full origin-center will-change-transform"
            >
              <ArmillarySphereCanvas
                visible={sphereVisible}
                handoffTimeSec={handoffTimeSec}
              />
            </motion.div>
          </div>

          <div
            style={{
              opacity: revealProgress,
              transform: `translate3d(0, ${(1 - revealProgress) * 10}px, 0)`,
            }}
            className="relative z-10 flex flex-col items-center gap-0.5 text-center"
          >
            <p className="type-eyebrow pl-[0.14em] text-center !text-[10px] leading-none">
              {HERO_CONTENT.eyebrow}
            </p>
            <p className="text-center font-display text-[17px] font-medium leading-tight tracking-[-0.015em] text-[var(--text-secondary)] sm:text-[18.5px]">
              {HERO_CONTENT.headline}
            </p>
          </div>
        </div>

        {/* Foreground Banner Headline, Bio, Stars & CTA Block (z-10) */}
        <div
          style={{
            opacity: revealProgress,
            transform: `translate3d(0, ${(1 - revealProgress) * 14}px, 0)`,
          }}
          className="relative z-10 flex w-full flex-col items-center"
        >
          {/* Commanding 2-Line Editorial Headline */}
          <h1 className="mb-2.5 max-w-[1060px] font-display text-[clamp(1.75rem,min(3.85vw,5.1vh),3.4rem)] font-bold leading-[1.07] tracking-[-0.036em] text-[var(--text-primary)]">
            <span className="sm:whitespace-nowrap">
              Building at the intersection of software,
            </span>{" "}
            <br className="hidden sm:inline" />
            <span className="sm:whitespace-nowrap">
              hardware, and intelligent technology.
            </span>
          </h1>

          {/* Concise Centered 3-Line Intro Copy */}
          <p className="mx-auto mb-3 max-w-[66ch] text-balance font-sans text-[12.5px] leading-[1.54] text-[var(--text-body)] sm:max-w-[68ch] sm:text-[13.5px]">
            I&apos;m a fourth-year BS Computer Engineering student at Batangas
            State University – The National Engineering University, exploring
            software development, embedded systems, computer vision, IoT, and
            hardware–software solutions.
          </p>

          {/* 5-Star Focus Strip (Dark + Light Mode) */}
          <div
            aria-label="Core engineering disciplines"
            className="mb-3.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 sm:gap-x-5"
          >
            {HERO_FOCUS_STARS.map((label) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 font-sans text-[11px] font-medium tracking-[-0.01em] text-[var(--text-secondary)] sm:text-[11.5px]"
              >
                <Star
                  className="h-3 w-3 shrink-0 fill-[#F59E0B] text-[#F59E0B]"
                  aria-hidden="true"
                />
                <span>{label}</span>
              </span>
            ))}
          </div>

          {/* Compact 3-Part Action & Role Strip */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <a
              href="#projects"
              onClick={() => {
                window.dispatchEvent(new CustomEvent("mrn:deal-projects"));
              }}
              className="group inline-flex items-center gap-2.5 rounded-full bg-[var(--cta-bg)] py-1 pr-1 pl-4 font-sans text-[12px] font-medium tracking-[-0.01em] text-[var(--cta-text)] transition-colors hover:bg-[var(--cta-bg-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)]"
            >
              <span>Explore My Projects</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--cta-badge-bg)] text-[var(--cta-badge-text)] transition-transform duration-200 group-hover:scale-105">
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </span>
            </a>

            <a
              href={PROFILE.resumeUrl ?? "/resume/Marian-Mindoro-Resume.pdf"}
              download="Marian-Mindoro-Resume.pdf"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--hairline-hover)] bg-[var(--surface-card)]/75 px-4 py-1.5 font-sans text-[12px] font-medium tracking-[-0.01em] text-[var(--text-primary)] backdrop-blur-sm transition-colors hover:border-[var(--text-secondary)]/50 hover:bg-[var(--surface-card)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-violet)]"
            >
              <Download
                className="h-3 w-3 text-[var(--text-secondary)]"
                aria-hidden="true"
              />
              <span>Download Résumé</span>
            </a>

            <div className="hidden text-left sm:block sm:pl-0.5">
              <p className="font-display text-[11px] font-semibold leading-tight tracking-[-0.01em] text-[var(--text-primary)]">
                Computer Engineering Student
              </p>
              <p className="mt-0.5 font-sans text-[10px] leading-tight text-[var(--text-muted)]">
                Aspiring Software &amp; Embedded Systems Developer
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Borderless Tech Strip — Symmetrically Centered & Always Fit Above the Fold */}
      <div
        style={{ opacity: revealProgress }}
        className="relative z-10 mt-3 w-full px-4 sm:mt-4 sm:px-6 lg:px-20"
      >
        <div className="mx-auto w-full max-w-[1120px]">
          <div className="mb-2.5 flex items-center justify-center gap-4 sm:mb-3">
            <span
              aria-hidden="true"
              className="hidden h-px flex-1 bg-gradient-to-r from-transparent to-[var(--hairline)] sm:block"
            />
            <p className="text-center font-sans text-[11px] tracking-[0.01em] text-[var(--text-muted)]">
              Engineered across software, embedded hardware, computer vision &amp; data systems
            </p>
            <span
              aria-hidden="true"
              className="hidden h-px flex-1 bg-gradient-to-l from-transparent to-[var(--hairline)] sm:block"
            />
          </div>

          <div className="flex min-h-[34px] w-full flex-wrap items-center justify-center gap-x-7 gap-y-2.5 sm:gap-x-8 lg:flex-nowrap lg:justify-between lg:gap-x-6 xl:gap-x-8">
            {HERO_FEATURED_STACK.map((tech) => (
              <div
                key={tech.name}
                className="group flex shrink-0 items-center gap-2.5 text-left"
              >
                <TechLogo
                  name={tech.name}
                  className="h-6 w-6 shrink-0 text-[var(--text-primary)] transition-transform duration-200 group-hover:scale-110 sm:h-[25px] sm:w-[25px]"
                />
                <div>
                  <p className="whitespace-nowrap font-sans text-[12.5px] font-semibold leading-tight tracking-[-0.015em] text-[var(--text-primary)]">
                    {tech.name}
                  </p>
                  <p className="mt-0.5 whitespace-nowrap font-sans text-[10px] leading-tight text-[var(--text-muted)]">
                    {tech.caption}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
