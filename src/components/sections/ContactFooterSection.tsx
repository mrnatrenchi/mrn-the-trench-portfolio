"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  Check,
  Copy,
  Download,
  Mail,
  MapPin,
  RotateCcw,
} from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/icons/BrandIcons";
import {
  CONTACT_CONTENT,
  FOOTER_FOCUS_AREAS,
  NAV_LINKS,
  PROFILE,
} from "@/data/portfolio";
import { usePhilippineTime } from "@/hooks/usePhilippineTime";
import { getContactCardDisplay } from "@/lib/contactHelpers";

export interface ContactFooterSectionProps {
  onOpenMessageComposer: (presetMessage?: string) => void;
  onReplayIntro: () => void;
}

export function ContactFooterSection({
  onOpenMessageComposer,
  onReplayIntro,
}: ContactFooterSectionProps) {
  const phtClock = usePhilippineTime();
  const [copiedEmail, setCopiedEmail] = useState(false);

  const contact = getContactCardDisplay({
    email: PROFILE.email,
    linkedinUrl: PROFILE.linkedinUrl,
    githubUrl: PROFILE.githubUrl,
    resumeUrl: PROFILE.resumeUrl,
  });

  const handleCopyEmail = async () => {
    if (!contact.hasDirectEmail) {
      onOpenMessageComposer();
      return;
    }
    try {
      await navigator.clipboard.writeText(contact.emailValue);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      onOpenMessageComposer();
    }
  };

  const scrollToTop = () => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  return (
    <div id="contact" className="scroll-mt-16">
      {/* Full-Viewport Architectural Monolith Contact Stage (Footer rests cleanly below on scroll) */}
      <section className="flex min-h-[calc(100svh-4rem)] w-full items-center px-4 py-5 sm:px-6 sm:py-6 lg:py-7 lg:pr-8 lg:pl-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="surface-card relative flex min-h-[calc(100svh-7.5rem)] w-full flex-col justify-center overflow-hidden rounded-[22px] p-6 sm:p-10 lg:px-14 lg:py-12"
        >
          {/* Subtle Futuristic Ambient Studio Lighting (Zero Gridlines) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[var(--accent-cyan)]/45 to-transparent"
          />
          <div
            aria-hidden="true"
            style={{
              background:
                "radial-gradient(52% 62% at 88% 12%, rgba(56, 189, 248, 0.11), transparent 72%), radial-gradient(48% 58% at 12% 88%, rgba(139, 92, 246, 0.12), transparent 74%)",
            }}
            className="pointer-events-none absolute inset-0"
          />

          <div className="relative z-10 grid w-full grid-cols-1 gap-8 lg:grid-cols-[0.96fr_1.04fr] lg:items-stretch lg:gap-14">
            {/* Left Column: Eyebrow, Two-Tone Headline, Availability Pill, Body & Closing Motto */}
            <div className="flex flex-col justify-between">
              <div>
                <p className="type-eyebrow mb-2.5">{CONTACT_CONTENT.label}</p>

                <h2 className="font-display text-[clamp(2.3rem,4.4vw,3.65rem)] font-bold leading-[1.02] tracking-[-0.038em] text-[var(--text-primary)]">
                  <span>Let&apos;s </span>
                  <span className="bg-gradient-to-r from-[#0284C7] via-[#7C3AED] to-[#334155] bg-clip-text text-transparent dark:from-[#E2E8F0] dark:via-[#38BDF8] dark:to-[#A78BFA]">
                    connect.
                  </span>
                </h2>

                <div className="mt-4 mb-5 inline-flex items-center gap-2 rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-3.5 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.13em] text-[#059669] dark:text-[#6EE7B7]">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10B981] opacity-75 motion-reduce:animate-none" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                  </span>
                  <span>{CONTACT_CONTENT.availability}</span>
                </div>

                <p className="max-w-[48ch] font-sans text-[14.5px] leading-[1.68] text-[var(--text-body)] sm:text-[15.5px]">
                  {CONTACT_CONTENT.body}
                </p>
              </div>

              <div className="mt-8 border-t border-[var(--hairline)] pt-5">
                <p className="max-w-[44ch] font-display text-[15.5px] font-medium leading-[1.42] tracking-[-0.015em] text-[var(--text-primary)] sm:text-[16.5px]">
                  {CONTACT_CONTENT.motto}
                </p>
              </div>
            </div>

            {/* Right Column: 4 Sleek Recessed Channel Rows + High-Contrast CTA Bar */}
            <div className="flex flex-col justify-center gap-3">
              {/* 1. Email Channel Row */}
              <div className="group flex items-center justify-between gap-3 rounded-[14px] border border-[var(--hairline)] bg-[var(--surface-inset)]/85 px-4 py-3 transition-all duration-200 hover:border-[var(--hairline-hover)] hover:bg-[var(--surface-pill)] sm:px-5 sm:py-3.5">
                <button
                  type="button"
                  onClick={() =>
                    contact.hasDirectEmail && PROFILE.email
                      ? (window.location.href = `mailto:${PROFILE.email}`)
                      : onOpenMessageComposer()
                  }
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)]"
                >
                  <Mail
                    className="h-5 w-5 shrink-0 text-[var(--text-body)] transition-colors group-hover:text-[var(--text-primary)]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                      Email
                    </p>
                    <p className="mt-0.5 truncate text-[14px] font-medium leading-tight text-[var(--text-primary)]">
                      {contact.emailValue}
                    </p>
                  </div>
                </button>

                <div className="flex shrink-0 items-center gap-1.5">
                  {contact.hasDirectEmail && (
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                      className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-[var(--hairline)] bg-[var(--surface-card)] px-2.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-[var(--text-body)] transition-colors hover:border-[var(--hairline-hover)] hover:text-[var(--text-primary)]"
                    >
                      {copiedEmail ? (
                        <>
                          <Check
                            className="h-3 w-3 text-[#10B981]"
                            aria-hidden="true"
                          />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      contact.hasDirectEmail && PROFILE.email
                        ? (window.location.href = `mailto:${PROFILE.email}`)
                        : onOpenMessageComposer()
                    }
                    aria-label={
                      contact.hasDirectEmail
                        ? "Open default email client"
                        : "Open message composer"
                    }
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--text-muted)] transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-[var(--text-primary)]"
                  >
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* 2. GitHub Channel Row */}
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-3 rounded-[14px] border border-[var(--hairline)] bg-[var(--surface-inset)]/85 px-4 py-3 transition-all duration-200 hover:border-[var(--hairline-hover)] hover:bg-[var(--surface-pill)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)] sm:px-5 sm:py-3.5"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <GitHubIcon className="h-5 w-5 shrink-0 text-[var(--text-body)] transition-colors group-hover:text-[var(--text-primary)]" />
                  <div className="min-w-0">
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                      GitHub
                    </p>
                    <p className="mt-0.5 truncate text-[14px] font-medium leading-tight text-[var(--text-primary)]">
                      {contact.githubHandle}
                    </p>
                  </div>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-[var(--text-primary)]"
                  aria-hidden="true"
                />
              </a>

              {/* 3. LinkedIn Channel Row */}
              {contact.hasLinkedIn && PROFILE.linkedinUrl ? (
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3 rounded-[14px] border border-[var(--hairline)] bg-[var(--surface-inset)]/85 px-4 py-3 transition-all duration-200 hover:border-[var(--hairline-hover)] hover:bg-[var(--surface-pill)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)] sm:px-5 sm:py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <LinkedInIcon className="h-5 w-5 shrink-0 text-[var(--text-body)] transition-colors group-hover:text-[var(--text-primary)]" />
                    <div className="min-w-0">
                      <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                        LinkedIn
                      </p>
                      <p className="mt-0.5 truncate text-[14px] font-medium leading-tight text-[var(--text-primary)]">
                        {contact.linkedinValue}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-[var(--text-primary)]"
                    aria-hidden="true"
                  />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    onOpenMessageComposer(
                      "Hi Marian, I'd love to connect with you on LinkedIn."
                    )
                  }
                  className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-[14px] border border-[var(--hairline)] bg-[var(--surface-inset)]/85 px-4 py-3 text-left transition-all duration-200 hover:border-[var(--hairline-hover)] hover:bg-[var(--surface-pill)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)] sm:px-5 sm:py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <LinkedInIcon className="h-5 w-5 shrink-0 text-[var(--text-body)] transition-colors group-hover:text-[var(--text-primary)]" />
                    <div className="min-w-0">
                      <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                        LinkedIn
                      </p>
                      <p className="mt-0.5 truncate text-[14px] font-normal leading-tight text-[var(--text-secondary)]">
                        {contact.linkedinValue}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-[var(--text-primary)]"
                    aria-hidden="true"
                  />
                </button>
              )}

              {/* 4. Location + Live PHT Clock Row */}
              <div className="flex items-center justify-between gap-3 rounded-[14px] border border-[var(--hairline)] bg-[var(--surface-inset)]/85 px-4 py-3 sm:px-5 sm:py-3.5">
                <div className="flex min-w-0 items-center gap-3.5">
                  <MapPin
                    className="h-5 w-5 shrink-0 text-[var(--text-body)]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                      Location
                    </p>
                    <p className="mt-0.5 truncate text-[14px] font-medium leading-tight text-[var(--text-primary)]">
                      {PROFILE.country}
                    </p>
                  </div>
                </div>
                <span
                  className="tabular-clock shrink-0 font-mono text-[11px] tracking-[0.06em] text-[var(--text-muted)]"
                  suppressHydrationWarning
                >
                  {phtClock}
                </span>
              </div>

              {/* 5. Signature High-Contrast Primary CTA Bar: SEND ME A MESSAGE [ → ] */}
              <button
                type="button"
                onClick={() => onOpenMessageComposer()}
                className="group mt-1.5 flex w-full cursor-pointer items-center justify-between gap-3 rounded-[14px] bg-[var(--cta-bg)] py-2 pr-2 pl-5 text-left text-[var(--cta-text)] shadow-[0_12px_28px_rgba(0,0,0,0.28)] transition-all duration-200 hover:bg-[var(--cta-bg-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)]"
              >
                <span className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.16em]">
                  Send Me a Message
                </span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[var(--cta-badge-bg)] text-[var(--cta-badge-text)] transition-transform duration-200 group-hover:translate-x-0.5">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>

              {/* Low-Profile Curriculum Vitae Utility Strip */}
              <div className="flex items-center justify-between px-1 pt-1">
                <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  Curriculum Vitae · PDF
                </span>
                <a
                  href={PROFILE.resumeUrl ?? "/resume/Marian-Mindoro-Resume.pdf"}
                  download="Marian-Mindoro-Resume.pdf"
                  className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)]"
                >
                  <span>Download Résumé</span>
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Full-Width Edge-to-Edge 4-Column Architectural Footer (aligned with Navbar edges, extra bottom room for fixed Ask Trench pill) */}
      <footer className="border-t border-[var(--hairline)]">
        <div className="w-full px-4 pt-7 pb-16 sm:px-6 sm:pt-8 sm:pb-20 lg:px-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:flex lg:items-start lg:justify-between lg:gap-10">
            {/* Col 1 (Utmost Left): Brand + Back to top */}
            <div className="flex flex-col justify-between gap-2.5 lg:max-w-[300px]">
              <div>
                <p className="font-mono text-xs font-medium tracking-[0.1em] text-[var(--text-primary)]">
                  {PROFILE.brand}
                </p>
                <p className="mt-1.5 max-w-[32ch] text-[11.5px] leading-[1.45] text-[var(--text-muted)]">
                  Marian Mindoro | Computer Engineering portfolio focused on
                  software, embedded systems, and intelligent technology.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={scrollToTop}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-body)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <span>Back to top</span>
                  <ArrowUp className="h-3 w-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onReplayIntro}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Replay Intro</span>
                </button>
              </div>
            </div>

            {/* Col 2: Navigation */}
            <div>
              <p className="type-eyebrow mb-2">Navigation</p>
              <ul className="space-y-1 text-[12px] text-[var(--text-body)]">
                {NAV_LINKS.map((link) => (
                  <li key={link.sectionId}>
                    <a
                      href={link.href}
                      onClick={
                        link.sectionId === "about"
                          ? (e) => {
                              e.preventDefault();
                              scrollToTop();
                            }
                          : undefined
                      }
                      className="transition-colors hover:text-[var(--text-primary)]"
                    >
                      {link.label.charAt(0) + link.label.slice(1).toLowerCase()}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 3: Focus Areas */}
            <div>
              <p className="type-eyebrow mb-2">Focus Areas</p>
              <ul className="space-y-1 text-[12px] text-[var(--text-body)]">
                {FOOTER_FOCUS_AREAS.map((area) => (
                  <li key={area}>{area}</li>
                ))}
              </ul>
            </div>

            {/* Col 4 (Utmost Right): Location / Live PHT Clock */}
            <div className="flex flex-col lg:items-end lg:text-right">
              <p className="type-eyebrow mb-2">Location</p>
              <p className="text-[12px] text-[var(--text-secondary)]">
                {PROFILE.location}
              </p>
              <p
                className="tabular-clock mt-1 inline-flex items-center gap-1.5 text-[10.5px] tracking-[0.04em] text-[var(--text-body)]"
                suppressHydrationWarning
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[var(--accent-cyan)]"
                />
                <span>{phtClock} (UTC+8)</span>
              </p>
              <p className="tabular-clock mt-2.5 text-[10px] tracking-[0.06em] text-[var(--text-muted)]">
                © 2026 {PROFILE.fullName} | the TRENCH
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
