export const MATCH_CUT_DURATION_MS = 6400;
export const REDUCED_MOTION_DURATION_MS = 280;

export type ClayPoseId =
  | "idle"
  | "point"
  | "check"
  | "urgent"
  | "crouch"
  | "leap"
  | "dive";

export interface IdleStopMotionState {
  pose: "idle" | "point";
  microY: number;
  microTilt: number;
  scaleX: number;
  scaleY: number;
  watchHighlight: number;
}

export interface MatchCutFrameState {
  progress: number;
  ctaOpacity: number;
  ctaScale: number;
  clayPose: ClayPoseId;
  clayOpacity: number;
  clayScaleX: number;
  clayScaleY: number;
  clayTilt: number;
  /** Eye-level subtle-purple black-hole vortex opening beneath feet during User POV */
  portalOpen: number;
  /** Upward mid-air leap arc in User POV */
  rabbitJumpArc: number;
  /** 0 -> 1 complete head-first dive straight down into the black-hole vortex (reaches 1 BEFORE well opens) */
  povDiveProgress: number;
  /** Smooth curved subtle-purple gravitational wave radiating outward upon jumping in */
  rippleProgress: number;
  /** 0 -> 1 smooth camera plunge into the black-hole event horizon right after the rabbit disappears */
  povCameraPush: number;
  /** 0 -> 1 smooth non-harsh crossfade from User-POV black hole plunge into Bird's-Eye Space Well */
  birdsEyeBlend: number;
  /** 0 -> 1 -> 0 presence of the organic chaotic Space Well interior */
  spaceWellIntensity: number;
  /** Continuous upward spiral flow rushing past the Space Well walls */
  wellFlow: number;
  /** 0 -> 1 -> 0 dizzy vertigo & chaotic swirl intensity while falling inside the Space Well */
  dizzyIntensity: number;
  /** Continuous chaotic tumbling spin angle (radians) for the fazed falling rabbit */
  rabbitSpinRad: number;
  /** 0 -> 1 rabbit dissolves into swirling cosmic dust & constellation mesh inside the well */
  constellationForm: number;
  /** 0 -> 1 constellation fragments spiral outward leaving only the intact glowing pocket watch */
  constellationBreak: number;
  /** 0 -> 1 clock focus & zoom-in starting ALREADY WHILE falling inside the Space Well */
  clockZoomIn: number;
  /** Physical optical camera dolly magnification (1.0 -> ~4.65 -> 1.0) transforming the entire Space Well world */
  cameraDollyScale: number;
  /** Subtle camera bank/roll (radians) during dizzy well fall, steadying to 0 as camera locks onto the clock */
  cameraRollRad: number;
  /** 0 -> 1 -> 0 visibility of Roman numerals, 4 spinning gears & subtle glow burst at peak zoom */
  clockDetailReveal: number;
  /** 0 -> 1 smooth zoom-out shrinking & snapping the watch cleanly onto #hero-armillary-slot */
  clockPullBack: number;
  armillaryMorph: number;
  overlayOpacity: number;
  heroRevealProgress: number;
  isComplete: boolean;
}

