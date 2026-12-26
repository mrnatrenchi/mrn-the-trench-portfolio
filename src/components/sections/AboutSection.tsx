"use client";

import { motion } from "framer-motion";
import { EDUCATION_CONTENT } from "@/data/portfolio";
import { LanyardIdBadge } from "@/components/chrome/LanyardIdBadge";
import {
  BsuEmblem,
  CursorOrgEmblem,
  IcpepEmblem,
} from "@/components/icons/OrgEmblems";

const ABOUT_SPEC_HIGHLIGHTS = [
  {
    title: "Web-based applications",
    detail: "Python, Flask, PostgreSQL",
  },
  {
    title: "Microcontrollers and IoT",
    detail: "C / C++, ESP8266",
  },
  {
    title: "Computer vision",
    detail: "OpenCV, Python",
  },
  {
    title: "Computer Engineering",
    detail: "Fourth year, Batangas State University",
  },
] as const;

const ACADEMIC_TRACK_COLUMNS = [
  {
    id: "hardware",
    label: "Hardware",
    topics: [
      "Computer systems and architecture",
      "Digital logic and electronics",
      "Embedded systems",
    ],
  },
  {
    id: "software",
    label: "Software",
    topics: [
      "Software and application development",
      "Data structures and algorithms",
    ],
  },
  {
    id: "networks",
    label: "Networks and design",
    topics: ["Computer networks", "Research and engineering design"],
  },
] as const;

