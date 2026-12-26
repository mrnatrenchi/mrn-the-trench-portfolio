"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, Globe, MessageSquare, Play, Sparkles, X } from "lucide-react";
import { GitHubIcon } from "@/components/icons/BrandIcons";
import { AgriGuardPreviewStage } from "@/components/projects/AgriGuardPreviewStage";
import { ProjectScreenshotGallery } from "@/components/projects/ProjectScreenshotGallery";
import {
  ProjectCoverBlueprint,
  SuitGlyph,
} from "@/components/icons/WonderlandSuitIcons";
import { PROJECT_SUIT_DECKS, type ProjectItem } from "@/data/portfolio";
import { useDialogFocusTrap } from "@/hooks/useDialogFocusTrap";
import { getCourtRankMeta } from "@/lib/projectDeckHelpers";
import { getProjectLiveMode } from "@/lib/previewHelpers";

export interface ProjectDetailModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onInquire: (presetMessage: string) => void;
  onOpenLivePreview: (project: ProjectItem) => void;
}

export function ProjectDetailModal({
  project,
  onClose,
  onInquire,
  onOpenLivePreview,
}: ProjectDetailModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogFocusTrap(dialogRef, project !== null, { lockBodyScroll: true });

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, onClose]);

  const deck = project
    ? PROJECT_SUIT_DECKS.find((d) => d.suit === project.suit) ?? null
    : null;
  const rankMeta = project ? getCourtRankMeta(project.courtRank) : null;
  const liveMode = project ? getProjectLiveMode(project) : "none";
  const hasLiveAction = liveMode !== "none";

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--backdrop-modal)] p-4 backdrop-blur-md sm:p-6"
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="surface-card max-h-[88vh] w-full max-w-2xl overflow-y-auto p-6 focus:outline-none sm:p-8"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  {deck && (
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--hairline)] bg-[var(--surface-inset)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-secondary)]">
                      <SuitGlyph suit={deck.suit} className="h-3 w-3" />
                      <span>{deck.title}</span>
                    </span>
                  )}
                  <span className="type-eyebrow">{project.code}</span>
                  {rankMeta && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-[var(--hairline-hover)] bg-[var(--surface-pill)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-primary)]">
                      <Sparkles
                        className="h-2.5 w-2.5 text-[var(--accent-cyan)]"
                        aria-hidden="true"
                      />
                      <span>{rankMeta.label}</span>
                    </span>
                  )}
                  {project.statusBadge && (
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--hairline)] bg-[var(--surface-inset)] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-cyan)]" />
                      {project.statusBadge}
                    </span>
                  )}
                </div>
                <h3
                  id="project-modal-title"
                  className="type-card-heading text-2xl sm:text-[1.75rem]"
                >
                  {project.title}
                </h3>
                <p className="mt-1.5 text-[14.5px] font-normal text-[var(--text-secondary)]">
                  {project.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--hairline)] bg-[var(--surface-inset)] text-[var(--text-body)] transition-colors hover:border-[var(--hairline-hover)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Cover Stage (Exact 1366:820 Ratio — Full Edge-to-Edge Screenshots) */}
            <div className="mt-5 aspect-[1366/820] overflow-hidden rounded-xl border border-[var(--hairline)] bg-[var(--surface-inset)]">
              {project.id === "agriguard" ? (
                <AgriGuardPreviewStage variant="expanded" />
              ) : project.previewGallery && project.previewGallery.length > 0 ? (
                <ProjectScreenshotGallery
                  key={project.id}
                  projectTitle={project.title}
                  slides={project.previewGallery}
                  variant="expanded"
                />
              ) : project.previewImage && project.previewFit === "contain" ? (
                <div className="flex h-full w-full items-center justify-center p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={project.previewImage}
                    alt={`${project.title} preview`}
                    className="h-full w-auto max-w-full rounded-[12px] bg-white object-contain shadow-[0_12px_30px_-12px_rgba(30,41,82,0.34)] ring-1 ring-[#1E2952]/8 dark:shadow-[0_16px_38px_-14px_rgba(0,0,0,0.85)] dark:ring-white/12"
                  />
                </div>
              ) : project.previewImage ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={project.previewImage}
                  alt={`${project.title} preview`}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <ProjectCoverBlueprint
                  kind={project.blueprintKind}
                  suit={project.suit}
                  courtRank={project.courtRank}
                  accentTone={project.accentTone}
                />
              )}
            </div>

            {/* 1. Highlighted Problem & Solution Pairing */}
            <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[var(--hairline)] pt-5 sm:grid-cols-2">
              <div className="rounded-[14px] border border-amber-500/30 border-l-[3px] border-l-amber-500 bg-[linear-gradient(145deg,rgba(245,158,11,0.11)_0%,rgba(245,158,11,0.03)_100%)] p-4 dark:border-amber-400/28 dark:border-l-amber-400 dark:bg-[linear-gradient(145deg,rgba(245,158,11,0.12)_0%,rgba(245,158,11,0.03)_100%)]">
                <p className="mb-2 inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-800 dark:text-amber-300">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-amber-500 dark:bg-amber-400"
                  />
                  <span>The Problem</span>
                </p>
                <p className="font-sans text-[13.5px] font-medium leading-[1.6] text-[var(--text-primary)]">
                  {project.problemStatement}
                </p>
              </div>

              <div className="rounded-[14px] border border-[var(--accent-cyan)]/28 border-l-[3px] border-l-[var(--accent-cyan)] bg-[linear-gradient(145deg,rgba(14,165,233,0.09)_0%,rgba(14,165,233,0.02)_100%)] p-4 dark:bg-[linear-gradient(145deg,rgba(56,189,248,0.1)_0%,rgba(56,189,248,0.02)_100%)]">
                <p className="mb-2 inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0284C7] dark:text-[#38BDF8]">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[#0284C7] dark:bg-[#38BDF8]"
                  />
                  <span>The Solution</span>
                </p>
                <p className="font-sans text-[13.5px] leading-[1.6] text-[var(--text-body)]">
                  {project.description}
                </p>
              </div>
            </div>

            {/* 2. Role & Contributions */}
            <div className="mt-6 border-t border-[var(--hairline)] pt-5">
              <p className="type-eyebrow mb-2">
                My Role &amp; {project.contributionsLabel}
              </p>
              <p className="mb-3 font-sans text-[13.5px] leading-[1.58] text-[var(--text-secondary)]">
                {project.roleSummary}
              </p>
              <ul className="space-y-2 text-[13.5px] leading-[1.56] text-[var(--text-body)]">
                {project.contributions.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--accent-cyan)]"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 3. Key Features & Implementation */}
            <div className="mt-6 border-t border-[var(--hairline)] pt-5">
              <p className="type-eyebrow mb-2.5">
                Key Features &amp; Implementation
              </p>
              <ul className="space-y-2 text-[13.5px] leading-[1.56] text-[var(--text-body)]">
                {project.keyFeatures.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--accent-violet)]"
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 4. Technologies & Tools */}
            <div className="mt-6 border-t border-[var(--hairline)] pt-5">
              <p className="type-eyebrow mb-2.5">{project.technologiesLabel}</p>
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-[var(--hairline)] bg-[var(--surface-inset)] px-2.5 py-1 font-mono text-[11px] tracking-[0.04em] text-[var(--text-secondary)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* 5. Challenges & Lessons Learned */}
            <div className="mt-6 border-t border-[var(--hairline)] pt-5">
              <p className="type-eyebrow mb-2.5">
                Challenges &amp; Lessons Learned
              </p>
              <ul className="space-y-2 text-[13.5px] leading-[1.58] text-[var(--text-body)]">
                {project.lessonsLearned.map((lesson) => (
                  <li key={lesson} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--text-muted)]"
                    />
                    <span>{lesson}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Action Footer */}
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--hairline)] pt-5">
              <div className="flex flex-wrap items-center gap-2.5">
                {liveMode === "live-embed" && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = project;
                      onClose();
                      onOpenLivePreview(target);
                    }}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--cta-bg)] px-4 py-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-[var(--cta-text)] transition-colors hover:bg-[var(--cta-bg-hover)]"
                  >
                    <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Live View</span>
                  </button>
                )}

                {liveMode === "live-external" && project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--cta-bg)] px-4 py-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-[var(--cta-text)] transition-colors hover:bg-[var(--cta-bg-hover)]"
                  >
                    <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Live View</span>
                  </a>
                )}

                {liveMode === "demo-video" && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = project;
                      onClose();
                      onOpenLivePreview(target);
                    }}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--cta-bg)] px-4 py-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-[var(--cta-text)] transition-colors hover:bg-[var(--cta-bg-hover)]"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Live Demo</span>
                  </button>
                )}

                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] transition-colors ${
                      hasLiveAction
                        ? "border border-[var(--hairline)] text-[var(--text-primary)] hover:border-[var(--hairline-hover)]"
                        : "bg-[var(--cta-bg)] text-[var(--cta-text)] hover:bg-[var(--cta-bg-hover)]"
                    }`}
                  >
                    <GitHubIcon className="h-3.5 w-3.5" />
                    <span>GitHub Repository</span>
                  </a>
                )}

                {project.docUrl && (
                  <a
                    href={project.docUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--hairline)] px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[var(--text-primary)] transition-colors hover:border-[var(--hairline-hover)]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Open Documentation</span>
                  </a>
                )}

                {!hasLiveAction && !project.repoUrl && !project.docUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      const title = project.title;
                      onClose();
                      onInquire(
                        `Hi Marian, I'd like to request documentation or repository access for ${title}.`
                      );
                    }}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--cta-bg)] px-4 py-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-[var(--cta-text)] transition-colors hover:bg-[var(--cta-bg-hover)]"
                  >
                    <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Request Documentation</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-full border border-[var(--hairline)] px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[var(--text-body)] transition-colors hover:border-[var(--hairline-hover)] hover:text-[var(--text-primary)]"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
