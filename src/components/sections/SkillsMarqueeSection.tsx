"use client";

import { useState, type CSSProperties } from "react";
import { motion } from "framer-motion";
import {
  SKILL_MARQUEE_ROWS,
  SKILLS_FOOTNOTE,
  SKILLS_HEADER,
} from "@/data/portfolio";
import { TechLogo } from "@/components/icons/TechLogos";

const ROW_DISPLAY_LABELS: Record<string, string> = {
  "languages-web": "Languages & web",
  "data-databases": "Data & databases",
  "hardware-cv-ai-tools": "Hardware, CV, AI & tools",
};

const DISPLAY_TECH_NAMES: Record<string, string> = {
  "Visual Studio Code": "VS Code",
};

interface TechTint {
  /** Subtle ambient wash shown ONLY on hover or selection */
  glow: string;
  /** Soft border highlight shown ONLY on hover or selection */
  rim: string;
}

const TECH_TINTS: Record<string, TechTint> = {
  Python: { glow: "rgba(64, 132, 206, 0.24)", rim: "rgba(96, 165, 250, 0.34)" },
  "C / C++": { glow: "rgba(59, 130, 246, 0.24)", rim: "rgba(96, 165, 250, 0.34)" },
  JavaScript: { glow: "rgba(234, 179, 8, 0.22)", rim: "rgba(250, 204, 21, 0.34)" },
  HTML: { glow: "rgba(234, 88, 12, 0.24)", rim: "rgba(251, 146, 60, 0.34)" },
  CSS: { glow: "rgba(37, 150, 230, 0.24)", rim: "rgba(56, 189, 248, 0.34)" },
  Flask: { glow: "rgba(186, 204, 224, 0.2)", rim: "rgba(226, 232, 240, 0.3)" },
  PostgreSQL: { glow: "rgba(59, 130, 246, 0.24)", rim: "rgba(96, 165, 250, 0.34)" },
  SQL: { glow: "rgba(14, 165, 233, 0.24)", rim: "rgba(56, 189, 248, 0.34)" },
  "Apache Spark": { glow: "rgba(234, 88, 12, 0.24)", rim: "rgba(251, 146, 60, 0.34)" },
  "Hadoop (HDFS)": { glow: "rgba(217, 165, 32, 0.22)", rim: "rgba(251, 191, 36, 0.34)" },
  JSON: { glow: "rgba(217, 119, 6, 0.22)", rim: "rgba(251, 191, 36, 0.32)" },
  "Data Structures": { glow: "rgba(124, 58, 237, 0.24)", rim: "rgba(167, 139, 250, 0.34)" },
  ESP8266: { glow: "rgba(220, 38, 38, 0.24)", rim: "rgba(248, 113, 113, 0.34)" },
  Microcontrollers: { glow: "rgba(16, 185, 129, 0.22)", rim: "rgba(52, 211, 153, 0.34)" },
  Sensors: { glow: "rgba(99, 102, 241, 0.24)", rim: "rgba(129, 140, 248, 0.34)" },
  "IoT Integration": { glow: "rgba(14, 165, 233, 0.24)", rim: "rgba(56, 189, 248, 0.34)" },
  OpenCV: { glow: "rgba(16, 185, 129, 0.22)", rim: "rgba(96, 165, 250, 0.32)" },
  EasyOCR: { glow: "rgba(139, 92, 246, 0.24)", rim: "rgba(167, 139, 250, 0.34)" },
  Roboflow: { glow: "rgba(168, 85, 247, 0.26)", rim: "rgba(192, 132, 252, 0.36)" },
  Blynk: { glow: "rgba(34, 197, 94, 0.22)", rim: "rgba(74, 222, 128, 0.34)" },
  "Visual Studio Code": { glow: "rgba(14, 165, 233, 0.24)", rim: "rgba(56, 189, 248, 0.34)" },
  Git: { glow: "rgba(220, 68, 55, 0.24)", rim: "rgba(248, 113, 113, 0.34)" },
  GitHub: { glow: "rgba(186, 204, 224, 0.2)", rim: "rgba(226, 232, 240, 0.3)" },
};

const DEFAULT_TINT: TechTint = {
  glow: "rgba(56, 189, 248, 0.22)",
  rim: "rgba(56, 189, 248, 0.32)",
};

