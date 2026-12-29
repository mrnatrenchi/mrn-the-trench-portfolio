"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type WheelEvent,
} from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "framer-motion";
import {
  Award,
  BadgeCheck,
  ExternalLink,
  FileText,
  Maximize2,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  CREDENTIAL_TRACKS,
  CREDENTIALS,
  CREDENTIALS_HEADER,
  PROFILE,
  type CredentialItem,
  type CredentialTrackId,
} from "@/data/portfolio";
import { useDialogFocusTrap } from "@/hooks/useDialogFocusTrap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import {
  clampCarouselIndex,
  getLinearVisibleIndices,
  getSpotlightCardPose,
  getTwoCardPairPose,
} from "@/lib/credentialCarouselHelpers";

type TrackFilter = "all" | CredentialTrackId;

const TRACK_LABELS: Record<CredentialTrackId, string> = Object.fromEntries(
  CREDENTIAL_TRACKS.map((track) => [track.id, track.shortLabel])
) as Record<CredentialTrackId, string>;

const TRACK_ACCENTS: Record<
  CredentialTrackId,
  { dotClass: string; bloomClass: string; activeIndicatorClass: string }
> = {
  "software-cpe": {
    dotClass: "bg-[#0284C7] dark:bg-[#38BDF8]",
    bloomClass: "bg-[#0EA5E9]/14 dark:bg-[#38BDF8]/13",
    activeIndicatorClass:
      "bg-[#0284C7] shadow-[0_0_10px_rgba(2,132,199,0.45)] dark:bg-[#38BDF8] dark:shadow-[0_0_10px_rgba(56,189,248,0.55)]",
  },
  "outside-cpe": {
    dotClass: "bg-[#059669] dark:bg-[#10B981]",
    bloomClass: "bg-[#10B981]/14 dark:bg-[#10B981]/13",
    activeIndicatorClass:
      "bg-[#059669] shadow-[0_0_10px_rgba(5,150,105,0.45)] dark:bg-[#10B981] dark:shadow-[0_0_10px_rgba(16,185,129,0.55)]",
  },
  seminars: {
    dotClass: "bg-[#7C3AED] dark:bg-[#A78BFA]",
    bloomClass: "bg-[#8B5CF6]/15 dark:bg-[#A78BFA]/14",
    activeIndicatorClass:
      "bg-[#7C3AED] shadow-[0_0_10px_rgba(124,58,237,0.45)] dark:bg-[#A78BFA] dark:shadow-[0_0_10px_rgba(167,139,250,0.55)]",
  },
  achievements: {
    dotClass: "bg-[#D97706] dark:bg-[#F59E0B]",
    bloomClass: "bg-[#F59E0B]/15 dark:bg-[#F59E0B]/14",
    activeIndicatorClass:
      "bg-[#D97706] shadow-[0_0_10px_rgba(217,119,6,0.45)] dark:bg-[#F59E0B] dark:shadow-[0_0_10px_rgba(245,158,11,0.55)]",
  },
};

/** Bright track dots that read clearly on the midnight-navy metadata panel in both themes. */
const PANEL_DOT_CLASSES: Record<CredentialTrackId, string> = {
  "software-cpe": "bg-[#38BDF8]",
  "outside-cpe": "bg-[#10B981]",
  seminars: "bg-[#A78BFA]",
  achievements: "bg-[#F59E0B]",
};

