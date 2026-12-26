"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ExternalLink, Globe, Play, X } from "lucide-react";
import type { ProjectItem } from "@/data/portfolio";
import { useDialogFocusTrap } from "@/hooks/useDialogFocusTrap";
import { getProjectLiveMode } from "@/lib/previewHelpers";

export interface LivePreviewModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function LivePreviewModal({ project, onClose }: LivePreviewModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [loadedProjectId, setLoadedProjectId] = useState<string | null>(null);
  const mode = project ? getProjectLiveMode(project) : "none";
  const isVideo = mode === "demo-video";
  const isOpen = Boolean(project && mode !== "none");
  useDialogFocusTrap(dialogRef, isOpen, { lockBodyScroll: true });

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const liveUrl = project?.liveUrl?.trim() ?? "";
  const demoVideo = project?.demoVideo?.trim() ?? "";
  const activeHref = isVideo ? demoVideo : liveUrl;
  const isLoaded = project !== null && loadedProjectId === project.id;

  let sourceLabel = "";
  if (isVideo) {
    sourceLabel = "Recorded System Demo";
  } else if (liveUrl) {
    try {
      sourceLabel = new URL(liveUrl).host;
    } catch {
      sourceLabel = liveUrl;
    }
  }

  return (
    <AnimatePresence>
      {isOpen && project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="live-preview-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--backdrop-modal)] p-3 backdrop-blur-md sm:p-6"
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="surface-card flex h-[86vh] w-full max-w-5xl flex-col overflow-hidden focus:outline-none"
          >
            {/* Preview Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--hairline)] bg-[var(--surface-nav)] px-4 py-3 sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--hairline)] bg-[var(--surface-pill)] px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[var(--text-primary)] transition-colors hover:border-[var(--hairline-hover)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Return to Portfolio</span>
                </button>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                    <h3
                      id="live-preview-title"
                      className="truncate font-display text-sm font-medium text-[var(--text-primary)]"
                    >
                      {project.title}
                    </h3>
                  </div>
                  <p className="truncate font-mono text-[10px] tracking-[0.06em] text-[var(--text-muted)]">
                    {sourceLabel}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {activeHref && (
                  <a
                    href={activeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--cta-bg)] px-3.5 py-1.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-[var(--cta-text)] transition-colors hover:bg-[var(--cta-bg-hover)]"
                  >
                    {isVideo ? (
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{isVideo ? "Open Video" : "Open in New Tab"}</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close live preview"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--hairline)] bg-[var(--surface-inset)] text-[var(--text-body)] transition-colors hover:border-[var(--hairline-hover)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Embedded Live View Frame or Recorded Demo Video Stage */}
            {isVideo ? (
              <div className="flex flex-1 items-center justify-center bg-[var(--bg-canvas)] p-4 sm:p-6">
                <video
                  key={project.id}
                  src={demoVideo}
                  poster={project.previewImage ?? undefined}
                  controls
                  playsInline
                  className="max-h-full w-full max-w-4xl rounded-xl border border-[var(--hairline)] bg-black shadow-2xl"
                />
              </div>
            ) : (
              <div className="relative flex-1 bg-[var(--bg-canvas)]">
                {!isLoaded && (
                  <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 text-center">
                    <Globe
                      className="h-5 w-5 animate-pulse text-[var(--accent-cyan)]"
                      aria-hidden="true"
                    />
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                      Loading live deployment…
                    </p>
                  </div>
                )}

                <iframe
                  key={project.id}
                  src={liveUrl}
                  title={`${project.title} live preview`}
                  onLoad={() => setLoadedProjectId(project.id)}
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                  className="h-full w-full border-0"
                />
              </div>
            )}

            {/* Footer Note */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] bg-[var(--surface-inset)] px-4 py-2 font-mono text-[10px] tracking-[0.06em] text-[var(--text-muted)] sm:px-5">
              <span>
                {isVideo
                  ? project.subtitle
                  : "If the deployed host restricts embedded previews, use Open in New Tab above."}
              </span>
              <span className="uppercase">{project.code}</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