export function SkillsMarqueeSection() {
  const [selectedTech, setSelectedTech] = useState<string | null>(null);

  const handleSelectTech = (name: string) => {
    setSelectedTech((prev) => (prev === name ? null : name));
  };

  return (
    <section id="skills" className="scroll-mt-16 py-10 md:py-12">
      <div className="section-shell">
        {/* Centered Bold Two-Tone Editorial Header — tuned for single-screen fit */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mb-5 max-w-[680px] text-center sm:mb-6"
        >
          <h2 className="font-display text-[clamp(1.7rem,2.9vw,2.35rem)] font-bold leading-[1.09] tracking-[-0.035em] text-[var(--text-primary)]">
            <span className="block">Technologies I&apos;ve explored</span>
            <span className="block text-[#56649B] dark:text-[#9AA8D6]">
              and worked with.
            </span>
          </h2>
          <p className="mx-auto mt-2.5 max-w-[56ch] text-balance font-sans text-[13px] leading-[1.56] text-[var(--text-body)] sm:text-[13.5px]">
            {SKILLS_HEADER.subtitle}
          </p>
        </motion.div>

        {/* 3 Slow, Clean Infinite Marquee Rows — Smooth Glass Cards, Large Box-Free Logos, Hover/Select Glow Only */}
        <div className="space-y-3.5 sm:space-y-4">
          {SKILL_MARQUEE_ROWS.map((row, rowIndex) => {
            const trackClass =
              row.direction === "right"
                ? "marquee-animate-right"
                : "marquee-animate-left";
            // Calm, unhurried architectural drift
            const style = {
              "--marquee-duration": `${Math.round(row.durationSeconds * 1.9)}s`,
            } as CSSProperties;
            const displayCategory = ROW_DISPLAY_LABELS[row.id] ?? row.category;

            const renderItemChunk = (chunkKey: string, isDuplicate: boolean) => (
              <div
                key={chunkKey}
                aria-hidden={isDuplicate || undefined}
                className={`flex shrink-0 items-center gap-4 pr-4 sm:gap-5 sm:pr-5 ${
                  isDuplicate ? "marquee-duplicate" : "marquee-primary-chunk"
                }`}
              >
                {row.items.map((tech, itemIndex) => {
                  const bobDelay = `${((itemIndex * 0.45 + rowIndex * 0.75) % 4.0).toFixed(2)}s`;
                  const tint = TECH_TINTS[tech.name] ?? DEFAULT_TINT;
                  const displayName =
                    DISPLAY_TECH_NAMES[tech.name] ?? tech.name;
                  const isSelected = selectedTech === tech.name;

                  return (
                    <button
                      key={`${chunkKey}-${tech.name}`}
                      type="button"
                      tabIndex={isDuplicate ? -1 : 0}
                      aria-pressed={isSelected}
                      onClick={() => handleSelectTech(tech.name)}
                      style={{
                        animationDelay: bobDelay,
                        borderColor: isSelected ? tint.rim : undefined,
                      }}
                      className="pill-bob group relative flex min-w-[190px] shrink-0 cursor-pointer items-center gap-3 overflow-hidden rounded-[15px] border border-[var(--hairline)] bg-white/75 px-3.5 py-2.5 text-left shadow-[0_8px_22px_-16px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.88)] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--hairline-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)] dark:border-white/[0.08] dark:bg-white/[0.025] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] dark:hover:border-white/[0.18]"
                    >
                      {/* Subtle Brand Glow — strictly hidden at rest, blooms gently ONLY when pointed or selected */}
                      <span
                        aria-hidden="true"
                        style={{
                          background: `radial-gradient(64% 120% at 20% 50%, ${tint.glow} 0%, transparent 74%)`,
                        }}
                        className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                          isSelected
                            ? "opacity-65 dark:opacity-100"
                            : "opacity-0 group-hover:opacity-50 dark:group-hover:opacity-90"
                        }`}
                      />

                      {/* Whisper-thin tinted top edge sheen ONLY when pointed or selected */}
                      <span
                        aria-hidden="true"
                        style={{
                          background: `linear-gradient(90deg, transparent 6%, ${tint.rim} 32%, transparent 88%)`,
                        }}
                        className={`pointer-events-none absolute inset-x-0 top-0 h-px transition-opacity duration-300 ${
                          isSelected
                            ? "opacity-95"
                            : "opacity-0 group-hover:opacity-85"
                        }`}
                      />

                      {/* Large Unboxed Colored Logo */}
                      <TechLogo
                        name={tech.name}
                        className={`relative z-10 h-8 w-8 shrink-0 text-[var(--text-primary)] transition-transform duration-300 ${
                          isSelected
                            ? "scale-[1.06]"
                            : "group-hover:scale-[1.06]"
                        }`}
                      />

                      {/* Right Stacked Name & Caption */}
                      <div className="relative z-10 min-w-0 pr-1 text-left">
                        <p className="whitespace-nowrap font-display text-[13px] font-semibold leading-tight tracking-[-0.015em] text-[var(--text-primary)]">
                          {displayName}
                        </p>
                        <p className="mt-0.5 whitespace-nowrap font-sans text-[11px] leading-tight text-[var(--text-muted)]">
                          {tech.caption}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            );

            return (
              <div key={row.id}>
                {/* Centered Flanked Hairline Category Divider */}
                <div className="mb-2 flex items-center justify-center gap-4">
                  <span
                    aria-hidden="true"
                    className="h-px flex-1 bg-gradient-to-r from-transparent via-[var(--hairline)] to-[var(--hairline)]"
                  />
                  <div className="flex shrink-0 items-baseline gap-2">
                    <span className="font-display text-[12px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                      {displayCategory}
                    </span>
                    <span className="font-sans text-[11px] text-[var(--text-muted)]">
                      {row.items.length} tools
                    </span>
                  </div>
                  <span
                    aria-hidden="true"
                    className="h-px flex-1 bg-gradient-to-l from-transparent via-[var(--hairline)] to-[var(--hairline)]"
                  />
                </div>

                {/* Seamless Floating Marquee Strip with Edge Fade */}
                <div className="marquee-row marquee-mask overflow-hidden py-1">
                  <div className={`marquee-track ${trackClass}`} style={style}>
                    {renderItemChunk(`${row.id}-a1`, false)}
                    {renderItemChunk(`${row.id}-a2`, true)}
                    {renderItemChunk(`${row.id}-b1`, true)}
                    {renderItemChunk(`${row.id}-b2`, true)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Centered Hairline-Topped Verbatim Footnote */}
        <div className="mx-auto mt-5 max-w-[540px] border-t border-[var(--hairline)] pt-3.5 text-center">
          <p className="text-balance font-sans text-[11.5px] leading-[1.55] text-[var(--text-muted)]">
            {SKILLS_FOOTNOTE}
          </p>
        </div>
      </div>
    </section>
  );
}
