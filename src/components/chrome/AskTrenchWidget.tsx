"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUp,
  ArrowUpRight,
  CheckCheck,
  Download,
  ExternalLink,
  Mail,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import { PROFILE, PROJECTS, type ProjectItem } from "@/data/portfolio";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import {
  generateTrenchReply,
  TRENCH_WELCOME_REPLY,
  type TrenchAction,
  type TrenchReply,
} from "@/lib/trenchAssistant";

export interface AskTrenchWidgetProps {
  revealProgress: number;
  onSelectProject: (project: ProjectItem) => void;
  onOpenMessageComposer: (presetMessage?: string) => void;
  onResumeClick: () => void;
}

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
  timeLabel: string;
  bullets?: readonly string[];
  actions?: readonly TrenchAction[];
  followUps?: readonly string[];
}

function formatMessageTime(date: Date = new Date()): string {
  return date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

function createWelcomeMessage(): ChatMessage {
  return {
    id: "welcome",
    role: "assistant",
    timeLabel: "Just now",
    ...TRENCH_WELCOME_REPLY,
  };
}

function TrenchAvatar({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const dims =
    size === "lg"
      ? "h-12 w-12"
      : size === "md"
        ? "h-9 w-9"
        : "h-6.5 w-6.5";

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#6366F1_0%,#8B5CF6_55%,#0EA5E9_100%)] p-[1.5px] shadow-[0_4px_12px_-3px_rgba(99,102,241,0.45)] ${dims}`}
    >
      <span className="h-full w-full overflow-hidden rounded-full bg-[#0F1322]">
        {PROFILE.portraitImage ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={PROFILE.portraitImage}
            alt="Trench assistant avatar"
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-white">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        )}
      </span>
    </span>
  );
}

export function AskTrenchWidget({
  revealProgress,
  onSelectProject,
  onOpenMessageComposer,
  onResumeClick,
}: AskTrenchWidgetProps) {
  const reducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [hasScrolledPastHero, setHasScrolledPastHero] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [thinking, setThinking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    createWelcomeMessage(),
  ]);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const replyTimerRef = useRef<number | null>(null);
  const msgCounterRef = useRef(1);

  // Show Ask Trench once the viewer starts scrolling past the Hero, and hide when back on Hero
  useEffect(() => {
    let rafId = 0;

    const updateVisibility = () => {
      const scrolled = window.scrollY >= 110;
      setHasScrolledPastHero((prev) => {
        if (prev === scrolled) return prev;
        return scrolled;
      });
      if (!scrolled) {
        setOpen(false);
      }
    };

    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateVisibility();
      });
    };

    updateVisibility();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const isVisible = revealProgress > 0.08 && hasScrolledPastHero;
  const effectiveOpacity = hasScrolledPastHero ? revealProgress : 0;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const focusId = window.setTimeout(() => {
      inputRef.current?.focus({ preventScroll: true });
    }, 120);
    return () => window.clearTimeout(focusId);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    scrollEndRef.current?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "end",
    });
  }, [messages, thinking, open, reducedMotion]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  const submitPrompt = useCallback(
    (rawPrompt: string) => {
      const prompt = rawPrompt.trim();
      if (!prompt || thinking) return;

      const sentTime = formatMessageTime();
      const userId = `u-${msgCounterRef.current++}`;
      setMessages((prev) => [
        ...prev,
        { id: userId, role: "user", text: prompt, timeLabel: sentTime },
      ]);
      setInputValue("");

      const reply: TrenchReply = generateTrenchReply(prompt);
      const replyId = `a-${msgCounterRef.current++}`;

      if (reducedMotion) {
        setMessages((prev) => [
          ...prev,
          {
            id: replyId,
            role: "assistant",
            timeLabel: formatMessageTime(),
            ...reply,
          },
        ]);
        return;
      }

      setThinking(true);
      replyTimerRef.current = window.setTimeout(() => {
        setThinking(false);
        setMessages((prev) => [
          ...prev,
          {
            id: replyId,
            role: "assistant",
            timeLabel: formatMessageTime(),
            ...reply,
          },
        ]);
        replyTimerRef.current = null;
      }, 360);
    },
    [reducedMotion, thinking]
  );

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    submitPrompt(inputValue);
  };

  const handleReset = () => {
    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
    }
    setThinking(false);
    setMessages([createWelcomeMessage()]);
  };

  const handleAction = (action: TrenchAction) => {
    if (action.type === "scroll") {
      setOpen(false);
      if (action.targetId === "projects") {
        window.dispatchEvent(new CustomEvent("mrn:deal-projects"));
      }
      const el = document.getElementById(action.targetId);
      if (el) {
        el.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "start",
        });
      }
      return;
    }

    if (action.type === "project") {
      const proj = PROJECTS.find((p) => p.id === action.projectId);
      if (proj) {
        setOpen(false);
        onSelectProject(proj);
      }
      return;
    }

    if (action.type === "message") {
      setOpen(false);
      onOpenMessageComposer(action.preset ?? "");
      return;
    }

    if (action.type === "resume") {
      setOpen(false);
      onResumeClick();
    }
  };

  const latestAssistant = [...messages]
    .reverse()
    .find((m) => m.role === "assistant");
  const latestUser = [...messages].reverse().find((m) => m.role === "user");
  const activeQuickReplies = !thinking ? latestAssistant?.followUps ?? [] : [];

  return (
    <div
      aria-hidden={!isVisible}
      style={{
        opacity: effectiveOpacity,
        transform: hasScrolledPastHero
          ? `translate3d(0, ${(1 - revealProgress) * 14}px, 0)`
          : "translate3d(0, 18px, 0)",
      }}
      className={`fixed right-4 bottom-5 z-40 flex flex-col items-end transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:right-6 sm:bottom-7 lg:right-8 ${
        isVisible ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      {/* Modern Messaging App Sheet */}
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="Trench messaging assistant"
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 16, scale: 0.95 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.96 }
            }
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="font-chat mb-3 flex h-[min(556px,calc(100svh-7rem))] w-[min(390px,calc(100vw-2rem))] origin-bottom-right flex-col overflow-hidden rounded-[26px] border border-[#1E2952]/12 bg-[#F5F7FC] shadow-[0_28px_72px_-14px_rgba(15,23,42,0.32),0_0_0_1px_rgba(255,255,255,0.75)_inset] backdrop-blur-2xl dark:border-white/[0.12] dark:bg-[#0B0F1A] dark:shadow-[0_32px_86px_-14px_rgba(0,0,0,0.88),0_0_32px_rgba(99,102,241,0.14),0_0_0_1px_rgba(255,255,255,0.06)_inset]"
          >
            {/* Messaging App Header Bar */}
            <header className="relative z-10 flex shrink-0 items-center justify-between gap-3 border-b border-[#1E2952]/8 bg-white/88 px-4 py-3 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#101524]/92">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="relative shrink-0">
                  <TrenchAvatar size="md" />
                  <span
                    aria-hidden="true"
                    className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-[#10B981] ring-2 ring-white dark:ring-[#101524]"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-[14.5px] font-bold leading-tight tracking-[-0.02em] text-[#0F172A] dark:text-[#F8FAFC]">
                      Trench
                    </p>
                    <span className="inline-flex items-center rounded-full bg-[#EEF2FF] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-[#4F46E5] dark:bg-[#6366F1]/18 dark:text-[#A5B4FC]">
                      AI
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11.5px] font-medium leading-tight text-[#64748B] dark:text-[#94A3B8]">
                    {thinking ? (
                      <span className="text-[#4F46E5] dark:text-[#818CF8]">
                        Typing…
                      </span>
                    ) : (
                      "Active now"
                    )}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="New conversation"
                  title="New conversation"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#64748B] transition-colors hover:bg-[#EEF2F9] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-white/[0.08] dark:hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close Ask Trench"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#64748B] transition-colors hover:bg-[#EEF2F9] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-white/[0.08] dark:hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </header>

            {/* Messaging Thread Canvas */}
            <div className="relative flex-1 space-y-3 overflow-y-auto px-3.5 py-4">
              {/* Soft Ambient Top Wash */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[radial-gradient(ellipse_at_50%_0%,rgba(99,102,241,0.08),transparent_72%)] dark:bg-[radial-gradient(ellipse_at_50%_0%,rgba(99,102,241,0.12),transparent_72%)]"
              />

              {/* Messenger / IG DM Conversation Intro Header */}
              <div className="relative flex flex-col items-center pb-2 text-center">
                <TrenchAvatar size="lg" />
                <p className="mt-2 text-[14px] font-bold tracking-[-0.015em] text-[#0F172A] dark:text-[#F8FAFC]">
                  Marian&apos;s Portfolio Assistant
                </p>
                <p className="mt-0.5 max-w-[26ch] text-[11.5px] leading-snug text-[#64748B] dark:text-[#94A3B8]">
                  Ask about projects, thesis, skills, credentials, or OJT
                </p>
                <span className="mt-3 rounded-full bg-[#E8ECF6]/80 px-2.5 py-0.5 text-[10px] font-medium text-[#64748B] dark:bg-white/[0.06] dark:text-[#94A3B8]">
                  Today
                </span>
              </div>

              {/* Message Bubbles */}
              {messages.map((msg) => {
                const isUser = msg.role === "user";
                const isLatestUser = isUser && msg.id === latestUser?.id;

                return (
                  <div
                    key={msg.id}
                    className={`relative flex flex-col ${
                      isUser ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`flex max-w-[88%] items-end gap-2 ${
                        isUser ? "flex-row-reverse" : "flex-row"
                      }`}
                    >
                      {!isUser && <TrenchAvatar size="sm" />}

                      <div
                        className={`rounded-[20px] px-3.5 py-2.5 text-[13px] leading-[1.48] ${
                          isUser
                            ? "rounded-br-[6px] bg-[linear-gradient(135deg,#4F46E5_0%,#7C3AED_100%)] text-white shadow-[0_8px_20px_-8px_rgba(79,70,229,0.65)]"
                            : "rounded-bl-[6px] border border-[#1E2952]/7 bg-white text-[#1E293B] shadow-[0_4px_14px_-6px_rgba(15,23,42,0.12)] dark:border-white/[0.08] dark:bg-[#151B2E] dark:text-[#E2E8F0] dark:shadow-[0_6px_18px_-8px_rgba(0,0,0,0.6)]"
                        }`}
                      >
                        <p className="font-normal">{msg.text}</p>

                        {msg.bullets && msg.bullets.length > 0 && (
                          <ul className="mt-2.5 space-y-1.5 border-t border-[#1E2952]/8 pt-2 text-[12px] leading-[1.45] text-[#475569] dark:border-white/[0.08] dark:text-[#CBD5E1]">
                            {msg.bullets.map((bullet) => (
                              <li
                                key={bullet}
                                className="flex items-start gap-2"
                              >
                                <span
                                  aria-hidden="true"
                                  className="mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#6366F1] dark:bg-[#38BDF8]"
                                />
                                <span>{bullet}</span>
                              </li>
                            ))}
                          </ul>
                        )}

                        {msg.actions && msg.actions.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {msg.actions.map((action) =>
                              action.type === "link" ? (
                                <a
                                  key={action.label}
                                  href={action.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-full bg-[#EEF2FF] px-2.5 py-1 text-[11.5px] font-semibold text-[#4338CA] transition-colors hover:bg-[#E0E7FF] dark:bg-[#6366F1]/18 dark:text-[#C7D2FE] dark:hover:bg-[#6366F1]/28"
                                >
                                  <span>{action.label}</span>
                                  <ExternalLink
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                </a>
                              ) : (
                                <button
                                  key={action.label}
                                  type="button"
                                  onClick={() => handleAction(action)}
                                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#EEF2FF] px-2.5 py-1 text-[11.5px] font-semibold text-[#4338CA] transition-colors hover:bg-[#E0E7FF] dark:bg-[#6366F1]/18 dark:text-[#C7D2FE] dark:hover:bg-[#6366F1]/28"
                                >
                                  {action.type === "message" ? (
                                    <Mail
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                  ) : action.type === "resume" ? (
                                    <Download
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <ArrowUpRight
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                  )}
                                  <span>{action.label}</span>
                                </button>
                              )
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Subtle Message Timestamp / Read Receipt */}
                    <div
                      className={`mt-1 flex items-center gap-1 text-[10px] font-medium text-[#94A3B8] dark:text-[#64748B] ${
                        isUser ? "pr-1" : "pl-8.5"
                      }`}
                    >
                      <span>{msg.timeLabel}</span>
                      {isLatestUser && (
                        <>
                          <span aria-hidden="true">·</span>
                          <CheckCheck
                            className="h-3 w-3 text-[#6366F1] dark:text-[#818CF8]"
                            aria-hidden="true"
                          />
                          <span>{thinking ? "Delivered" : "Seen"}</span>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Classic Messaging Typing Indicator Bubble */}
              {thinking && (
                <div className="flex items-end gap-2">
                  <TrenchAvatar size="sm" />
                  <div className="inline-flex items-center gap-1 rounded-[20px] rounded-bl-[6px] border border-[#1E2952]/7 bg-white px-3.5 py-3 shadow-[0_4px_14px_-6px_rgba(15,23,42,0.12)] dark:border-white/[0.08] dark:bg-[#151B2E]">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#6366F1] [animation-delay:0ms]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#8B5CF6] [animation-delay:120ms]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0EA5E9] [animation-delay:240ms]" />
                  </div>
                </div>
              )}

              <div ref={scrollEndRef} />
            </div>

            {/* Smart Quick-Reply Suggestions Docked Cleanly Above Composer */}
            {activeQuickReplies.length > 0 && (
              <div className="flex shrink-0 flex-wrap gap-1.5 border-t border-[#1E2952]/6 bg-[#F5F7FC]/95 px-3.5 py-2 dark:border-white/[0.06] dark:bg-[#0B0F1A]/95">
                {activeQuickReplies.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => submitPrompt(prompt)}
                    className="cursor-pointer rounded-full border border-[#6366F1]/22 bg-white px-3 py-1 text-[11.5px] font-medium text-[#3730A3] shadow-[0_2px_6px_-2px_rgba(15,23,42,0.08)] transition-all hover:-translate-y-px hover:border-[#6366F1]/50 hover:bg-[#EEF2FF] dark:border-[#818CF8]/25 dark:bg-[#151B2E] dark:text-[#C7D2FE] dark:hover:border-[#818CF8]/55 dark:hover:bg-[#1E2642]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {/* Messaging App Input Dock */}
            <form
              onSubmit={handleSubmit}
              className="flex shrink-0 items-center gap-2 border-t border-[#1E2952]/8 bg-white/95 px-3 py-2.5 dark:border-white/[0.08] dark:bg-[#101524]/95"
            >
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Message Trench…"
                aria-label="Message Trench about Marian Mindoro"
                className="min-w-0 flex-1 rounded-full bg-[#EEF2F9] px-4 py-2 text-[13px] text-[#0F172A] placeholder:text-[#64748B] focus:ring-2 focus:ring-[#6366F1]/35 focus:outline-none dark:bg-[#181F35] dark:text-[#F8FAFC] dark:placeholder:text-[#94A3B8] dark:focus:ring-[#818CF8]/40"
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || thinking}
                aria-label="Send message to Trench"
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[linear-gradient(135deg,#4F46E5_0%,#7C3AED_100%)] text-white shadow-[0_6px_16px_-4px_rgba(79,70,229,0.65)] transition-all hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:bg-[#CBD5E1] disabled:bg-none disabled:text-white/80 disabled:shadow-none dark:disabled:bg-white/10 dark:disabled:text-white/35"
              >
                <ArrowUp className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Persistent Bottom-Right Floating Pill — Appears on Scroll, Hidden on Hero */}
      <button
        type="button"
        tabIndex={isVisible ? 0 : -1}
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? "Close Ask Trench assistant" : "Open Ask Trench AI assistant"}
        className="font-chat group inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--cta-bg)] px-4 py-2 text-[12.5px] font-semibold tracking-[-0.01em] text-[var(--cta-text)] shadow-[0_10px_28px_rgba(11,16,32,0.28)] ring-1 ring-black/8 transition-all duration-200 hover:bg-[var(--cta-bg-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)] dark:ring-white/15"
      >
        <span className="whitespace-nowrap">Ask Trench</span>
        {open ? (
          <X
            className="h-3.5 w-3.5 text-[var(--cta-text)]/80 transition-transform duration-200 group-hover:scale-110"
            aria-hidden="true"
          />
        ) : (
          <Sparkles
            className="h-4 w-4 text-[#38BDF8] transition-transform duration-200 group-hover:scale-110 dark:text-[#0284C7]"
            aria-hidden="true"
          />
        )}
      </button>
    </div>
  );
}
