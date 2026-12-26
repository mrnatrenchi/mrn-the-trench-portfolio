"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { NAV_LINKS, PROFILE } from "@/data/portfolio";
import { useActiveSection } from "@/hooks/useActiveSection";
import { useTheme } from "@/hooks/useTheme";

export interface NavbarProps {
  revealProgress: number;
}

const SECTION_IDS = NAV_LINKS.map((link) => link.sectionId);

function getScrollBehavior(): ScrollBehavior {
  if (typeof window === "undefined") return "auto";
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
}

function formatNavLabel(label: string, sectionId: string): string {
  if (sectionId === "about") return "About me";
  return label.charAt(0) + label.slice(1).toLowerCase();
}

export function Navbar({ revealProgress }: NavbarProps) {
  const activeSection = useActiveSection(SECTION_IDS);
  const { isLight, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hiddenOnScroll, setHiddenOnScroll] = useState(false);
  const [hasFocusWithin, setHasFocusWithin] = useState(false);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;
    let rafId = 0;

    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const currentY = Math.max(0, window.scrollY);
        const lastY = lastScrollYRef.current;
        const delta = currentY - lastY;
        const maxScroll = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight
        );

        // Always keep visible near top of page
        if (currentY <= 72) {
          setHiddenOnScroll(false);
          lastScrollYRef.current = currentY;
          return;
        }

        // Ignore elastic rubber-band bounce at the very bottom
        if (maxScroll > 0 && currentY >= maxScroll - 2) {
          lastScrollYRef.current = currentY;
          return;
        }

        if (delta >= 8) {
          setHiddenOnScroll(true);
          lastScrollYRef.current = currentY;
        } else if (delta <= -6) {
          setHiddenOnScroll(false);
          lastScrollYRef.current = currentY;
        }
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const isScrollHidden = hiddenOnScroll && !mobileMenuOpen && !hasFocusWithin;
  const isVisible = revealProgress > 0.05 && !isScrollHidden;

  const scrollToTop = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: getScrollBehavior() });
  };

  const handleNavClick = (
    e: MouseEvent<HTMLAnchorElement>,
    sectionId: string
  ) => {
    e.preventDefault();
    setMobileMenuOpen(false);

    if (sectionId === "about") {
      window.scrollTo({ top: 0, behavior: getScrollBehavior() });
      return;
    }

    if (sectionId === "projects") {
      window.dispatchEvent(new CustomEvent("mrn:deal-projects"));
    }

    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: getScrollBehavior(), block: "start" });
    }
  };

  return (
    <header
      onFocus={(e) => {
        if (e.target instanceof HTMLElement && e.target.matches(":focus-visible")) {
          setHasFocusWithin(true);
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setHasFocusWithin(false);
        }
      }}
      style={{
        opacity: isScrollHidden ? 0 : revealProgress,
        transform: isScrollHidden
          ? "translate3d(0, -100%, 0)"
          : `translate3d(0, ${(1 - revealProgress) * -10}px, 0)`,
      }}
      className={`sticky top-0 z-40 w-full border-b border-[var(--hairline)] bg-[var(--surface-nav)] backdrop-blur-md transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isVisible ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      <div className="relative flex h-16 w-full items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand — Far Left */}
        <a
          href="#hero"
          onClick={scrollToTop}
          className="font-display text-[13.5px] font-semibold tracking-[-0.02em] text-[var(--text-primary)] transition-opacity hover:opacity-80 sm:text-[14.5px]"
        >
          {PROFILE.brand}.
        </a>

        {/* Center Capsule Navigation (Desktop — True Viewport Center) */}
        <nav
          aria-label="Primary sections"
          className="hidden items-center gap-1 rounded-full border border-[var(--hairline)] bg-[var(--surface-card)]/90 p-1 md:absolute md:left-1/2 md:flex md:-translate-x-1/2"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.sectionId;
            return (
              <a
                key={link.sectionId}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.sectionId)}
                aria-current={isActive ? "location" : undefined}
                className={`rounded-full px-3.5 py-1.5 font-sans text-[12px] font-medium tracking-[-0.01em] transition-colors ${
                  isActive
                    ? "bg-[var(--surface-pill-active)] text-[var(--text-primary)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {formatNavLabel(link.label, link.sectionId)}
              </a>
            );
          })}
        </nav>

        {/* Right: Day/Night Mode Toggle + Let's Collaborate Pill + Mobile Menu */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isLight ? "Switch to dark mode" : "Switch to day mode"}
            title={isLight ? "Switch to dark mode" : "Switch to day mode"}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--surface-card)] text-[var(--text-secondary)] transition-colors hover:border-[var(--hairline-hover)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)]"
          >
            {isLight ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4 text-amber-300/90" aria-hidden="true" />
            )}
          </button>

          <a
            href="#contact"
            onClick={(e) => handleNavClick(e, "contact")}
            className="group hidden items-center gap-2.5 rounded-full bg-[var(--cta-bg)] py-1.5 pr-1.5 pl-4 font-sans text-[12px] font-medium tracking-[-0.01em] text-[var(--cta-text)] transition-colors hover:bg-[var(--cta-bg-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)] sm:inline-flex"
          >
            <span>Let&apos;s Collaborate</span>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--cta-badge-bg)] text-[var(--cta-badge-text)] transition-transform duration-200 group-hover:scale-105">
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--surface-card)] text-[var(--text-body)] transition-colors hover:border-[var(--hairline-hover)] hover:text-[var(--text-primary)] md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[var(--hairline)] bg-[var(--bg-canvas)]/95 px-6 py-5 backdrop-blur-lg md:hidden">
          <nav aria-label="Mobile sections" className="flex flex-col gap-3.5">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.sectionId;
              return (
                <a
                  key={link.sectionId}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.sectionId)}
                  className={`font-sans text-sm font-medium transition-colors ${
                    isActive
                      ? "text-[var(--text-primary)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {formatNavLabel(link.label, link.sectionId)}
                </a>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
