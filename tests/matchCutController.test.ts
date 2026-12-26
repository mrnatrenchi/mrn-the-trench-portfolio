import { describe, expect, it } from "vitest";
import {
  MATCH_CUT_DURATION_MS,
  evaluateIdleStopMotion,
  evaluateMatchCut,
  quantizeStopMotion,
  resolveMatchCutTarget,
  shouldHandleGlobalIntroKey,
} from "@/lib/matchCutController";

describe("matchCutController User-POV purple black-hole jump -> smooth plunge into Space Well -> dizzy spinning fall with overlapping clock zoom-in -> Hero landing", () => {
  it("quantizes time onto discrete stop-motion frame steps for tactile handcrafted clay cadence", () => {
    expect(quantizeStopMotion(0, 10)).toBe(0);
    expect(quantizeStopMotion(0.04, 10)).toBeCloseTo(0, 5);
    expect(quantizeStopMotion(0.14, 10)).toBeCloseTo(0.1, 5);
    expect(quantizeStopMotion(0.19, 10)).toBeCloseTo(0.1, 5);
    expect(quantizeStopMotion(0.21, 10)).toBeCloseTo(0.2, 5);
  });

  it("cycles the idle clay rabbit between alert glance and unmistakable pointing at the pocket watch", () => {
    const start = evaluateIdleStopMotion(0.2, false);
    expect(start.pose).toBe("idle");

    const pointing = evaluateIdleStopMotion(2.5, false);
    expect(pointing.pose).toBe("point");
    expect(pointing.watchHighlight).toBeGreaterThan(0.3);

    const reduced = evaluateIdleStopMotion(0.2, true);
    expect(reduced.pose).toBe("point");
    expect(reduced.microY).toBe(0);
    expect(reduced.microTilt).toBe(0);
  });

  it("completes the User-POV dive first, blends smoothly into the Space Well, spins the fazed rabbit, zooms to the clock WHILE falling, and lands cleanly on Hero", () => {
    expect(MATCH_CUT_DURATION_MS).toBe(6400);

    // Idle (t = 0): Clay rabbit pointing at watch, ZERO hole, ZERO well, ZERO spin
    const idle = evaluateMatchCut(0, false);
    expect(idle.ctaOpacity).toBe(1);
    expect(idle.clayPose).toBe("point");
    expect(idle.clayOpacity).toBe(1);
    expect(idle.portalOpen).toBe(0);
    expect(idle.povDiveProgress).toBe(0);
    expect(idle.birdsEyeBlend).toBe(0);
    expect(idle.spaceWellIntensity).toBe(0);
    expect(idle.rabbitSpinRad).toBe(0);
    expect(idle.clockZoomIn).toBe(0);
    expect(idle.cameraDollyScale).toBe(1);
    expect(idle.isComplete).toBe(false);

    // Shot 1 (User POV): Crouch -> Leap -> Complete Dive INSIDE the subtle-purple black hole BEFORE well opens
    const povCrouch = evaluateMatchCut(660, false);
    expect(povCrouch.ctaOpacity).toBe(0);
    expect(povCrouch.clayPose).toBe("crouch");
    expect(povCrouch.portalOpen).toBeGreaterThan(0.2);
    expect(povCrouch.birdsEyeBlend).toBe(0);

    const povLeap = evaluateMatchCut(1120, false);
    expect(povLeap.clayPose).toBe("leap");
    expect(povLeap.rabbitJumpArc).toBeGreaterThan(0.5);
    expect(povLeap.birdsEyeBlend).toBe(0);

    const povDive = evaluateMatchCut(1620, false);
    expect(povDive.clayPose).toBe("dive");
    expect(povDive.povDiveProgress).toBeGreaterThan(0.35);
    expect(povDive.povDiveProgress).toBeLessThan(1);
    expect(povDive.rippleProgress).toBeGreaterThan(0.05);
    expect(povDive.birdsEyeBlend).toBe(0);

    // Smooth non-harsh transition: right after povDive completes (~1.92s), birdsEyeBlend crossfades smoothly (0 < blend < 1)
    const smoothCrossfade = evaluateMatchCut(2180, false);
    expect(smoothCrossfade.povDiveProgress).toBe(1);
    expect(smoothCrossfade.birdsEyeBlend).toBeGreaterThan(0.15);
    expect(smoothCrossfade.birdsEyeBlend).toBeLessThan(0.85);

    // Shot 2 (Inside Space Well): Dizzy spinning abstract fall
    const earlyFall = evaluateMatchCut(2850, false);
    expect(earlyFall.birdsEyeBlend).toBe(1);
    expect(earlyFall.spaceWellIntensity).toBeGreaterThan(0.8);
    expect(Math.abs(earlyFall.rabbitSpinRad)).toBeGreaterThan(1.5);
    expect(earlyFall.dizzyIntensity).toBeGreaterThan(0.5);

    // Overlap check: WHILE still falling inside the Space Well, focus & zoom ALREADY starts toward the clock!
    const fallWithClockZoom = evaluateMatchCut(3750, false);
    expect(fallWithClockZoom.spaceWellIntensity).toBeGreaterThan(0.45);
    expect(Math.abs(fallWithClockZoom.rabbitSpinRad)).toBeGreaterThan(
      Math.abs(earlyFall.rabbitSpinRad)
    );
    expect(fallWithClockZoom.constellationForm).toBeGreaterThan(0.35);
    expect(fallWithClockZoom.clockZoomIn).toBeGreaterThan(0.15);
    expect(fallWithClockZoom.clockZoomIn).toBeLessThan(0.95);

    // Peak Clock Focus & Zoom-In: camera has physically dollied forward (cameraDollyScale > 3.5)
    const peakClock = evaluateMatchCut(5020, false);
    expect(peakClock.clayOpacity).toBe(0);
    expect(peakClock.clockZoomIn).toBeGreaterThan(0.9);
    expect(peakClock.cameraDollyScale).toBeGreaterThan(3.5);
    expect(peakClock.clockDetailReveal).toBeGreaterThan(0.65);
    expect(peakClock.clockPullBack).toBeLessThan(0.1);

    // Smooth Zoom-Out & Seamless Landing: camera physically dollies back out toward 1.0
    const landing = evaluateMatchCut(5860, false);
    expect(landing.clockPullBack).toBeGreaterThan(0.45);
    expect(landing.cameraDollyScale).toBeLessThan(peakClock.cameraDollyScale * 0.65);
    expect(landing.armillaryMorph).toBeGreaterThan(0.45);
    expect(landing.heroRevealProgress).toBeGreaterThan(0.3);

    const done = evaluateMatchCut(6400, false);
    expect(done.isComplete).toBe(true);
    expect(done.clockPullBack).toBe(1);
    expect(done.cameraDollyScale).toBeCloseTo(1, 3);
    expect(done.armillaryMorph).toBe(1);
    expect(done.overlayOpacity).toBe(0);
    expect(done.heroRevealProgress).toBe(1);
  });

  it("bypasses POV dive, Space Well spin, and clock zoom under prefers-reduced-motion", () => {
    const mid = evaluateMatchCut(140, true);
    expect(mid.portalOpen).toBe(0);
    expect(mid.povDiveProgress).toBe(0);
    expect(mid.birdsEyeBlend).toBe(0);
    expect(mid.spaceWellIntensity).toBe(0);
    expect(mid.rabbitSpinRad).toBe(0);
    expect(mid.clockZoomIn).toBe(0);
    expect(mid.cameraDollyScale).toBe(1);
    expect(mid.clockPullBack).toBe(0);
    expect(mid.armillaryMorph).toBe(0);
    expect(mid.overlayOpacity).toBeLessThan(1);
    expect(mid.overlayOpacity).toBeGreaterThan(0);

    const finished = evaluateMatchCut(300, true);
    expect(finished.isComplete).toBe(true);
    expect(finished.armillaryMorph).toBe(0);
    expect(finished.overlayOpacity).toBe(0);
    expect(finished.heroRevealProgress).toBe(1);
  });

  it("does not hijack Enter/Space when focus is already on an interactive button like SKIP", () => {
    expect(shouldHandleGlobalIntroKey("Escape", true)).toBe("skip");
    expect(shouldHandleGlobalIntroKey("Escape", false)).toBe("skip");
    expect(shouldHandleGlobalIntroKey("Enter", true)).toBe("ignore");
    expect(shouldHandleGlobalIntroKey(" ", true)).toBe("ignore");
    expect(shouldHandleGlobalIntroKey("Enter", false)).toBe("trigger");
    expect(shouldHandleGlobalIntroKey(" ", false)).toBe("trigger");
    expect(shouldHandleGlobalIntroKey("Tab", false)).toBe("ignore");
  });

  it("lands directly on #hero-armillary-slot when in viewport and falls back to center-crossfade if off-screen", () => {
    const desktopTarget = resolveMatchCutTarget(
      { left: 660, top: 84, width: 108, height: 108 },
      { width: 1440, height: 900 }
    );
    expect(desktopTarget.mode).toBe("land-on-slot");
    expect(desktopTarget.x).toBe(714);
    expect(desktopTarget.y).toBe(138);
    expect(desktopTarget.radius).toBeCloseTo(45.36, 1);

    const mobileOffscreen = resolveMatchCutTarget(
      { left: 40, top: 1020, width: 300, height: 300 },
      { width: 390, height: 844 }
    );
    expect(mobileOffscreen.mode).toBe("center-crossfade");
    expect(mobileOffscreen.x).toBe(195);
    expect(mobileOffscreen.y).toBe(422);
  });
});