export interface RectLike {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface MatchCutTarget {
  mode: "land-on-slot" | "center-crossfade";
  x: number;
  y: number;
  radius: number;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function windowProgress(t: number, start: number, end: number): number {
  if (end <= start) return t >= end ? 1 : 0;
  return clamp01((t - start) / (end - start));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

/**
 * Quantizes continuous time onto discrete stop-motion animation intervals (e.g. 8-10 fps)
 * so the handcrafted clay character moves with charming tactile frame-by-frame pauses and settles.
 */
export function quantizeStopMotion(timeSec: number, fps = 10): number {
  if (fps <= 0) return timeSec;
  const safe = Math.max(0, timeSec);
  return Math.floor(safe * fps + 1e-9) / fps;
}

/**
 * Evaluates the opening idle acting loop of the handcrafted stop-motion clay White Rabbit:
 * gently alternates between alertly sizing up the viewer and unmistakably pointing at his
 * Hero-matched pocket watch with tiny tactile stop-motion pauses and head/body settles.
 */
export function evaluateIdleStopMotion(
  timeSec: number,
  reducedMotion: boolean
): IdleStopMotionState {
  if (reducedMotion) {
    return {
      pose: "point",
      microY: 0,
      microTilt: 0,
      scaleX: 1,
      scaleY: 1,
      watchHighlight: 0.45,
    };
  }

  const stepped = quantizeStopMotion(timeSec, 8);
  const cycle = stepped % 4.8;
  const isPointing = cycle >= 1.6 && cycle < 4.1;
  const pose: "idle" | "point" = isPointing ? "point" : "idle";

  const stepIndex = Math.round(stepped * 8);
  const subtleBob = stepIndex % 6 === 0 ? -1.4 : stepIndex % 6 === 3 ? 1.1 : 0;

  if (isPointing) {
    const localPoint = cycle - 1.6;
    const tapAccent =
      (localPoint >= 0.12 && localPoint < 0.38) ||
      (localPoint >= 1.25 && localPoint < 1.5);
    return {
      pose,
      microY: tapAccent ? -2.2 : subtleBob * 0.65,
      microTilt: tapAccent ? -0.014 : 0.004,
      scaleX: tapAccent ? 1.008 : 1.0,
      scaleY: tapAccent ? 0.994 : 1.0,
      watchHighlight: tapAccent ? 0.92 : 0.62,
    };
  }

  return {
    pose,
    microY: subtleBob,
    microTilt: stepIndex % 8 < 4 ? -0.006 : 0.008,
    scaleX: 1.0,
    scaleY: stepIndex % 6 === 0 ? 1.007 : 1.0,
    watchHighlight: 0.18,
  };
}

/**
 * Evaluates the continuous 6.4s cinematic sequence:
 *
 *   1. User-POV Jump Into Subtle-Purple Black Hole (0.00s - 1.92s):
 *      Crouch opens organic curved subtle-purple black-hole vortex -> full mid-air leap ->
 *      complete head-first dive straight down inside the singularity with smooth curved gravitational waves.
 *   2. Seamless Non-Harsh Plunge Into the Space Well (1.92s - 2.60s):
 *      Camera glides continuously down into the dark event horizon (`birdsEyeBlend: 0 -> 1`)
 *      emerging seamlessly ALREADY INSIDE the cylindrical dark-space well walls.
 *   3. Chaotic, Dizzy Spinning Fall + Early Clock Focus & Zoom-In (2.05s - 5.18s):
 *      Fazed rabbit tumbles & spins end-over-end (`rabbitSpinRad`) with dizzying ghost afterimages
 *      and swirling organic cosmic debris, dissolving into constellation shards WHILE the camera
 *      ALREADY locks focus onto the intact glowing pocket watch and zooms smoothly into its
 *      Roman numerals and 4 spinning gears.
 *   4. Smooth Zoom-Out & Seamless Landing on Hero Page (5.18s - 6.40s):
 *      Camera zooms out cleanly, snapping the orbital clock emblem onto #hero-armillary-slot
 *      above "• THE TRENCH" while the unchanged Hero page settles smoothly upward.
 */
export function evaluateMatchCut(
  elapsedMs: number,
  reducedMotion: boolean
): MatchCutFrameState {
  const safeElapsed = Math.max(0, elapsedMs);

  if (reducedMotion) {
    const p = clamp01(safeElapsed / REDUCED_MOTION_DURATION_MS);
    const eased = easeOutCubic(p);
    return {
      progress: p,
      ctaOpacity: 1 - eased,
      ctaScale: 1,
      clayPose: "point",
      clayOpacity: 1 - eased,
      clayScaleX: 1,
      clayScaleY: 1,
      clayTilt: 0,
      portalOpen: 0,
      rabbitJumpArc: 0,
      povDiveProgress: 0,
      rippleProgress: 0,
      povCameraPush: 0,
      birdsEyeBlend: 0,
      spaceWellIntensity: 0,
      wellFlow: 0,
      dizzyIntensity: 0,
      rabbitSpinRad: 0,
      constellationForm: 0,
      constellationBreak: 0,
      clockZoomIn: 0,
      cameraDollyScale: 1,
      cameraRollRad: 0,
      clockDetailReveal: 0,
      clockPullBack: 0,
      armillaryMorph: 0,
      overlayOpacity: 1 - eased,
      heroRevealProgress: eased,
      isComplete: p >= 1,
    };
  }

  const t = clamp01(safeElapsed / MATCH_CUT_DURATION_MS);
  const clayStepSec = quantizeStopMotion(safeElapsed * 0.001, 10);
  const tClay = clamp01((clayStepSec * 1000) / MATCH_CUT_DURATION_MS);

  const ctaT = easeOutCubic(windowProgress(t, 0, 0.045));

  // Articulated stop-motion clay poses across Shot 1 (User POV) and Shot 2 (Dizzy Space Well tumble)
  let clayPose: ClayPoseId = "point";
  let clayScaleX = 1;
  let clayScaleY = 1;
  let clayTilt = 0;

  if (t < 0.032) {
    clayPose = "point";
    clayScaleX = 1.01;
    clayScaleY = 0.99;
    clayTilt = -0.015;
  } else if (t < 0.056) {
    clayPose = "check";
    clayScaleX = 0.99;
    clayScaleY = 1.015;
    clayTilt = 0.01;
  } else if (t < 0.084) {
    clayPose = "urgent";
    clayScaleX = 1.015;
    clayScaleY = 0.985;
    clayTilt = -0.025;
  } else if (t < 0.145) {
    clayPose = "crouch";
    const load = windowProgress(tClay, 0.084, 0.142);
    clayScaleX = 1.0 + load * 0.065;
    clayScaleY = 1.0 - load * 0.07;
    clayTilt = -0.02 - load * 0.04;
  } else if (t < 0.215) {
    clayPose = "leap";
    const stretch = Math.sin(windowProgress(tClay, 0.145, 0.215) * Math.PI);
    clayScaleX = 1.0 - stretch * 0.04;
    clayScaleY = 1.0 + stretch * 0.06;
    clayTilt = 0.03 - windowProgress(tClay, 0.145, 0.215) * 0.12;
  } else if (t < 0.305) {
    clayPose = "dive";
    const diveStretch = windowProgress(tClay, 0.215, 0.298);
    clayScaleX = 0.97 - diveStretch * 0.04;
    clayScaleY = 1.03 + diveStretch * 0.06;
    clayTilt = -0.04 - diveStretch * 0.05;
  } else {
    // Chaotic dizzy flailing alternation inside the Space Well
    const tumbleStep = Math.round(clayStepSec * 7.5);
    clayPose = tumbleStep % 3 === 0 ? "dive" : tumbleStep % 5 === 0 ? "urgent" : "leap";
    const dEnv = Math.sin(windowProgress(t, 0.31, 0.7) * Math.PI);
    const squash = Math.sin(clayStepSec * 16.5) * 0.055 * dEnv;
    clayScaleX = 1.0 + squash;
    clayScaleY = 1.0 - squash;
    clayTilt = 0;
  }

  // SHOT 1 (User POV): Smooth curved subtle-purple black hole opens -> full leap -> complete dive inside hole
  const portalOpen = easeOutCubic(windowProgress(t, 0.086, 0.165));
  const rabbitJumpArc = Math.sin(windowProgress(tClay, 0.14, 0.22) * Math.PI);
  const povDiveProgress = easeInOutCubic(windowProgress(t, 0.21, 0.296));
  const rippleProgress = easeOutCubic(windowProgress(t, 0.235, 0.365));
  const povCameraPush = easeInOutCubic(windowProgress(t, 0.278, 0.395));

  // SMOOTH NON-HARSH TRANSITION: continuous crossfade into Bird's-Eye Space Well ONLY AFTER povDive finishes
  const birdsEyeBlend = easeInOutCubic(windowProgress(t, 0.3, 0.405));

  // SHOT 2 (Already Inside the Chaotic Space Well): swirling dark-space well strata & vertigo spin
  const wellOut = 1 - easeInOutCubic(windowProgress(t, 0.69, 0.87));
  const spaceWellIntensity = birdsEyeBlend * wellOut;
  const wellFlow =
    windowProgress(t, 0.302, 0.72) * 5.8 +
    easeOutCubic(windowProgress(t, 0.72, 0.88)) * 0.85;

  // Dizzying abstract chaotic spin & disoriented motion of the fazed rabbit inside the well
  const dizzyIntensity = Math.sin(windowProgress(t, 0.305, 0.71) * Math.PI);
  const spinPhase = windowProgress(t, 0.305, 0.72);
  const rabbitSpinRad =
    spinPhase > 0
      ? spinPhase * Math.PI * 5.4 + Math.sin(spinPhase * Math.PI * 4.5) * 0.48
      : 0;

  // Dissolve from dizzy spinning clay rabbit -> constellation shards -> space stars
  const constellationForm = easeInOutCubic(windowProgress(t, 0.5, 0.64));
  const constellationBreak = easeInOutCubic(windowProgress(t, 0.61, 0.755));

  let clayOpacity = 1;
  if (t < 0.3) {
    clayOpacity = 1 - windowProgress(t, 0.28, 0.3);
  } else if (t < 0.385) {
    clayOpacity = easeOutCubic(windowProgress(t, 0.315, 0.38));
  } else {
    clayOpacity = 1 - easeInOutCubic(windowProgress(t, 0.5, 0.645));
  }

  // OVERLAPPING EARLY CLOCK FOCUS & ZOOM-IN: begins ALREADY WHILE falling & spinning inside the Space Well!
  const clockZoomIn = easeInOutCubic(windowProgress(t, 0.46, 0.8));
  const detailIn = easeOutCubic(windowProgress(t, 0.62, 0.76));
  const detailOut = 1 - easeInOutCubic(windowProgress(t, 0.83, 0.94));
  const clockDetailReveal = detailIn * detailOut;

  // SMOOTH ZOOM-OUT & SEAMLESS HERO LANDING
  const clockPullBack = easeInOutQuart(windowProgress(t, 0.81, 0.965));
  const armillaryMorph = easeInOutQuart(windowProgress(t, 0.815, 0.97));
  const heroRevealProgress = easeOutCubic(windowProgress(t, 0.84, 1.0));
  const overlayFade = easeOutCubic(windowProgress(t, 0.91, 1.0));

  // Exponential physical camera dolly (constant optical speed pushing INTO the clock, then pulling BACK OUT)
  const MAX_CAMERA_DOLLY = 4.65;
  const dollyProgress = clamp01(clockZoomIn * (1 - clockPullBack));
  const cameraDollyScale = Math.pow(MAX_CAMERA_DOLLY, dollyProgress);
  const cameraRollRad =
    t >= 0.305
      ? Math.sin((t - 0.305) * Math.PI * 3.2) *
        0.14 *
        dizzyIntensity *
        (1 - clockZoomIn * 0.9)
      : 0;

  return {
    progress: t,
    ctaOpacity: 1 - ctaT,
    ctaScale: 1 - 0.03 * ctaT,
    clayPose,
    clayOpacity,
    clayScaleX,
    clayScaleY,
    clayTilt,
    portalOpen,
    rabbitJumpArc,
    povDiveProgress,
    rippleProgress,
    povCameraPush,
    birdsEyeBlend,
    spaceWellIntensity,
    wellFlow,
    dizzyIntensity,
    rabbitSpinRad,
    constellationForm,
    constellationBreak,
    clockZoomIn,
    cameraDollyScale,
    cameraRollRad,
    clockDetailReveal,
    clockPullBack,
    armillaryMorph,
    overlayOpacity: 1 - overlayFade,
    heroRevealProgress,
    isComplete: t >= 1,
  };
}

export function resolveMatchCutTarget(
  rect: RectLike | null,
  viewport: { width: number; height: number }
): MatchCutTarget {
  const fallback: MatchCutTarget = {
    mode: "center-crossfade",
    x: viewport.width * 0.5,
    y: viewport.height * 0.5,
    radius: Math.min(viewport.width, viewport.height) * 0.16,
  };

  if (!rect || rect.width <= 0 || rect.height <= 0) {
    return fallback;
  }

  const centerX = rect.left + rect.width * 0.5;
  const centerY = rect.top + rect.height * 0.5;
  const inHorizontalBounds = centerX >= 0 && centerX <= viewport.width;
  const inVerticalBounds =
    rect.top >= -rect.height * 0.2 &&
    rect.top + rect.height <= viewport.height * 1.08 &&
    centerY >= 0 &&
    centerY <= viewport.height;

  if (!inHorizontalBounds || !inVerticalBounds) {
    return fallback;
  }

  return {
    mode: "land-on-slot",
    x: centerX,
    y: centerY,
    radius: Math.min(rect.width, rect.height) * 0.42,
  };
}

export function shouldHandleGlobalIntroKey(
  key: string,
  targetIsInteractive: boolean
): "skip" | "trigger" | "ignore" {
  if (key === "Escape") return "skip";
  if (key === "Enter" || key === " ") {
    return targetIsInteractive ? "ignore" : "trigger";
  }
  return "ignore";
}
