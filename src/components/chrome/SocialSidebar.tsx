"use client";

import { PROFILE } from "@/data/portfolio";
import {
  GitHubIcon,
  LinkedInIcon,
  MailOutlineIcon,
} from "@/components/icons/BrandIcons";

export interface SocialSidebarProps {
  revealProgress: number;
  onEmailClick: () => void;
}

/**
 * Fixed far-left vertical minimalist social rail visible across all chapters after the intro:
 *   1. Email (envelope outline)
 *   2. LinkedIn (square "in" outline)
 *   3. GitHub (cat outline)
 */
export function SocialSidebar({
  revealProgress,
  onEmailClick,
}: SocialSidebarProps) {
  const isVisible = revealProgress > 0.1;

  return (
    <aside
      aria-label="Social links"
      style={{
        opacity: revealProgress,
        transform: `translate3d(${(1 - revealProgress) * -12}px, -50%, 0)`,
      }}
      className={`fixed top-1/2 left-5 z-30 hidden flex-col items-center gap-5 lg:flex ${
        isVisible ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      {/* 1. Email */}
      {PROFILE.email ? (
        <a
          href={`mailto:${PROFILE.email}`}
          aria-label="Send email to Marian Mindoro"
          title="Email"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-body)] transition-all hover:scale-110 hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
        >
          <MailOutlineIcon className="h-[17px] w-[17px]" />
        </a>
      ) : (
        <button
          type="button"
          onClick={onEmailClick}
          aria-label="Open message composer"
          title="Email / Send a Message"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--text-body)] transition-all hover:scale-110 hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
        >
          <MailOutlineIcon className="h-[17px] w-[17px]" />
        </button>
      )}

      {/* 2. LinkedIn */}
      {PROFILE.linkedinUrl ? (
        <a
          href={PROFILE.linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn profile"
          title="LinkedIn"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-body)] transition-all hover:scale-110 hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
        >
          <LinkedInIcon className="h-[17px] w-[17px]" />
        </a>
      ) : (
        <a
          href="#contact"
          aria-label="LinkedIn contact details"
          title="LinkedIn"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] transition-all hover:scale-110 hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
        >
          <LinkedInIcon className="h-[17px] w-[17px]" />
        </a>
      )}

      {/* 3. GitHub */}
      <a
        href={PROFILE.githubUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="GitHub profile"
        title="GitHub"
        className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-body)] transition-all hover:scale-110 hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
      >
        <GitHubIcon className="h-[17px] w-[17px]" />
      </a>
    </aside>
  );
}
