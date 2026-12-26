"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, ExternalLink, Loader2, Send, X } from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { useDialogFocusTrap } from "@/hooks/useDialogFocusTrap";
import {
  buildMailtoHref,
  formatInquiryClipboardText,
  validateContactSubmission,
} from "@/lib/contactHelpers";

export interface MessageComposerModalProps {
  open: boolean;
  initialMessage?: string;
  notice?: string | null;
  onClose: () => void;
}

const WEB3FORMS_ACCESS_KEY =
  process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY?.trim() ?? "";

const FORMSUBMIT_TARGET =
  process.env.NEXT_PUBLIC_FORMSUBMIT_TARGET?.trim() || "mrn.mindoro@gmail.com";

function MessageComposerContent({
  initialMessage = "",
  notice = null,
  onClose,
}: Omit<MessageComposerModalProps, "open">) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogFocusTrap(dialogRef, true, { lockBodyScroll: true });

  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [message, setMessage] = useState(initialMessage);
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<{
    tone: "success" | "error";
    text: string;
    fallbackText?: string;
    showLinkedIn?: boolean;
  } | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const copyPayload = async () => {
    const formatted = formatInquiryClipboardText({
      senderName,
      senderEmail,
      message,
    });
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      setStatusFeedback({
        tone: "success",
        text: "Formatted inquiry copied to your clipboard, ready to paste into your preferred mail or messaging app.",
      });
      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopied(false);
      setStatusFeedback({
        tone: "error",
        text: "Clipboard access was blocked by your browser. You can select and copy your formatted note below:",
        fallbackText: formatted,
      });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const validation = validateContactSubmission({
      senderName,
      senderEmail,
      message,
    });

    if (!validation.valid) {
      setStatusFeedback({
        tone: "error",
        text: validation.error,
      });
      return;
    }

    const { sanitized } = validation;

    // Silently short-circuit hidden honeypot spam submissions
    if (website.trim().length > 0) {
      setSent(true);
      setStatusFeedback({
        tone: "success",
        text: "Message sent! Marian will get back to you soon.",
      });
      return;
    }

    setSubmitting(true);
    setSent(false);
    setStatusFeedback(null);

    try {
      // Primary path: Web3Forms browser delivery (free, zero backend IP blocks, keeps Marian's email hidden)
      if (WEB3FORMS_ACCESS_KEY) {
        const web3Response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            access_key: WEB3FORMS_ACCESS_KEY,
            subject: `Portfolio Inquiry from ${sanitized.senderName}`,
            from_name: "mrn the trench Portfolio",
            name: sanitized.senderName,
            email: sanitized.senderEmail,
            replyto: sanitized.senderEmail,
            message: sanitized.message,
            botcheck: "",
          }),
        });

        const web3Result = (await web3Response.json().catch(() => ({}))) as {
          success?: boolean;
          message?: string;
        };

        if (web3Response.ok && web3Result.success) {
          setSent(true);
          setSenderName("");
          setSenderEmail("");
          setMessage("");
          setStatusFeedback({
            tone: "success",
            text: `Message delivered to Marian's inbox. She can reply directly to ${sanitized.senderEmail}.`,
          });
          return;
        }
      }

      // Secondary path: Server-side Next.js API route (Resend)
      const apiResponse = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName: sanitized.senderName,
          senderEmail: sanitized.senderEmail,
          message: sanitized.message,
          website,
        }),
      });

      const apiResult = (await apiResponse.json().catch(() => ({}))) as {
        ok?: boolean;
        code?: string;
        error?: string;
      };

      if (apiResponse.ok && apiResult.ok) {
        setSent(true);
        setSenderName("");
        setSenderEmail("");
        setMessage("");
        setStatusFeedback({
          tone: "success",
          text: `Message delivered to Marian's inbox. She can reply directly to ${sanitized.senderEmail}.`,
        });
        return;
      }

      if (apiResult.code === "NOT_CONFIGURED") {
        // Built-in zero-config fallback: FormSubmit AJAX delivers directly to Marian's inbox
        // without exposing her email address anywhere in the visible UI.
        const formSubmitResponse = await fetch(
          `https://formsubmit.co/ajax/${encodeURIComponent(FORMSUBMIT_TARGET)}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({
              name: sanitized.senderName,
              email: sanitized.senderEmail,
              _replyto: sanitized.senderEmail,
              _subject: `Portfolio Inquiry from ${sanitized.senderName}`,
              _template: "table",
              _captcha: "false",
              _honey: "",
              message: sanitized.message,
            }),
          }
        );

        const formSubmitResult = (await formSubmitResponse
          .json()
          .catch(() => ({}))) as {
          success?: boolean | string;
          message?: string;
        };

        const isDelivered =
          formSubmitResponse.ok &&
          (formSubmitResult.success === true ||
            formSubmitResult.success === "true");

        if (isDelivered) {
          setSent(true);
          setSenderName("");
          setSenderEmail("");
          setMessage("");
          setStatusFeedback({
            tone: "success",
            text: `Message delivered to Marian's inbox. She can reply directly to ${sanitized.senderEmail}.`,
          });
          return;
        }

        if (
          typeof formSubmitResult.message === "string" &&
          /activat/i.test(formSubmitResult.message)
        ) {
          setStatusFeedback({
            tone: "error",
            text: "One-time activation link sent to the portfolio inbox. Click 'Activate Form' in that email once, then submit again.",
          });
          return;
        }

        if (PROFILE.email) {
          window.location.href = buildMailtoHref(PROFILE.email, sanitized);
          setStatusFeedback({
            tone: "success",
            text: "Opening your default email client with this inquiry pre-filled.",
          });
          return;
        }

        setStatusFeedback({
          tone: "error",
          text: "Could not deliver your message right now. Please try again or use Copy Formatted below.",
          showLinkedIn: Boolean(PROFILE.linkedinUrl),
        });
        return;
      }

      setStatusFeedback({
        tone: "error",
        text:
          apiResult.error ||
          "Could not send your message right now. Please try again or use Copy Formatted below.",
      });
    } catch {
      setStatusFeedback({
        tone: "error",
        text: "Connection interrupted while sending. Please try again or use Copy Formatted below.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="message-modal-title"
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
        className="surface-card max-h-[90vh] w-full max-w-lg overflow-y-auto p-7 focus:outline-none md:p-9"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="type-eyebrow mb-2">Direct Inquiry</p>
            <h3
              id="message-modal-title"
              className="type-card-heading text-2xl"
            >
              Send Me a Message
            </h3>
            <p className="mt-1.5 text-[12.5px] leading-[1.5] text-[var(--text-muted)]">
              Messages go straight to Marian&apos;s inbox. Your email is only used to reply.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close message composer"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--hairline)] bg-[var(--surface-inset)] text-[var(--text-body)] transition-colors hover:border-[var(--hairline-hover)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {notice && (
          <div className="mt-5 rounded-lg border border-[var(--hairline)] bg-[var(--surface-inset)] px-4 py-3 text-[13px] leading-[1.6] text-[var(--text-body)]">
            {notice}
          </div>
        )}

        {statusFeedback && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-5 rounded-lg border px-4 py-3 text-[13px] leading-[1.6] ${
              statusFeedback.tone === "success"
                ? "border-[#10B981]/30 bg-[#10B981]/10 text-[#059669] dark:text-[#A7F3D0]"
                : "border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#B45309] dark:text-[#FDE68A]"
            }`}
          >
            <p>{statusFeedback.text}</p>
            {statusFeedback.showLinkedIn && PROFILE.linkedinUrl && (
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.1em] underline underline-offset-4"
              >
                <span>Open LinkedIn Profile</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
            {statusFeedback.fallbackText && (
              <textarea
                readOnly
                rows={4}
                value={statusFeedback.fallbackText}
                onFocus={(e) => e.currentTarget.select()}
                className="mt-2.5 w-full rounded-lg border border-[var(--hairline)] bg-[var(--surface-inset)] p-2.5 font-mono text-[11px] text-[var(--text-primary)]"
              />
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Hidden anti-spam honeypot field */}
          <input
            type="text"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="composer-name"
                className="type-mono-meta block text-[var(--text-body)]"
              >
                Your Name
              </label>
              <input
                id="composer-name"
                type="text"
                required
                disabled={submitting}
                value={senderName}
                onChange={(e) => {
                  setSenderName(e.target.value);
                  if (sent) setSent(false);
                }}
                placeholder="Alex Cruz"
                className="mt-2 w-full rounded-lg border border-[var(--hairline)] bg-[var(--surface-inset)] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--hairline-hover)] focus:outline-none disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="composer-email"
                className="type-mono-meta block text-[var(--text-body)]"
              >
                Your Email
              </label>
              <input
                id="composer-email"
                type="email"
                required
                disabled={submitting}
                value={senderEmail}
                onChange={(e) => {
                  setSenderEmail(e.target.value);
                  if (sent) setSent(false);
                }}
                placeholder="alex@company.com"
                className="mt-2 w-full rounded-lg border border-[var(--hairline)] bg-[var(--surface-inset)] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--hairline-hover)] focus:outline-none disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="composer-message"
              className="type-mono-meta block text-[var(--text-body)]"
            >
              Message
            </label>
            <textarea
              id="composer-message"
              rows={4}
              required
              disabled={submitting}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (sent) setSent(false);
              }}
              placeholder="Share details about an OJT role, project collaboration, or inquiry..."
              className="mt-2 w-full resize-none rounded-lg border border-[var(--hairline)] bg-[var(--surface-inset)] px-3.5 py-2.5 text-[14px] leading-[1.6] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--hairline-hover)] focus:outline-none disabled:opacity-60"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={copyPayload}
              disabled={submitting}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--hairline)] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-body)] transition-colors hover:border-[var(--hairline-hover)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                  <span>Copied Message</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Formatted</span>
                </>
              )}
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--cta-bg)] px-5 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--cta-text)] transition-colors hover:bg-[var(--cta-bg-hover)] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>Sending...</span>
                </>
              ) : sent ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                  <span>Message Sent</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Send Message</span>
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

export function MessageComposerModal({
  open,
  initialMessage = "",
  notice = null,
  onClose,
}: MessageComposerModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <MessageComposerContent
          key={`${initialMessage}-${notice ?? ""}`}
          initialMessage={initialMessage}
          notice={notice}
          onClose={onClose}
        />
      )}
    </AnimatePresence>
  );
}
