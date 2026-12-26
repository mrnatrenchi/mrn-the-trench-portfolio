"use client";

import { useCallback, useRef, useState } from "react";
import { MotionConfig } from "framer-motion";
import { PROFILE, type ProjectItem } from "@/data/portfolio";
import type { RectLike } from "@/lib/matchCutController";
import { PreIntroOverlay } from "@/components/canvas/PreIntroOverlay";
import { Navbar } from "@/components/chrome/Navbar";
import { SocialSidebar } from "@/components/chrome/SocialSidebar";
import { AskTrenchWidget } from "@/components/chrome/AskTrenchWidget";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { SkillsMarqueeSection } from "@/components/sections/SkillsMarqueeSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { CredentialsSection } from "@/components/sections/CredentialsSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { ContactFooterSection } from "@/components/sections/ContactFooterSection";
import { ProjectDetailModal } from "@/components/modals/ProjectDetailModal";
import { LivePreviewModal } from "@/components/modals/LivePreviewModal";
import { MessageComposerModal } from "@/components/modals/MessageComposerModal";

export function PortfolioExperience() {
  const armillarySlotRef = useRef<HTMLDivElement | null>(null);
  const [introActive, setIntroActive] = useState(true);
  const [introSessionKey, setIntroSessionKey] = useState(0);
  const [revealProgress, setRevealProgress] = useState(0);
  const [handoffTimeSec, setHandoffTimeSec] = useState(0);

  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const [livePreviewProject, setLivePreviewProject] =
    useState<ProjectItem | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerPreset, setComposerPreset] = useState("");
  const [composerNotice, setComposerNotice] = useState<string | null>(null);

  const getArmillaryTargetRect = useCallback((): RectLike | null => {
    const el = armillarySlotRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
    };
  }, []);

  const handleIntroComplete = useCallback((timeSec: number) => {
    setHandoffTimeSec(timeSec);
    setRevealProgress(1);
    setIntroActive(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    setRevealProgress(0);
    setIntroSessionKey((prev) => prev + 1);
    setIntroActive(true);
  }, []);

  const openMessageComposer = useCallback(
    (presetMessage = "", notice: string | null = null) => {
      setComposerPreset(presetMessage);
      setComposerNotice(notice);
      setComposerOpen(true);
    },
    []
  );

  const handleResumeClick = useCallback(() => {
    if (PROFILE.resumeUrl) {
      const link = document.createElement("a");
      link.href = PROFILE.resumeUrl;
      link.download = "Marian-Mindoro-Resume.pdf";
      link.rel = "noopener noreferrer";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    openMessageComposer(
      "Hi Marian, I would like to request the latest copy of your résumé.",
      "Marian's résumé PDF is currently shared upon direct request. Use the composer below to prepare a quick request."
    );
  }, [openMessageComposer]);

  const backgroundInert =
    introActive ||
    selectedProject !== null ||
    livePreviewProject !== null ||
    composerOpen;

  return (
    <MotionConfig reducedMotion="user">
      <div className="studio-atmosphere relative min-h-screen text-[var(--text-primary)]">
        {/* Single Shared Tactile Film-Grain Texture Layer across Intro & Portfolio (Zero Duplication, Zero Gridlines) */}
        <div
          aria-hidden="true"
          className="studio-grain pointer-events-none fixed inset-0 z-[60]"
        />

        {/* Pre-Intro White Rabbit Overlay & 2.2s Match-Cut Choreography */}
        {introActive && (
          <PreIntroOverlay
            key={introSessionKey}
            active={introActive}
            getArmillaryTargetRect={getArmillaryTargetRect}
            onRevealChange={setRevealProgress}
            onComplete={handleIntroComplete}
          />
        )}

        {/* Background Portfolio Surface — inert while intro or modal dialog is active */}
        <div className="relative z-10" inert={backgroundInert || undefined}>
          {/* Global Persistent Chrome */}
          <Navbar revealProgress={introActive ? revealProgress : 1} />
          <SocialSidebar
            revealProgress={introActive ? revealProgress : 1}
            onEmailClick={() => openMessageComposer()}
          />
          <AskTrenchWidget
            revealProgress={introActive ? revealProgress : 1}
            onSelectProject={setSelectedProject}
            onOpenMessageComposer={(preset) =>
              openMessageComposer(preset ?? "")
            }
            onResumeClick={handleResumeClick}
          />

          {/* Editorial Portfolio Sections */}
          <main>
            <HeroSection
              armillarySlotRef={armillarySlotRef}
              revealProgress={introActive ? revealProgress : 1}
              sphereVisible={!introActive || revealProgress > 0.72}
              handoffTimeSec={handoffTimeSec}
              onResumeClick={handleResumeClick}
            />

            <AboutSection />

            <SkillsMarqueeSection />

            <ProjectsSection
              onSelectProject={setSelectedProject}
              onOpenLivePreview={setLivePreviewProject}
            />

            <CredentialsSection />

            <ExperienceSection />

            <ContactFooterSection
              onResumeClick={handleResumeClick}
              onOpenMessageComposer={(preset) =>
                openMessageComposer(preset ?? "")
              }
              onReplayIntro={handleReplayIntro}
            />
          </main>
        </div>

        {/* Focused Interactive Modals */}
        <ProjectDetailModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onInquire={(preset) => openMessageComposer(preset)}
          onOpenLivePreview={(project) => setLivePreviewProject(project)}
        />

        <LivePreviewModal
          project={livePreviewProject}
          onClose={() => setLivePreviewProject(null)}
        />


        <MessageComposerModal
          open={composerOpen}
          initialMessage={composerPreset}
          notice={composerNotice}
          onClose={() => setComposerOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}