function CertificateInlineSheet({ item }: { item: CredentialItem }) {
  const isGold = item.accent === "gold";
  const isDataCamp = item.id.includes("datacamp");
  const isDict = item.id.includes("dict");

  if (item.certificateImage) {
    return (
      <div className="relative z-10 flex h-[182px] w-full items-center justify-center sm:h-[196px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.certificateImage}
          alt={`${item.title} — ${item.issuer}`}
          draggable={false}
          className="block max-h-full max-w-full rounded-[8px] border border-black/14 object-contain shadow-[0_12px_26px_-6px_rgba(0,0,0,0.46),0_2px_6px_rgba(0,0,0,0.2)] ring-1 ring-white/55 dark:border-white/16 dark:ring-white/12"
        />
      </div>
    );
  }

  if (item.verified) {
    const headerBarClass = isDataCamp
      ? "bg-[#05192D] text-[#03EF62]"
      : isDict
        ? "bg-[#12264D] text-[#FBBF24]"
        : "bg-[#11131A] text-[#38BDF8]";

    const sealClass = isDataCamp
      ? "border-[#05192D]/20 bg-[#03EF62]/20 text-[#05192D]"
      : isDict
        ? "border-[#B45309]/25 bg-[#F59E0B]/15 text-[#92400E]"
        : "border-[#0F172A]/20 bg-[#38BDF8]/15 text-[#0F172A]";

    const shortIssuer = isDict ? "DICT PHILIPPINES" : item.issuer.toUpperCase();

    return (
      <div className="relative z-10 flex aspect-[1.6/1] w-full flex-col justify-between overflow-hidden rounded-[8px] border border-black/15 bg-[#FAF9F5] text-[#11131A] shadow-[0_12px_26px_rgba(0,0,0,0.34)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[5px] rounded-[4px] border border-[#11131A]/12"
        />

        <div
          className={`relative z-10 flex items-center justify-between px-3 py-1.5 ${headerBarClass}`}
        >
          <span className="truncate font-mono text-[7.5px] font-semibold tracking-[0.15em]">
            {shortIssuer}
          </span>
          <span className="font-mono text-[6.5px] uppercase tracking-[0.14em] opacity-85">
            VERIFIED
          </span>
        </div>

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-3.5 py-1.5 text-center">
          <p className="font-mono text-[6.5px] uppercase tracking-[0.18em] text-[#525866]">
            {isDataCamp
              ? "Certificate of Certification"
              : "Certificate of Completion"}
          </p>
          <p className="mt-0.5 font-serif text-[13px] font-semibold tracking-[0.01em] text-[#0B0E17]">
            {PROFILE.fullName}
          </p>
          <div
            aria-hidden="true"
            className="my-1 h-px w-10 bg-[#11131A]/18"
          />
          <p className="line-clamp-2 font-display text-[10px] font-semibold leading-[1.28] text-[#1F2430]">
            {item.title}
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-[#11131A]/10 px-3 py-1">
          <span className="tabular-clock truncate font-mono text-[6.5px] tracking-[0.08em] text-[#525866]">
            {item.credentialId
              ? `ID · ${item.credentialId}`
              : "NATIONAL TRAINING RECORD"}
          </span>
          <span
            aria-hidden="true"
            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${sealClass}`}
          >
            <BadgeCheck className="h-2.5 w-2.5" />
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative z-10 flex aspect-[1.6/1] w-full flex-col justify-between overflow-hidden rounded-[8px] border p-3 text-center shadow-[0_12px_26px_-6px_rgba(15,23,42,0.28)] dark:shadow-[0_14px_30px_-8px_rgba(0,0,0,0.68)] ${
        isGold
          ? "border-[#D97706]/30 bg-[linear-gradient(145deg,#FFFDF7_0%,#F6EFE0_58%,#EFE3C8_100%)] dark:border-[#F59E0B]/28 dark:bg-[linear-gradient(145deg,#191625_0%,#11121F_55%,#1C161D_100%)]"
          : "border-[#6366F1]/25 bg-[linear-gradient(145deg,#F9FAFF_0%,#EEF2FF_58%,#E5EBFD_100%)] dark:border-[#818CF8]/25 dark:bg-[linear-gradient(145deg,#13192B_0%,#0E1221_58%,#1A1429_100%)]"
      }`}
    >
      {/* Subtle archival paper / foil micro-sheen (Dark Mode only) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 dark:opacity-70"
        style={{
          backgroundImage:
            "repeating-linear-gradient(135deg, rgba(148,163,184,0.06) 0px, rgba(148,163,184,0.06) 1px, transparent 1px, transparent 6px)",
        }}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[5px] rounded-[5px] border ${
          isGold
            ? "border-[#B45309]/22 dark:border-[#F59E0B]/22"
            : "border-[#4F46E5]/18 dark:border-[#38BDF8]/18"
        }`}
      />

      <div className="relative z-10 flex items-center justify-between">
        <span className="font-mono text-[7px] font-medium uppercase tracking-[0.15em] text-[var(--text-muted)]">
          {isGold ? "Academic Honors" : "Seminars & Workshops"}
        </span>
        <span
          className={`flex h-5 w-5 items-center justify-center rounded-full border ${
            isGold
              ? "border-[#F59E0B]/40 bg-[#F59E0B]/12 text-[#B45309] dark:text-[#FBBF24]"
              : "border-[#E11D48]/35 bg-[#E11D48]/10 text-[#E11D48] dark:text-[#FB7185]"
          }`}
        >
          {isGold ? (
            <Award className="h-2.5 w-2.5" aria-hidden="true" />
          ) : (
            <ShieldCheck className="h-2.5 w-2.5" aria-hidden="true" />
          )}
        </span>
      </div>

      <div className="relative z-10 my-auto px-2 py-1">
        <p className="font-serif text-[13px] font-medium tracking-[0.01em] text-[var(--text-primary)]">
          {PROFILE.fullName}
        </p>
        <p className="mt-1 line-clamp-2 font-sans text-[10px] leading-[1.35] text-[var(--text-secondary)]">
          {item.issuer}
        </p>
      </div>

      <div className="relative z-10 border-t border-[var(--hairline)] pt-1">
        <span className="font-mono text-[7px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
          {TRACK_LABELS[item.track]}
        </span>
      </div>
    </div>
  );
}

function CredentialFocusModal({
  item,
  onClose,
}: {
  item: CredentialItem | null;
  onClose: () => void;
}) {
  const modalRef = useRef<HTMLDivElement | null>(null);
  useDialogFocusTrap(modalRef, Boolean(item), { lockBodyScroll: true });

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [item, onClose]);

  const directFileHref = item?.certificatePdf ?? item?.certificateImage ?? null;
  const directFileLabel = item?.certificatePdf ? "Open PDF" : "Open Full Image";

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md sm:p-6"
        >
          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-label={`${item.title} — full certificate focus view`}
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-[980px] flex-col overflow-hidden rounded-[20px] border border-[var(--hairline-hover)] bg-[var(--surface-card)] shadow-[0_32px_90px_-16px_rgba(0,0,0,0.85)] focus:outline-none"
          >
            {/* Top Metadata & Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--hairline)] px-5 py-3.5 sm:px-6">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[9.5px] font-medium uppercase tracking-[0.14em] text-[#4F5D95] dark:text-[#9AA8D6]">
                    {TRACK_LABELS[item.track]}
                  </span>
                  {item.issuedDate && (
                    <>
                      <span
                        aria-hidden="true"
                        className="text-[var(--text-muted)]"
                      >
                        ·
                      </span>
                      <span className="tabular-clock font-mono text-[9.5px] uppercase tracking-[0.1em] text-[var(--text-muted)]">
                        {item.issuedDate}
                      </span>
                    </>
                  )}
                  {item.credentialId && (
                    <>
                      <span
                        aria-hidden="true"
                        className="text-[var(--text-muted)]"
                      >
                        ·
                      </span>
                      <span className="tabular-clock font-mono text-[9.5px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
                        ID {item.credentialId}
                      </span>
                    </>
                  )}
                </div>
                <h3 className="mt-0.5 font-display text-[16px] font-semibold leading-snug tracking-[-0.02em] text-[var(--text-primary)] sm:text-[18px]">
                  {item.title}
                </h3>
                <p className="font-mono text-[10.5px] text-[var(--text-secondary)]">
                  {item.issuer}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {directFileHref && (
                  <a
                    href={directFileHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hairline-hover)] bg-[var(--surface-pill)] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-cyan)]/60 hover:bg-[var(--surface-pill-active)]"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{directFileLabel}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}

                {item.verifyUrl && (
                  <a
                    href={item.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hairline)] bg-[var(--surface-inset)] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-secondary)] transition-colors hover:border-[var(--hairline-hover)] hover:text-[var(--text-primary)]"
                  >
                    <span>Verify</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close certificate focus view"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--surface-inset)] text-[var(--text-secondary)] transition-colors hover:border-[var(--hairline-hover)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Full-Resolution Edge-to-Edge Certificate Stage */}
            <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-auto bg-[radial-gradient(ellipse_at_50%_40%,rgba(56,189,248,0.12),rgba(139,92,246,0.06)_52%,rgba(8,10,18,0.96)_100%)] p-4 sm:p-7">
              {item.certificateImage ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={item.certificateImage}
                  alt={`${item.title} — ${item.issuer}`}
                  className="max-h-[74vh] max-w-full rounded-[10px] border border-white/15 object-contain shadow-[0_24px_64px_rgba(0,0,0,0.65)]"
                />
              ) : (
                <div className="h-[320px] w-full max-w-[460px]">
                  <CertificateInlineSheet item={item} />
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function SpotlightCredentialCard({
  item,
  isCenter,
  isPointed,
  onOpenFocus,
}: {
  item: CredentialItem;
  isCenter: boolean;
  isPointed: boolean;
  onOpenFocus: (item: CredentialItem) => void;
}) {
  const trackAccent = TRACK_ACCENTS[item.track];
  const panelDotClass = PANEL_DOT_CLASSES[item.track];
  const hasFullPreview = Boolean(item.certificateImage || item.certificatePdf);

  return (
    <article
      className={`relative flex h-[394px] w-[268px] flex-col overflow-hidden rounded-[18px] border backdrop-blur-md transition-[border-color,box-shadow,transform] duration-300 sm:h-[422px] sm:w-[316px] ${
        isCenter
          ? "border-[#6366F1]/25 bg-[linear-gradient(155deg,rgba(255,255,255,0.98)_0%,rgba(244,247,255,0.96)_56%,rgba(236,241,255,0.95)_100%)] shadow-[0_24px_56px_-18px_rgba(67,84,158,0.26),inset_0_1px_0_rgba(255,255,255,1)] dark:border-white/[0.19] dark:bg-[linear-gradient(155deg,rgba(24,30,52,0.96)_0%,rgba(12,15,27,0.98)_54%,rgba(19,21,39,0.96)_100%)] dark:shadow-[0_28px_66px_-16px_rgba(0,0,0,0.88),0_0_32px_rgba(56,189,248,0.14),inset_0_1px_0_rgba(255,255,255,0.18)]"
          : isPointed
            ? "border-[var(--accent-cyan)]/50 bg-[linear-gradient(155deg,rgba(255,255,255,0.94)_0%,rgba(240,247,255,0.92)_100%)] shadow-[0_20px_44px_-16px_rgba(14,165,233,0.24),inset_0_1px_0_rgba(255,255,255,0.95)] dark:border-[var(--accent-cyan)]/48 dark:bg-[linear-gradient(155deg,rgba(22,28,48,0.95)_0%,rgba(13,17,30,0.96)_100%)] dark:shadow-[0_22px_48px_-14px_rgba(0,0,0,0.82),0_0_24px_rgba(56,189,248,0.18),inset_0_1px_0_rgba(255,255,255,0.14)]"
            : "border-[#6366F1]/14 bg-[linear-gradient(155deg,rgba(255,255,255,0.86)_0%,rgba(242,245,255,0.84)_100%)] shadow-[0_14px_34px_-16px_rgba(67,84,158,0.18),inset_0_1px_0_rgba(255,255,255,0.85)] dark:border-white/[0.1] dark:bg-[linear-gradient(155deg,rgba(18,22,38,0.92)_0%,rgba(10,13,23,0.94)_100%)] dark:shadow-[0_18px_40px_-16px_rgba(0,0,0,0.74),inset_0_1px_0_rgba(255,255,255,0.09)]"
      }`}
    >
      {/* Subtle diagonal satin micro-texture across the outer card chassis (Dark Mode only) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 dark:opacity-40"
        style={{
          backgroundImage:
            "repeating-linear-gradient(135deg, rgba(148,163,184,0.065) 0px, rgba(148,163,184,0.065) 1px, transparent 1px, transparent 9px)",
        }}
      />

      {/* Soft top edge prism sheen + upper corner accent bloom */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-8 top-0 z-30 h-px bg-gradient-to-r from-transparent via-[var(--accent-cyan)]/70 to-transparent transition-opacity duration-300 ${
          isCenter || isPointed ? "opacity-100" : "opacity-35"
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-12 -right-12 h-28 w-28 rounded-full blur-2xl transition-opacity duration-300 ${
          trackAccent.bloomClass
        } ${isCenter || isPointed ? "opacity-100" : "opacity-45"}`}
      />

      {/* Textured Recessed Archival Certificate Holder Stage (Hugs Every Certificate Edge-to-Edge With Uniform Frame) */}
      <div className="group/stage relative w-full shrink-0 overflow-hidden border-b border-[#6366F1]/14 bg-[radial-gradient(ellipse_at_50%_40%,rgba(14,165,233,0.14),rgba(139,92,246,0.09)_52%,rgba(232,238,252,0.92)_100%)] p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),inset_0_-10px_22px_rgba(79,70,229,0.06)] dark:border-white/[0.1] dark:bg-[radial-gradient(ellipse_at_50%_40%,rgba(56,189,248,0.15),rgba(139,92,246,0.09)_50%,rgba(8,10,19,0.98)_100%)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12),inset_0_-12px_26px_rgba(0,0,0,0.58)]">
        {/* Soft specular sheen inside the recessed holder */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(125deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.03) 34%, transparent 56%)",
          }}
        />
        {/* Fine brushed diagonal grain inside the recessed holder (Dark Mode only) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 dark:opacity-100"
          style={{
            backgroundImage:
              "repeating-linear-gradient(135deg, rgba(148,163,184,0.085) 0px, rgba(148,163,184,0.085) 1px, transparent 1px, transparent 6px)",
          }}
        />

        {/* Machined archival frame corner registration ticks */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1.5 left-1.5 h-2 w-2 border-t border-l border-[#4F46E5]/35 dark:border-[#38BDF8]/40"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1.5 right-1.5 h-2 w-2 border-t border-r border-[#4F46E5]/35 dark:border-[#38BDF8]/40"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1.5 left-1.5 h-2 w-2 border-b border-l border-[#4F46E5]/35 dark:border-[#38BDF8]/40"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-1.5 bottom-1.5 h-2 w-2 border-r border-b border-[#4F46E5]/35 dark:border-[#38BDF8]/40"
        />

        {isCenter && hasFullPreview ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenFocus(item);
            }}
            aria-label={`Open full focus view of ${item.title}`}
            className="relative z-10 block w-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)]"
          >
            <CertificateInlineSheet item={item} />
            <span className="pointer-events-none absolute right-1.5 bottom-1.5 z-20 inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/70 px-2.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover/stage:opacity-100">
              <Maximize2 className="h-2.5 w-2.5" aria-hidden="true" />
              <span>Open</span>
            </span>
          </button>
        ) : (
          <CertificateInlineSheet item={item} />
        )}
      </div>

      {/* Card Metadata Body — Clean Smooth Midnight-Navy Panel in Day Mode, Full Uncut Wrapping */}
      <div className="relative z-10 flex min-h-0 flex-1 flex-col bg-[linear-gradient(155deg,#1B2140_0%,#11152B_52%,#161A33_100%)] px-4 pt-2.5 pb-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] dark:bg-none dark:shadow-none">

        {/* Top Eyebrow Row: Track + Micro-Dot on Left, Dedicated Tabular Date on Right */}
        <div className="relative flex items-center justify-between gap-2">
          <span className="inline-flex min-w-0 items-center gap-1.5 font-mono text-[9.5px] font-medium uppercase tracking-[0.13em] text-[#9AA8D6]">
            <span
              role="img"
              aria-label={item.category}
              title={item.category}
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${panelDotClass}`}
            />
            <span>{TRACK_LABELS[item.track]}</span>
          </span>

          {item.issuedDate && (
            <span className="tabular-clock shrink-0 whitespace-nowrap font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#8A93B8] dark:text-[var(--text-muted)]">
              {item.issuedDate}
            </span>
          )}
        </div>

        <h3 className="relative mt-1.5 font-display text-[14.5px] font-semibold leading-[1.24] tracking-[-0.02em] text-[#F5F7FF] dark:text-[var(--text-primary)] sm:text-[15px]">
          {item.title}
        </h3>

        <p className="relative mt-1 font-mono text-[10px] leading-[1.38] tracking-[0.02em] text-[#C4CAE2] dark:text-[var(--text-secondary)]">
          {item.issuer}
        </p>

        <p className="relative mt-1.5 font-sans text-[11.5px] leading-[1.46] text-[#A6AECB] dark:text-[var(--text-body)] sm:text-[12px]">
          {item.subtitle}
        </p>

        {/* Bottom Status & Action Footer — Anchored via mt-auto with Zero Clipping */}
        <div className="relative mt-auto flex items-center justify-between gap-2 border-t border-white/[0.1] pt-2.5 dark:border-[var(--hairline)]">
          {item.verified ? (
            <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#C4CAE2] dark:text-[var(--text-secondary)]">
              <BadgeCheck
                className="h-3.5 w-3.5 text-[#38BDF8]"
                aria-hidden="true"
              />
              <span>Verified</span>
            </span>
          ) : (
            <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#8A93B8] dark:text-[var(--text-muted)]">
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${panelDotClass}`}
              />
              <span>Curated Record</span>
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

function getCenteredStartIndex(count: number): number {
  return count >= 3 ? Math.floor((count - 1) / 2) : 0;
}

export function CredentialsSection() {
  const reducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [activeTrack, setActiveTrack] = useState<TrackFilter>("all");
  const [activeIndex, setActiveIndex] = useState(() =>
    getCenteredStartIndex(CREDENTIALS.length)
  );
  const [hoveredItemIdx, setHoveredItemIdx] = useState<number | null>(null);
  const [focusedCredential, setFocusedCredential] =
    useState<CredentialItem | null>(null);
  const [isDraggingStage, setIsDraggingStage] = useState(false);
  const [compactViewport, setCompactViewport] = useState(false);

  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);
  const wheelLockRef = useRef(0);

  // Smooth cursor-following drift & live drag-scrub offset
  const rawPointerShift = useMotionValue(0);
  const smoothPointerShift = useSpring(rawPointerShift, {
    stiffness: 150,
    damping: 24,
    mass: 0.7,
  });

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const sync = () => setCompactViewport(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const filteredItems = useMemo(
    () =>
      activeTrack === "all"
        ? CREDENTIALS
        : CREDENTIALS.filter((item) => item.track === activeTrack),
    [activeTrack]
  );

  const itemCount = filteredItems.length;
  const hasMultiple = itemCount >= 2;
  const isTwoCardTrack = itemCount === 2;
  const safeActiveIndex = clampCarouselIndex(activeIndex, itemCount);
  const visibleIndices = useMemo(
    () => getLinearVisibleIndices(itemCount, safeActiveIndex, 2),
    [itemCount, safeActiveIndex]
  );

  const stepBy = useCallback(
    (delta: number) => {
      if (!hasMultiple || delta === 0) return;
      setActiveIndex((prev) => clampCarouselIndex(prev + delta, itemCount));
    },
    [hasMultiple, itemCount]
  );

  const jumpToItem = useCallback(
    (targetIndex: number) => {
      if (!hasMultiple) return;
      setActiveIndex(clampCarouselIndex(targetIndex, itemCount));
    },
    [hasMultiple, itemCount]
  );

  const handleTrackChange = (track: TrackFilter) => {
    const nextCount =
      track === "all"
        ? CREDENTIALS.length
        : CREDENTIALS.filter((item) => item.track === track).length;
    setActiveTrack(track);
    setActiveIndex(getCenteredStartIndex(nextCount));
    setHoveredItemIdx(null);
    rawPointerShift.set(0);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!hasMultiple) return;
    didSwipeRef.current = false;
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
    setIsDraggingStage(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!hasMultiple || reducedMotion) return;

    // Live horizontal drag scrub moves the ribbon directly with soft resistance at the start/end bounds
    if (isDraggingStage && swipeStartRef.current) {
      const dx = e.clientX - swipeStartRef.current.x;
      const atStartBound = safeActiveIndex === 0 && dx > 0;
      const atEndBound = safeActiveIndex === itemCount - 1 && dx < 0;
      const damping = atStartBound || atEndBound ? 0.2 : 0.65;
      const clampedDrag = Math.max(-140, Math.min(140, dx * damping));
      rawPointerShift.set(clampedDrag);
      return;
    }

    // Subtle pointer-follow magnetic glide across the stage
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    rawPointerShift.set(-nx * (isTwoCardTrack ? 28 : 42));
  };

  const handlePointerUpOrCancel = (e: PointerEvent<HTMLDivElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    setIsDraggingStage(false);
    rawPointerShift.set(0);

    if (!start || !hasMultiple || e.type !== "pointerup") return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.1) {
      didSwipeRef.current = true;
      stepBy(dx < 0 ? 1 : -1);
    }
  };

  const handleStageLeave = () => {
    setHoveredItemIdx(null);
    if (!isDraggingStage) {
      rawPointerShift.set(0);
    }
  };

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    if (!hasMultiple) return;
    // Respond cleanly to horizontal trackpad swipes (or shift+scroll) without hijacking vertical page scroll
    const horizDelta =
      Math.abs(e.deltaX) > Math.abs(e.deltaY)
        ? e.deltaX
        : e.shiftKey
          ? e.deltaY
          : 0;
    if (Math.abs(horizDelta) < 24) return;

    const now = Date.now();
    if (now - wheelLockRef.current < 320) return;
    wheelLockRef.current = now;
    stepBy(horizDelta > 0 ? 1 : -1);
  };

  const handleStageKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!hasMultiple) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepBy(-1);
    }
  };

  return (
    <section id="credentials" className="scroll-mt-16 py-7 md:py-9">
      <div className="section-shell">
        {/* Centered Bold Two-Tone Editorial Header — tuned for single-screen fit */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mb-3 max-w-[680px] text-center sm:mb-3.5"
        >
          <h2 className="font-display text-[clamp(1.7rem,2.9vw,2.35rem)] font-bold leading-[1.09] tracking-[-0.035em] text-[var(--text-primary)]">
            <span>Continuous learning </span>
            <span className="text-[#56649B] dark:text-[#9AA8D6]">
              and development.
            </span>
          </h2>
          <p className="mx-auto mt-2 max-w-[56ch] text-balance font-sans text-[13px] leading-[1.56] text-[var(--text-body)] sm:text-[13.5px]">
            {CREDENTIALS_HEADER.subtitle}
          </p>
        </motion.div>

        {/* Centered 4-Track Category Capsule Bar */}
        <div className="mb-2.5 flex flex-wrap items-center justify-center">
          <div
            role="tablist"
            aria-label="Credential divisions"
            className="flex flex-wrap items-center justify-center gap-1 rounded-full border border-[var(--hairline)] bg-white/65 p-1 backdrop-blur-md dark:bg-white/[0.025]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTrack === "all"}
              onClick={() => handleTrackChange("all")}
              className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-all duration-200 ${
                activeTrack === "all"
                  ? "bg-[var(--surface-pill-active)] text-[var(--text-primary)] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              All Tracks ({CREDENTIALS.length})
            </button>

            {CREDENTIAL_TRACKS.map((track) => {
              const count = CREDENTIALS.filter(
                (item) => item.track === track.id
              ).length;
              const selected = activeTrack === track.id;

              return (
                <button
                  key={track.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleTrackChange(track.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-all duration-200 ${
                    selected
                      ? "bg-[var(--surface-pill-active)] text-[var(--text-primary)] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${TRACK_ACCENTS[track.id].dotClass}`}
                  />
                  <span>
                    {track.shortLabel} ({count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3D Convex Perspective Spotlight Ribbon — 100% Pointer-Driven (Zero Fisheye, No Arrows/Pause) */}
        <div
          ref={stageRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="Credentials and certifications showcase — move pointer or drag to glide, click any card to select"
          tabIndex={0}
          onKeyDown={handleStageKeyDown}
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUpOrCancel}
          onPointerCancel={handlePointerUpOrCancel}
          onMouseLeave={handleStageLeave}
          style={{ perspective: 1350 }}
          className={`relative mx-auto flex h-[422px] w-full items-center justify-center overflow-hidden select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-cyan)]/50 sm:h-[450px] ${
            itemCount >= 4
              ? isDraggingStage
                ? "marquee-mask cursor-grabbing"
                : "marquee-mask cursor-grab"
              : hasMultiple
                ? isDraggingStage
                  ? "cursor-grabbing"
                  : "cursor-grab"
                : ""
          }`}
        >
          <motion.div
            style={{
              x: reducedMotion ? 0 : smoothPointerShift,
              transformStyle: "preserve-3d",
            }}
            className="relative flex h-full w-full items-center justify-center"
          >
            {itemCount === 0 ? (
              <div className="flex max-w-[360px] flex-col items-center rounded-[18px] border border-[var(--hairline)] bg-white/75 px-6 py-8 text-center backdrop-blur-md dark:bg-white/[0.025]">
                <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--hairline-hover)] bg-[var(--surface-inset)] text-[var(--text-muted)]">
                  <Award className="h-4 w-4" aria-hidden="true" />
                </span>
                <p className="font-display text-[15px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                  {activeTrack === "all"
                    ? "No credentials published yet"
                    : TRACK_LABELS[activeTrack]}
                </p>
                <p className="mt-1.5 font-sans text-[12.5px] leading-[1.55] text-[var(--text-body)]">
                  Verified records for this track will appear here once added.
                </p>
                <button
                  type="button"
                  onClick={() => handleTrackChange("all")}
                  className="mt-4 cursor-pointer rounded-full border border-[var(--hairline-hover)] bg-[var(--surface-pill)] px-4 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-pill-active)]"
                >
                  View All Tracks ({CREDENTIALS.length})
                </button>
              </div>
            ) : isTwoCardTrack ? (
              filteredItems.map((item, idx) => {
                const pairIdx = (idx === 0 ? 0 : 1) as 0 | 1;
                const activePairIdx = (safeActiveIndex === 0 ? 0 : 1) as 0 | 1;
                const pose = getTwoCardPairPose(
                  pairIdx,
                  activePairIdx,
                  compactViewport
                );
                const isCenter = pairIdx === activePairIdx;
                const isPointed = !isCenter && hoveredItemIdx === pairIdx;

                return (
                  <motion.div
                    key={`${activeTrack}-${item.id}`}
                    initial={{
                      opacity: 0,
                      x: pose.x,
                      y: pose.y,
                      scale: pose.scale * 0.96,
                      rotateY: reducedMotion ? 0 : pose.rotateY,
                    }}
                    animate={{
                      x: pose.x,
                      y: isPointed ? pose.y - 5 : pose.y,
                      scale: isPointed ? pose.scale + 0.035 : pose.scale,
                      rotateY: reducedMotion ? 0 : pose.rotateY,
                      opacity: isPointed
                        ? Math.min(0.98, pose.opacity + 0.14)
                        : pose.opacity,
                      zIndex: isPointed ? pose.zIndex + 4 : pose.zIndex,
                    }}
                    transition={
                      reducedMotion
                        ? { duration: 0.2 }
                        : {
                            type: "spring",
                            stiffness: 185,
                            damping: 25,
                            mass: 0.88,
                          }
                    }
                    onMouseEnter={() => {
                      if (!isCenter) setHoveredItemIdx(pairIdx);
                    }}
                    onMouseLeave={() => {
                      setHoveredItemIdx((prev) =>
                        prev === pairIdx ? null : prev
                      );
                    }}
                    onClick={() => {
                      if (didSwipeRef.current) {
                        didSwipeRef.current = false;
                        return;
                      }
                      if (!isCenter) {
                        setHoveredItemIdx(null);
                        jumpToItem(pairIdx);
                      }
                    }}
                    aria-current={isCenter ? "true" : undefined}
                    style={{
                      zIndex: isPointed ? pose.zIndex + 4 : pose.zIndex,
                      transformStyle: "preserve-3d",
                    }}
                    className={`absolute ${
                      isCenter ? "cursor-default" : "cursor-pointer"
                    }`}
                  >
                    <SpotlightCredentialCard
                      item={item}
                      isCenter={isCenter}
                      isPointed={isPointed}
                      onOpenFocus={setFocusedCredential}
                    />
                  </motion.div>
                );
              })
            ) : (
              <AnimatePresence initial={false} mode="popLayout">
                {visibleIndices.map((itemIdx) => {
                  const item = filteredItems[itemIdx];
                  if (!item) return null;

                  const offset = itemIdx - safeActiveIndex;
                  const pose = getSpotlightCardPose(offset, compactViewport);
                  const isCenter = offset === 0;
                  const isPointed = !isCenter && hoveredItemIdx === itemIdx;
                  const edgeSign = offset < 0 ? -1 : 1;
                  const offstagePose = getSpotlightCardPose(
                    edgeSign * 3,
                    compactViewport
                  );

                  return (
                    <motion.div
                      key={`${activeTrack}-${item.id}`}
                      initial={
                        reducedMotion || isCenter
                          ? {
                              opacity: 0,
                              x: pose.x,
                              y: pose.y,
                              scale: isCenter ? 0.94 : pose.scale,
                              rotateY: 0,
                            }
                          : {
                              x: offstagePose.x,
                              y: offstagePose.y,
                              scale: offstagePose.scale,
                              rotateY: offstagePose.rotateY,
                              opacity: 0,
                            }
                      }
                      animate={{
                        x: pose.x,
                        y: isPointed ? pose.y - 5 : pose.y,
                        scale: isPointed ? pose.scale + 0.035 : pose.scale,
                        rotateY: reducedMotion ? 0 : pose.rotateY,
                        opacity: isPointed
                          ? Math.min(0.95, pose.opacity + 0.2)
                          : pose.opacity,
                        zIndex: isPointed ? pose.zIndex + 4 : pose.zIndex,
                      }}
                      exit={
                        reducedMotion || isCenter
                          ? { opacity: 0, scale: 0.94 }
                          : {
                              x: offstagePose.x,
                              y: offstagePose.y,
                              scale: offstagePose.scale,
                              rotateY: offstagePose.rotateY,
                              opacity: 0,
                            }
                      }
                      transition={
                        reducedMotion
                          ? { duration: 0.2 }
                          : {
                              type: "spring",
                              stiffness: 175,
                              damping: 24,
                              mass: 0.92,
                            }
                      }
                      onMouseEnter={() => {
                        if (!isCenter) setHoveredItemIdx(itemIdx);
                      }}
                      onMouseLeave={() => {
                        setHoveredItemIdx((prev) =>
                          prev === itemIdx ? null : prev
                        );
                      }}
                      onClick={() => {
                        if (didSwipeRef.current) {
                          didSwipeRef.current = false;
                          return;
                        }
                        if (!isCenter) {
                          setHoveredItemIdx(null);
                          jumpToItem(itemIdx);
                        }
                      }}
                      aria-current={isCenter ? "true" : undefined}
                      style={{
                        zIndex: isPointed ? pose.zIndex + 4 : pose.zIndex,
                        transformStyle: "preserve-3d",
                      }}
                      className={`absolute ${
                        isCenter ? "cursor-default" : "cursor-pointer"
                      }`}
                    >
                      <SpotlightCredentialCard
                        item={item}
                        isCenter={isCenter}
                        isPointed={isPointed}
                        onOpenFocus={setFocusedCredential}
                      />
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
          </motion.div>
        </div>

        {/* Minimal Clickable Indicator Dots + Exact Position Counter (Zero Loop, Zero Arrows) */}
        {hasMultiple && (
          <div className="mt-1.5 flex items-center justify-center gap-3">
            <div className="flex items-center gap-2">
              {filteredItems.map((item, idx) => {
                const active = idx === safeActiveIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => jumpToItem(idx)}
                    aria-label={`Select ${item.title}`}
                    aria-current={active ? "true" : undefined}
                    className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                      active
                        ? `w-6 ${TRACK_ACCENTS[item.track].activeIndicatorClass}`
                        : "w-1.5 bg-[var(--hairline-hover)] hover:bg-[var(--text-muted)]"
                    }`}
                  />
                );
              })}
            </div>
            <span className="tabular-clock font-mono text-[10px] tracking-[0.12em] text-[var(--text-muted)]">
              {String(safeActiveIndex + 1).padStart(2, "0")} /{" "}
              {String(itemCount).padStart(2, "0")}
            </span>
          </div>
        )}
      </div>

      <CredentialFocusModal
        item={focusedCredential}
        onClose={() => setFocusedCredential(null)}
      />
    </section>
  );
}