export function AboutSection() {
  return (
    <section id="about" className="section-pad scroll-mt-16">
      <div className="section-shell">
        {/* Heroic About Me Split Stage: Hanging Moving ID Badge Left + Two-Tone Editorial Bio & 2x2 Spec Grid Right */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:gap-14">
          {/* Left: Realistic Moving Hanging ID Badge Holder */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center justify-center"
          >
            <LanyardIdBadge />
          </motion.div>

          {/* Right: Two-Tone Headline, Concise Bio & 2x2 Hairline Capability Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col"
          >
            <h2 className="font-display text-[clamp(1.8rem,3.2vw,2.6rem)] font-bold leading-[1.12] tracking-[-0.034em] text-[var(--text-primary)]">
              <span>Curious about how things work. </span>
              <span className="text-[#56649B] dark:text-[#9AA8D6]">
                Driven to build how they can work better.
              </span>
            </h2>

            <div className="mt-5 space-y-4">
              <p className="max-w-[54ch] font-sans text-[14px] leading-[1.68] text-[var(--text-body)] sm:text-[14.5px]">
                I&apos;m a{" "}
                <span className="font-medium text-[var(--text-primary)]">
                  Computer Engineering
                </span>{" "}
                student interested in how{" "}
                <span className="font-medium text-[var(--text-primary)]">
                  hardware and software
                </span>{" "}
                work together to create useful technology. Engineering goes
                beyond code and components: it starts with understanding the
                problem.
              </p>

              <p className="max-w-[54ch] font-sans text-[14px] leading-[1.68] text-[var(--text-body)] sm:text-[14.5px]">
                I&apos;m looking for industry experience where I can learn from
                professionals, contribute to meaningful projects and{" "}
                <span className="font-medium text-[var(--text-primary)]">
                  grow as an engineer
                </span>
                .
              </p>
            </div>

            {/* Clean 2x2 Hairline Spec Grid matching mockup */}
            <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-5 border-y border-[var(--hairline)] py-6 sm:grid-cols-2">
              {ABOUT_SPEC_HIGHLIGHTS.map((item) => (
                <div key={item.title} className="min-w-0">
                  <p className="font-display text-[14.5px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                    {item.title}
                  </p>
                  <p className="mt-1 font-sans text-[12.5px] leading-snug text-[var(--text-muted)]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Editorial Education Timeline — compact single-screen fit unified with Hero & About Me */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.16 }}
          transition={{ duration: 0.55, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="mt-16 scroll-mt-20 sm:mt-20"
        >
          {/* Two-Tone Bold Editorial Headline (unified across all chapters) */}
          <h2 className="font-display text-[clamp(1.7rem,2.9vw,2.35rem)] font-bold leading-[1.09] tracking-[-0.035em] text-[var(--text-primary)]">
            <span>Where I study. </span>
            <span className="text-[#56649B] dark:text-[#9AA8D6]">
              What I&apos;m building toward.
            </span>
          </h2>

          {/* Row 1 (Desktop): Future Dashed Path + "To unfold" */}
          <div className="mt-4 hidden md:grid md:grid-cols-[148px_36px_1fr] lg:grid-cols-[164px_44px_1fr]">
            <div aria-hidden="true" />
            <div className="flex justify-center" aria-hidden="true">
              <span className="h-[30px] border-l border-dashed border-[var(--hairline-hover)] [mask-image:linear-gradient(to_bottom,transparent_0%,black_45%,black_100%)]" />
            </div>
            <div className="flex items-end pb-1.5">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#56649B]/85 dark:text-[#9AA8D6]/85">
                To unfold
              </p>
            </div>
          </div>

          {/* Interactive Education Milestone Row — bullet illuminates in color only while exploring this part */}
          <div className="group/milestone mt-4 md:mt-0">
            {/* Mobile Compact Timeline Header (< md) */}
            <div className="mb-3 flex items-center justify-between gap-3 md:hidden">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1] shadow-[0_0_0_4px_rgba(148,163,184,0.16)] transition-all duration-300 dark:bg-[#3F4658] dark:shadow-[0_0_0_4px_rgba(148,163,184,0.12)] group-hover/milestone:bg-[var(--accent-cyan)] group-hover/milestone:shadow-[0_0_0_4px_rgba(56,189,248,0.22),0_0_12px_rgba(56,189,248,0.45)] dark:group-hover/milestone:bg-[var(--accent-cyan)] dark:group-hover/milestone:shadow-[0_0_0_4px_rgba(56,189,248,0.22),0_0_12px_rgba(56,189,248,0.45)] group-focus-within/milestone:bg-[var(--accent-cyan)] group-focus-within/milestone:shadow-[0_0_0_4px_rgba(56,189,248,0.22),0_0_12px_rgba(56,189,248,0.45)] dark:group-focus-within/milestone:bg-[var(--accent-cyan)] dark:group-focus-within/milestone:shadow-[0_0_0_4px_rgba(56,189,248,0.22),0_0_12px_rgba(56,189,248,0.45)]"
                />
                <div>
                  <p className="font-display text-[14px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                    College – Present
                  </p>
                  <p className="font-sans text-[12px] text-[var(--text-muted)]">
                    Fourth year
                  </p>
                </div>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#56649B]/85 dark:text-[#9AA8D6]/85">
                To unfold
              </span>
            </div>

            {/* Desktop Timeline Rail + Transparent Architectural Glass Card */}
            <div className="grid grid-cols-1 md:grid-cols-[148px_36px_1fr] lg:grid-cols-[164px_44px_1fr]">
              {/* Left Period Metadata (Desktop) */}
              <div className="hidden pr-4 pt-0.5 md:block">
                <p className="font-display text-[14px] font-semibold leading-snug tracking-[-0.015em] text-[var(--text-primary)]">
                  College – Present
                </p>
                <p className="mt-0.5 font-sans text-[12px] leading-snug text-[var(--text-muted)]">
                  Fourth year
                </p>
              </div>

              {/* Center Vertical Milestone Dot + Solid Continuing Hairline (Desktop) */}
              <div
                className="hidden flex-col items-center md:flex"
                aria-hidden="true"
              >
                <span className="mt-[5px] h-2.5 w-2.5 shrink-0 rounded-full bg-[#CBD5E1] shadow-[0_0_0_4px_rgba(148,163,184,0.16)] transition-all duration-300 dark:bg-[#3F4658] dark:shadow-[0_0_0_4px_rgba(148,163,184,0.12)] group-hover/milestone:scale-110 group-hover/milestone:bg-[var(--accent-cyan)] group-hover/milestone:shadow-[0_0_0_5px_rgba(56,189,248,0.2),0_0_16px_rgba(56,189,248,0.55)] dark:group-hover/milestone:bg-[var(--accent-cyan)] dark:group-hover/milestone:shadow-[0_0_0_5px_rgba(56,189,248,0.2),0_0_16px_rgba(56,189,248,0.55)] group-focus-within/milestone:scale-110 group-focus-within/milestone:bg-[var(--accent-cyan)] group-focus-within/milestone:shadow-[0_0_0_5px_rgba(56,189,248,0.2),0_0_16px_rgba(56,189,248,0.55)] dark:group-focus-within/milestone:bg-[var(--accent-cyan)] dark:group-focus-within/milestone:shadow-[0_0_0_5px_rgba(56,189,248,0.2),0_0_16px_rgba(56,189,248,0.55)]" />
                <span className="mt-2 w-px flex-1 min-h-[190px] bg-gradient-to-b from-[var(--hairline-hover)] via-[var(--hairline)] to-transparent" />
              </div>

              {/* Right Architectural Translucent Glass Dossier */}
              <div className="relative overflow-hidden rounded-[18px] border border-[var(--hairline)] bg-white/65 px-5 py-5 backdrop-blur-[10px] shadow-[0_20px_50px_-24px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.85)] transition-colors duration-300 group-hover/milestone:border-[var(--hairline-hover)] dark:bg-white/[0.022] dark:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.06)] sm:px-7 sm:py-5">
              {/* Whisper-thin architectural top reflection */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent dark:via-white/18"
              />

              {/* 1. University Seal & Degree Identity */}
              <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:gap-4">
                <BsuEmblem
                  className="h-[50px] w-[50px] sm:h-[54px] sm:w-[54px]"
                  imageSrc={EDUCATION_CONTENT.schoolLogoImage}
                />

                <div className="min-w-0">
                  <h3 className="font-display text-[18px] font-semibold leading-snug tracking-[-0.024em] text-[var(--text-primary)] sm:text-[20px]">
                    {EDUCATION_CONTENT.degree}
                  </h3>
                  <p className="mt-0.5 font-sans text-[13.5px] font-medium text-[var(--text-secondary)]">
                    {EDUCATION_CONTENT.school}
                  </p>
                  <p className="mt-0.5 font-sans text-[12px] text-[var(--text-muted)]">
                    {EDUCATION_CONTENT.campus}
                  </p>
                </div>
              </div>

              <div className="my-4 h-px w-full bg-[var(--hairline)]" />

              {/* 2. Clean 3-Column Academic Focus (exact title/detail rhythm from About Me spec grid) */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
                {ACADEMIC_TRACK_COLUMNS.map((col) => (
                  <div key={col.id} className="min-w-0">
                    <p className="mb-2 font-display text-[14px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                      {col.label}
                    </p>
                    <ul className="space-y-1 font-sans text-[12.5px] leading-[1.48] text-[var(--text-body)]">
                      {col.topics.map((topic) => (
                        <li key={topic}>{topic}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="my-4 h-px w-full bg-[var(--hairline)]" />

              {/* 3. Badge Collection — Translucent Pill Capsules for ICpEP.SE & CURSOR */}
              <div>
                <p className="mb-3 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  Badge collection
                </p>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {EDUCATION_CONTENT.organizations.map((org) => (
                    <div
                      key={org.id}
                      className="group flex items-center gap-3 rounded-full border border-[var(--hairline)] bg-white/70 px-3 py-2.5 shadow-[0_6px_18px_-12px_rgba(15,23,42,0.12)] transition-all duration-300 hover:border-[var(--hairline-hover)] hover:bg-white/95 dark:bg-white/[0.018] dark:shadow-none dark:hover:bg-white/[0.045]"
                    >
                      {org.id === "icpep" ? (
                        <IcpepEmblem
                          className="h-10 w-10 transition-transform duration-300 group-hover:scale-[1.04]"
                          imageSrc={org.logoImage}
                        />
                      ) : (
                        <CursorOrgEmblem
                          className="h-10 w-10 transition-transform duration-300 group-hover:scale-[1.04]"
                          imageSrc={org.logoImage}
                        />
                      )}

                      <div className="min-w-0 pr-2">
                        <p className="font-display text-[13.5px] font-semibold leading-tight tracking-[-0.015em] text-[var(--text-primary)]">
                          {org.shortName}
                        </p>
                        <p className="mt-0.5 font-sans text-[11.5px] leading-[1.38] text-[var(--text-muted)]">
                          {org.fullName}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
