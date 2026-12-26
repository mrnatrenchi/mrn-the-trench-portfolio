"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { PROFILE } from "@/data/portfolio";
import { useDialogFocusTrap } from "@/hooks/useDialogFocusTrap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useTheme } from "@/hooks/useTheme";
import { drawChronometerClockFace } from "@/lib/chronometerRenderer";
import {
  evaluateIdleStopMotion,
  evaluateMatchCut,
  resolveMatchCutTarget,
  shouldHandleGlobalIntroKey,
  type ClayPoseId,
  type MatchCutTarget,
  type RectLike,
} from "@/lib/matchCutController";
import {
  createAntigravityRabbitMesh,
  createArmillaryRings,
  evaluateSpaceWellStratum,
  evaluateWireframeRippleHeight,
  generateAmbientDust,
  generateSpaceWellDebris,
  projectPoint3D,
  rotatePoint3D,
  type NodeTone,
  type SpaceWellDebrisItem,
} from "@/lib/rabbitGeometry";

export interface PreIntroOverlayProps {
  active: boolean;
  getArmillaryTargetRect: () => RectLike | null;
  onRevealChange: (progress: number) => void;
  onComplete: (handoffTimeSec: number) => void;
}

interface ClaySpriteConfig {
  id: ClayPoseId;
  src: string;
  flipX?: boolean;
}

const CLAY_SPRITE_MANIFEST: readonly ClaySpriteConfig[] = [
  { id: "idle", src: "/images/rabbit-frames/01-idle.jpg" },
  { id: "point", src: "/images/rabbit-frames/02-point.jpg" },
  { id: "check", src: "/images/rabbit-frames/03-check.jpg" },
  { id: "urgent", src: "/images/rabbit-frames/04-urgent.jpg" },
  { id: "crouch", src: "/images/rabbit-frames/05-crouch.jpg", flipX: true },
  { id: "leap", src: "/images/rabbit-frames/06-leap.jpg" },
  { id: "dive", src: "/images/rabbit-frames/07-dive.jpg" },
];

const SPRITE_WORK_SIZE = 720;
const SPACE_WELL_STRATA = 18;

function toneRgba(tone: NodeTone, alpha: number, isLight = false): string {
  if (isLight) {
    if (tone === "violet") return `rgba(124, 58, 237, ${alpha})`;
    if (tone === "cyan") return `rgba(6, 182, 212, ${alpha})`;
    return `rgba(79, 70, 229, ${alpha})`;
  }
  if (tone === "violet") return `rgba(139, 92, 246, ${alpha})`;
  if (tone === "cyan") return `rgba(56, 189, 248, ${alpha})`;
  return `rgba(226, 232, 240, ${alpha})`;
}

function debrisRgba(
  tone: SpaceWellDebrisItem["tone"],
  alpha: number,
  isLight: boolean
): string {
  if (isLight) {
    if (tone === "plum") return `rgba(192, 38, 211, ${alpha})`;
    if (tone === "violet") return `rgba(139, 92, 246, ${alpha})`;
    if (tone === "indigo") return `rgba(79, 70, 229, ${alpha})`;
    if (tone === "cyan") return `rgba(6, 182, 212, ${alpha})`;
    return `rgba(56, 189, 248, ${alpha})`;
  }
  if (tone === "plum") return `rgba(107, 33, 168, ${alpha})`;
  if (tone === "violet") return `rgba(139, 92, 246, ${alpha})`;
  if (tone === "indigo") return `rgba(67, 56, 202, ${alpha})`;
  if (tone === "cyan") return `rgba(56, 189, 248, ${alpha})`;
  return `rgba(203, 213, 225, ${alpha})`;
}

/**
 * Strips ONLY the exterior pure-black studio backdrop from a generated clay keyframe using
 * a border-seeded flood-fill + 1px anti-alias feather so the midnight-navy Victorian coat
 * and dark obsidian pocket watch remain 100% opaque over the scene backdrop.
 */
function buildMattedClaySprite(
  img: HTMLImageElement,
  flipX = false
): HTMLCanvasElement {
  const size = SPRITE_WORK_SIZE;
  const off = document.createElement("canvas");
  off.width = size;
  off.height = size;
  const octx = off.getContext("2d", { willReadFrequently: true });
  if (!octx) return off;

  octx.save();
  if (flipX) {
    octx.translate(size, 0);
    octx.scale(-1, 1);
  }
  octx.drawImage(img, 0, 0, size, size);
  octx.restore();

  const imgData = octx.getImageData(0, 0, size, size);
  const data = imgData.data;
  const total = size * size;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isExteriorBlack = (idx: number): boolean => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
    const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
    return maxC <= 20 && maxC - minC <= 12;
  };

  const enqueueIfBlack = (x: number, y: number) => {
    const idx = y * size + x;
    if (visited[idx] || !isExteriorBlack(idx)) return;
    visited[idx] = 1;
    queue[tail++] = idx;
  };

  for (let x = 0; x < size; x++) {
    enqueueIfBlack(x, 0);
    enqueueIfBlack(x, size - 1);
  }
  for (let y = 1; y < size - 1; y++) {
    enqueueIfBlack(0, y);
    enqueueIfBlack(size - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    data[idx * 4 + 3] = 0;

    const x = idx % size;
    const y = (idx - x) / size;

    if (x > 0) enqueueIfBlack(x - 1, y);
    if (x < size - 1) enqueueIfBlack(x + 1, y);
    if (y > 0) enqueueIfBlack(x, y - 1);
    if (y < size - 1) enqueueIfBlack(x, y + 1);
  }

  for (let y = 1; y < size - 1; y++) {
    const row = y * size;
    for (let x = 1; x < size - 1; x++) {
      const idx = row + x;
      if (visited[idx]) continue;
      const touchesBg =
        visited[idx - 1] ||
        visited[idx + 1] ||
        visited[idx - size] ||
        visited[idx + size];
      if (!touchesBg) continue;

      const p = idx * 4;
      const maxC = Math.max(data[p], data[p + 1], data[p + 2]);
      if (maxC < 44) {
        data[p + 3] = Math.max(0, Math.round(((maxC - 10) / 34) * 255));
      }
    }
  }

  octx.putImageData(imgData, 0, 0);
  return off;
}

/**
 * Draws an organic, curved subtle-purple black-hole / gravitational accretion vortex
 * beneath the jumping rabbit during Shot 1 (zero rigid CAD wireframe grid!).
 */
function drawBlackHoleVortexSurface(
  ctx: CanvasRenderingContext2D,
  cx: number,
  portalY: number,
  portalRx: number,
  portalRy: number,
  rippleProgress: number,
  tSec: number,
  alpha: number,
  isLight: boolean
) {
  if (alpha <= 0.008 || portalRx <= 2) return;

  // 1. Soft atmospheric subtle-purple gravitational lensing mist surrounding the black hole
  const mistRx = portalRx * 2.15;
  const mistRy = portalRy * 2.35;
  ctx.save();
  ctx.translate(cx, portalY);
  ctx.scale(1, Math.max(0.2, mistRy / mistRx));
  const mistGrad = ctx.createRadialGradient(0, 0, portalRx * 0.55, 0, 0, mistRx);
  if (isLight) {
    mistGrad.addColorStop(0, `rgba(49, 46, 129, ${0.72 * alpha})`);
    mistGrad.addColorStop(0.32, `rgba(124, 58, 237, ${0.38 * alpha})`);
    mistGrad.addColorStop(0.58, `rgba(14, 165, 233, ${0.24 * alpha})`);
    mistGrad.addColorStop(0.82, `rgba(192, 38, 211, ${0.1 * alpha})`);
    mistGrad.addColorStop(1, "rgba(243, 245, 249, 0)");
  } else {
    mistGrad.addColorStop(0, `rgba(2, 1, 6, ${0.98 * alpha})`);
    mistGrad.addColorStop(0.36, `rgba(76, 29, 149, ${0.34 * alpha})`);
    mistGrad.addColorStop(0.64, `rgba(109, 40, 217, ${0.15 * alpha})`);
    mistGrad.addColorStop(0.84, `rgba(30, 27, 75, ${0.07 * alpha})`);
    mistGrad.addColorStop(1, "rgba(6, 7, 11, 0)");
  }
  ctx.fillStyle = mistGrad;
  ctx.beginPath();
  ctx.arc(0, 0, mistRx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. Smooth curved swirling accretion ribbons & fluid subtle-purple gravitational waves
  const ribbonCount = 11;
  ctx.lineCap = "round";
  for (let i = 0; i < ribbonCount; i++) {
    const normR = i / (ribbonCount - 1);
    const waveLift =
      rippleProgress > 0
        ? evaluateWireframeRippleHeight(normR, rippleProgress) * 20
        : 0;
    const baseRx = portalRx * (0.94 + normR * 1.18);
    const baseRy = portalRy * (0.94 + normR * 1.24);
    const radialFade = Math.max(0, 1 - Math.pow(normR, 1.32));
    const crestGlow = Math.min(0.45, Math.abs(waveLift) * 0.03);
    const ribbonAlpha = (radialFade * 0.34 + crestGlow) * alpha;
    if (ribbonAlpha <= 0.01) continue;

    // Split each ring into 2 organic curved spiral accretion arcs rather than sterile full CAD rings
    const spinBase = tSec * (0.55 - normR * 0.28) + i * 1.18;
    for (let arc = 0; arc < 2; arc++) {
      const startA = spinBase + arc * Math.PI + Math.sin(i * 2.1) * 0.4;
      const spanA = Math.PI * (0.64 + (i % 3) * 0.1);
      const steps = 28;

      ctx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const f = s / steps;
        const a = startA + f * spanA;
        // Gentle organic spiral curvature & gravitational lensing undulation
        const spiralTighten = 1 - f * 0.07;
        const rippleDip = Math.sin(a * 2 + tSec * 2.2) * (1.8 + Math.abs(waveLift) * 0.2);
        const rx = baseRx * spiralTighten;
        const ry = baseRy * spiralTighten;
        const x = cx + Math.cos(a) * rx;
        const y = portalY + Math.sin(a) * ry - waveLift * 0.7 + rippleDip;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      // Feathered luminous amethyst / cyan bloom wash underneath
      ctx.strokeStyle = isLight
        ? i % 3 === 0
          ? `rgba(6, 182, 212, ${ribbonAlpha * 0.44})`
          : `rgba(139, 92, 246, ${ribbonAlpha * 0.46})`
        : `rgba(107, 33, 168, ${ribbonAlpha * 0.48})`;
      ctx.lineWidth = (isLight ? 5.2 : 4.2) + Math.abs(waveLift) * 0.24;
      ctx.stroke();

      // Radiant curved prism light filament along crest
      ctx.strokeStyle = isLight
        ? Math.abs(waveLift) > 4.2
          ? `rgba(240, 249, 255, ${Math.min(0.95, ribbonAlpha * 1.45)})`
          : i % 3 === 0
            ? `rgba(14, 165, 233, ${Math.min(0.9, ribbonAlpha * 1.15)})`
            : `rgba(168, 85, 247, ${Math.min(0.88, ribbonAlpha * 1.12)})`
        : Math.abs(waveLift) > 4.5
          ? `rgba(216, 180, 254, ${Math.min(0.75, ribbonAlpha * 1.18)})`
          : `rgba(139, 92, 246, ${ribbonAlpha * 0.85})`;
      ctx.lineWidth = isLight ? 1.45 : 1.15;
      ctx.stroke();
    }
  }

  // 3. Expanding smooth curved gravitational wave pulse triggered on rabbit impact
  if (rippleProgress > 0.02 && rippleProgress < 0.96) {
    const waveEnv = Math.sin(rippleProgress * Math.PI) * alpha;
    for (let w = 0; w < 2; w++) {
      const localW = Math.max(0, Math.min(1, rippleProgress * 1.15 - w * 0.16));
      if (localW <= 0) continue;
      const wRx = portalRx * (0.98 + localW * 1.05);
      const wRy = portalRy * (0.98 + localW * 1.12);
      const wAlpha = (1 - localW) * waveEnv * 0.58;

      ctx.beginPath();
      ctx.ellipse(cx, portalY, wRx, wRy, 0, 0, Math.PI * 2);
      ctx.strokeStyle = isLight
        ? w === 0
          ? `rgba(139, 92, 246, ${wAlpha * 0.56})`
          : `rgba(6, 182, 212, ${wAlpha * 0.52})`
        : `rgba(167, 139, 250, ${wAlpha * 0.42})`;
      ctx.lineWidth = (isLight ? 7.0 : 5.5) * (1 - localW * 0.5);
      ctx.stroke();

      ctx.strokeStyle = isLight
        ? w === 0
          ? `rgba(224, 242, 254, ${Math.min(0.95, wAlpha * 0.96)})`
          : `rgba(243, 232, 255, ${Math.min(0.92, wAlpha * 0.92)})`
        : `rgba(233, 213, 255, ${wAlpha * 0.72})`;
      ctx.lineWidth = isLight ? 1.55 : 1.2;
      ctx.stroke();
    }
  }

  // 4. Deep singularity event horizon + luminous prism photon rim
  ctx.beginPath();
  ctx.ellipse(cx, portalY, portalRx * 0.95, portalRy * 0.95, 0, 0, Math.PI * 2);
  const coreGrad = ctx.createRadialGradient(
    cx,
    portalY,
    portalRx * 0.06,
    cx,
    portalY,
    Math.max(2, portalRx * 0.98)
  );
  if (isLight) {
    coreGrad.addColorStop(0, `rgba(24, 22, 68, ${0.92 * alpha})`);
    coreGrad.addColorStop(0.58, `rgba(67, 56, 202, ${0.84 * alpha})`);
    coreGrad.addColorStop(0.86, `rgba(124, 58, 237, ${0.68 * alpha})`);
    coreGrad.addColorStop(1, `rgba(14, 165, 233, ${0.52 * alpha})`);
  } else {
    coreGrad.addColorStop(0, `rgba(1, 1, 4, ${0.99 * alpha})`);
    coreGrad.addColorStop(0.78, `rgba(6, 4, 14, ${0.96 * alpha})`);
    coreGrad.addColorStop(1, `rgba(124, 58, 237, ${0.38 * alpha})`);
  }
  ctx.fillStyle = coreGrad;
  ctx.fill();

  if (isLight) {
    ctx.strokeStyle = `rgba(56, 189, 248, ${0.46 * alpha})`;
    ctx.lineWidth = 4.2;
    ctx.stroke();
  }
  ctx.strokeStyle = isLight
    ? `rgba(224, 242, 254, ${0.86 * alpha})`
    : `rgba(196, 181, 253, ${0.52 * alpha})`;
  ctx.lineWidth = isLight ? 1.65 : 1.4;
  ctx.stroke();
}

function drawStarburst(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  tone: NodeTone,
  alpha: number,
  isLight: boolean,
  withCross = false
) {
  if (alpha <= 0.01) return;

  if (isLight) {
    const outerR = Math.max(3.6, radius * 4.4);
    const halo = ctx.createRadialGradient(x, y, 0, x, y, outerR);
    if (tone === "cyan") {
      halo.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, alpha * 1.15)})`);
      halo.addColorStop(0.22, `rgba(56, 189, 248, ${Math.min(1, alpha * 0.96)})`);
      halo.addColorStop(0.5, `rgba(6, 182, 212, ${alpha * 0.56})`);
      halo.addColorStop(1, "rgba(6, 182, 212, 0)");
    } else if (tone === "violet") {
      halo.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, alpha * 1.15)})`);
      halo.addColorStop(0.22, `rgba(192, 132, 252, ${Math.min(1, alpha * 0.96)})`);
      halo.addColorStop(0.5, `rgba(124, 58, 237, ${alpha * 0.58})`);
      halo.addColorStop(1, "rgba(124, 58, 237, 0)");
    } else {
      halo.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, alpha * 1.18)})`);
      halo.addColorStop(0.24, `rgba(129, 140, 248, ${Math.min(1, alpha * 0.95)})`);
      halo.addColorStop(0.52, `rgba(56, 189, 248, ${alpha * 0.52})`);
      halo.addColorStop(1, "rgba(79, 70, 229, 0)");
    }

    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, outerR, 0, Math.PI * 2);
    ctx.fill();

    // Crisp incandescent white core so each star visibly radiates on a bright Day canvas
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha * 0.98)})`;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.05, radius * 0.56), 0, Math.PI * 2);
    ctx.fill();

    if (withCross) {
      const arm = Math.max(6, radius * 3.8);
      ctx.lineCap = "round";

      // Soft colored bloom flare
      ctx.strokeStyle = toneRgba(tone, Math.min(0.85, alpha * 0.56), true);
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x - arm, y);
      ctx.lineTo(x + arm, y);
      ctx.moveTo(x, y - arm);
      ctx.lineTo(x, y + arm);
      ctx.stroke();

      // Bright incandescent inner starlight rays
      ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(1, alpha * 0.94)})`;
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.moveTo(x - arm * 0.88, y);
      ctx.lineTo(x + arm * 0.88, y);
      ctx.moveTo(x, y - arm * 0.88);
      ctx.lineTo(x, y + arm * 0.88);
      ctx.stroke();

      // Subtle diagonal sparkle cross for flagship constellation vertices
      const diag = arm * 0.48;
      ctx.strokeStyle = toneRgba(tone, Math.min(0.75, alpha * 0.45), true);
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(x - diag, y - diag);
      ctx.lineTo(x + diag, y + diag);
      ctx.moveTo(x + diag, y - diag);
      ctx.lineTo(x - diag, y + diag);
      ctx.stroke();
    }
    return;
  }

  const grad = ctx.createRadialGradient(x, y, 0, x, y, radius * 3.6);
  grad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, alpha * 1.18)})`);
  grad.addColorStop(0.28, toneRgba(tone, alpha * 0.85));
  grad.addColorStop(1, toneRgba(tone, 0));

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius * 3.6, 0, Math.PI * 2);
  ctx.fill();

  if (withCross) {
    const arm = radius * 3.1;
    ctx.strokeStyle = `rgba(248, 250, 252, ${alpha * 0.68})`;
    ctx.lineWidth = 0.72;
    ctx.beginPath();
    ctx.moveTo(x - arm, y);
    ctx.lineTo(x + arm, y);
    ctx.moveTo(x, y - arm);
    ctx.lineTo(x, y + arm);
    ctx.stroke();
  }
}

export function PreIntroOverlay({
  active,
  getArmillaryTargetRect,
  onRevealChange,
  onComplete,
}: PreIntroOverlayProps) {
  const reducedMotion = useReducedMotion();
  const { isLight } = useTheme();
  const isLightRef = useRef(isLight);
  const dialogRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const spritesRef = useRef<Partial<Record<ClayPoseId, HTMLCanvasElement>>>({});
  useDialogFocusTrap(dialogRef, active);

  const [stage, setStage] = useState<"idle" | "transitioning">("idle");
  const stageRef = useRef<"idle" | "transitioning">("idle");
  const transitionStartRef = useRef<number>(0);
  const completedRef = useRef<boolean>(false);
  const pointerRef = useRef({ x: 0, y: 0, smoothX: 0, smoothY: 0 });
  const targetRef = useRef<MatchCutTarget | null>(null);
  const lastRevealSentRef = useRef<number>(-1);

  const antigravityMesh = useMemo(() => createAntigravityRabbitMesh(), []);
  const armillaryRings = useMemo(() => createArmillaryRings(), []);
  const wellDebris = useMemo(() => generateSpaceWellDebris(78), []);
  const ambientDust = useMemo(() => generateAmbientDust(86), []);
  const nodeDriftSeeds = useMemo(
    () =>
      antigravityMesh.vertices.map((v, i) => {
        const angle = Math.atan2(v.y, v.x) + (((i * 19) % 10) - 5) * 0.1;
        const speed = 0.6 + ((i * 37) % 100) / 100;
        return {
          dx: Math.cos(angle) * speed,
          dy: Math.sin(angle) * speed - 0.22,
          delay: ((i * 29) % 100) / 360,
        };
      }),
    [antigravityMesh]
  );

  useEffect(() => {
    isLightRef.current = isLight;
  }, [isLight]);

  useEffect(() => {
    let cancelled = false;

    for (const item of CLAY_SPRITE_MANIFEST) {
      const img = new Image();
      img.decoding = "async";
      img.src = item.src;
      img.onload = () => {
        if (cancelled) return;
        spritesRef.current[item.id] = buildMattedClaySprite(
          img,
          Boolean(item.flipX)
        );
      };
    }

    return () => {
      cancelled = true;
    };
  }, []);

  const triggerMatchCut = useCallback(() => {
    if (stageRef.current === "transitioning" || completedRef.current) return;
    targetRef.current = resolveMatchCutTarget(getArmillaryTargetRect(), {
      width: window.innerWidth,
      height: window.innerHeight,
    });
    stageRef.current = "transitioning";
    transitionStartRef.current = performance.now();
    setStage("transitioning");
  }, [getArmillaryTargetRect]);

  const skipIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    document.body.style.overflow = "";
    onRevealChange(1);
    onComplete(performance.now() * 0.001);
  }, [onComplete, onRevealChange]);

  useEffect(() => {
    if (!active) return;
    stageRef.current = "idle";
    completedRef.current = false;
    transitionStartRef.current = 0;
    targetRef.current = null;
    lastRevealSentRef.current = -1;
  }, [active]);

  useEffect(() => {
    if (!active) {
      document.body.style.overflow = "";
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      const targetEl = e.target instanceof HTMLElement ? e.target : null;
      const isInteractive = Boolean(
        targetEl?.closest("button, a, input, textarea, select")
      );
      const action = shouldHandleGlobalIntroKey(e.key, isInteractive);
      if (action === "skip") {
        skipIntro();
      } else if (action === "trigger" && stageRef.current === "idle") {
        e.preventDefault();
        triggerMatchCut();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      document.body.style.overflow = previousOverflow || "";
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [active, skipIntro, triggerMatchCut]);

  // Main 60fps Canvas Loop:
  //   1. User-POV Jump Into Subtle-Purple Black Hole: smooth curved gravitational waves (zero wireframe!)
  //   2. Smooth Continuous Camera Plunge (`birdsEyeBlend: 0 -> 1`) right into the dark singularity core
  //   3. Inside the Space Well: organic enclosing dark-space well walls, chaotic tumbling cosmic shards &
  //      swirling wisps, abstract spinning dizzy rabbit with vertigo ghost afterimages
  //   4. Overlapping Early Clock Focus & Zoom-In (ALREADY zooming to Roman/4-gear clock WHILE falling!)
  //   5. Smooth Zoom-Out & Seamless Landing onto #hero-armillary-slot revealing the unchanged Hero page
  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (stageRef.current === "transitioning") {
        targetRef.current = resolveMatchCutTarget(getArmillaryTargetRect(), {
          width,
          height,
        });
      }
    };

    resize();
    window.addEventListener("resize", resize);

    const draw = (now: number) => {
      const light = isLightRef.current;
      const tSec = now * 0.001;
      const isTransitioning = stageRef.current === "transitioning";
      const elapsedMs = isTransitioning ? now - transitionStartRef.current : 0;
      const frame = isTransitioning
        ? evaluateMatchCut(elapsedMs, reducedMotion)
        : evaluateMatchCut(0, false);

      if (backdropRef.current) {
        backdropRef.current.style.opacity = String(frame.overlayOpacity);
      }

      const quantizedReveal = Math.round(frame.heroRevealProgress * 40) / 40;
      if (quantizedReveal !== lastRevealSentRef.current) {
        lastRevealSentRef.current = quantizedReveal;
        onRevealChange(frame.heroRevealProgress);
      }

      pointerRef.current.smoothX +=
        (pointerRef.current.x - pointerRef.current.smoothX) * 0.055;
      pointerRef.current.smoothY +=
        (pointerRef.current.y - pointerRef.current.smoothY) * 0.055;

      const px = reducedMotion ? 0 : pointerRef.current.smoothX;
      const py = reducedMotion ? 0 : pointerRef.current.smoothY;

      ctx.clearRect(0, 0, width, height);

      const minDim = Math.min(width, height);
      const cx = width * 0.5;
      const cy = height * 0.455;
      const portraitSize = Math.min(width * 0.62, height * 0.54, 420);
      const constellationScale = portraitSize * 0.42;

      // Subtle atmospheric dark-space veil inside the Space Well, lifting cleanly before Hero reveal
      const wellVeilAlpha =
        (isTransitioning ? Math.max(frame.spaceWellIntensity, frame.birdsEyeBlend * (1 - frame.clockPullBack)) : 0) *
        frame.overlayOpacity *
        (light ? 0.05 : 0.78);
      if (wellVeilAlpha > 0.01 && !reducedMotion) {
        ctx.fillStyle = light
          ? `rgba(248, 249, 252, ${wellVeilAlpha})`
          : `rgba(4, 3, 10, ${wellVeilAlpha})`;
        ctx.fillRect(0, 0, width, height);
      }

      const povWeight = (1 - frame.birdsEyeBlend) * frame.overlayOpacity;

      // Soft cool mist-slate gallery backdrop behind the White Rabbit in Day/Light Mode
      // so snowy white fur, ears, and paws read clearly and softly without harsh contrast
      if (light && povWeight > 0.01) {
        const haloR = Math.max(portraitSize * 0.92, minDim * 0.36);
        const rabbitMist = ctx.createRadialGradient(
          cx,
          cy + portraitSize * 0.02,
          portraitSize * 0.06,
          cx,
          cy + portraitSize * 0.02,
          haloR
        );
        rabbitMist.addColorStop(0, `rgba(198, 207, 224, ${0.52 * povWeight})`);
        rabbitMist.addColorStop(0.48, `rgba(216, 222, 236, ${0.34 * povWeight})`);
        rabbitMist.addColorStop(1, "rgba(243, 245, 249, 0)");
        ctx.fillStyle = rabbitMist;
        ctx.beginPath();
        ctx.arc(cx, cy + portraitSize * 0.02, haloR, 0, Math.PI * 2);
        ctx.fill();
      }

      // 1. Ambient Floating Stars (projected with subtle distant camera dolly parallax so stars rush past during camera zoom!)
      const starFade = (1 - frame.armillaryMorph * 0.85) * frame.overlayOpacity;
      const starDolly = Math.pow(frame.cameraDollyScale, 0.65);
      if (starFade > 0.01) {
        for (const d of ambientDust) {
          const riseShift = isTransitioning ? (frame.wellFlow * 0.16) % 2 : 0;
          let yNorm = d.y - riseShift;
          if (yNorm < -1.15) yNorm += 2.3;
          const driftX = reducedMotion ? 0 : Math.cos(tSec * 0.45 + d.phase) * 0.018;
          const rot = rotatePoint3D(
            { x: d.x + driftX, y: yNorm, z: d.z },
            -py * 0.05,
            px * 0.08
          );
          const proj = projectPoint3D(
            rot,
            4.2,
            4.5,
            cx,
            cy,
            constellationScale * 1.8 * starDolly
          );
          const twinkle = reducedMotion
            ? 0.36
            : 0.2 + 0.42 * (0.5 + 0.5 * Math.sin(tSec * 1.7 + d.phase));

          const starR =
            d.size * proj.scale * 0.62 * Math.pow(starDolly, 0.35);
          if (light) {
            const transitionBoost =
              frame.birdsEyeBlend > 0.08 ? 0.85 : 0.48;
            const lightStarAlpha = twinkle * starFade * transitionBoost;
            const starTone: NodeTone =
              d.color === "#8B5CF6"
                ? "violet"
                : d.color === "#38BDF8"
                  ? "cyan"
                  : "white";
            if (frame.birdsEyeBlend > 0.08) {
              const haloR = Math.max(2.6, starR * 3.1);
              const sGrad = ctx.createRadialGradient(
                proj.x,
                proj.y,
                0,
                proj.x,
                proj.y,
                haloR
              );
              sGrad.addColorStop(
                0,
                `rgba(255, 255, 255, ${Math.min(1, lightStarAlpha * 1.15)})`
              );
              sGrad.addColorStop(
                0.38,
                toneRgba(starTone, lightStarAlpha * 0.88, true)
              );
              sGrad.addColorStop(1, toneRgba(starTone, 0, true));
              ctx.fillStyle = sGrad;
              ctx.beginPath();
              ctx.arc(proj.x, proj.y, haloR, 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.fillStyle =
                d.color === "#E2E8F0"
                  ? "#6366F1"
                  : d.color === "#8B5CF6"
                    ? "#8B5CF6"
                    : "#0EA5E9";
              ctx.globalAlpha = lightStarAlpha;
              ctx.beginPath();
              ctx.arc(proj.x, proj.y, starR, 0, Math.PI * 2);
              ctx.fill();
            }
          } else {
            ctx.fillStyle = d.color;
            ctx.globalAlpha =
              twinkle * starFade * (frame.birdsEyeBlend > 0.1 ? 0.65 : 0.44);
            ctx.beginPath();
            ctx.arc(proj.x, proj.y, starR, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      }

      // =========================================================================
      // LAYER A — USER'S EYE-LEVEL POV (Smooth Curved Subtle-Purple Black Hole!)
      // Smoothly crossfades (`povWeight: 1 -> 0`) as camera plunges into the well
      // =========================================================================
      if (povWeight > 0.008) {
        const portalBaseRx = Math.min(width * 0.27, 232);
        const pushScale = 1 + frame.povCameraPush * 2.15;
        const portalY =
          height * 0.73 - frame.povCameraPush * (height * 0.73 - height * 0.5);
        const portalRx = portalBaseRx * frame.portalOpen * pushScale;
        const portalRy = portalRx * (0.24 + frame.povCameraPush * 0.44);

        // Smooth curved subtle-purple black-hole vortex surface (ZERO wireframe grid!)
        if (isTransitioning && frame.portalOpen > 0.01 && !reducedMotion) {
          drawBlackHoleVortexSurface(
            ctx,
            cx,
            portalY,
            portalRx,
            portalRy,
            frame.rippleProgress,
            tSec,
            frame.portalOpen * povWeight,
            light
          );
        }

        // User-POV Stop-Motion Clay Rabbit completing full jump & plunge INSIDE the black hole
        const idleMotion = evaluateIdleStopMotion(tSec, reducedMotion);
        const activePose: ClayPoseId = isTransitioning ? frame.clayPose : idleMotion.pose;
        const crouchDropY = isTransitioning && activePose === "crouch" ? 18 : 0;
        const jumpLiftY = -frame.rabbitJumpArc * 86;

        const fullPlungeTravel = portalY - cy + portraitSize * 0.62;
        const diveDropY = frame.povDiveProgress * fullPlungeTravel;
        const diveScale = 1 - frame.povDiveProgress * 0.28;

        const liveX =
          cx +
          (isTransitioning ? 0 : px * -7) +
          (activePose === "leap" ? -12 * frame.rabbitJumpArc : 0);
        const liveY =
          cy +
          (isTransitioning ? 0 : idleMotion.microY) +
          crouchDropY +
          jumpLiftY +
          diveDropY;
        const drawSize = portraitSize * diveScale;

        const spriteScaleX = isTransitioning ? frame.clayScaleX : idleMotion.scaleX;
        const spriteScaleY = isTransitioning ? frame.clayScaleY : idleMotion.scaleY;
        const spriteTilt =
          (isTransitioning ? frame.clayTilt : idleMotion.microTilt) +
          (reducedMotion ? 0 : px * 0.016 * (1 - frame.povDiveProgress));

        const applyPortalClip =
          isTransitioning &&
          frame.povDiveProgress > 0.01 &&
          frame.portalOpen > 0.25 &&
          !reducedMotion;

        if (applyPortalClip) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(width, 0);
          ctx.lineTo(width, portalY);
          ctx.lineTo(cx + portalRx, portalY);
          ctx.ellipse(cx, portalY, portalRx, portalRy, 0, 0, Math.PI, false);
          ctx.lineTo(0, portalY);
          ctx.closePath();
          ctx.clip();
        }

        const povClayAlpha =
          (frame.progress < 0.31 ? frame.clayOpacity : 0) * povWeight;
        const sprite =
          spritesRef.current[activePose] ??
          spritesRef.current.point ??
          spritesRef.current.idle;

        if (sprite && povClayAlpha > 0.01) {
          // Soft gallery floor shadow grounding the White Rabbit in Day/Light Mode
          if (light && frame.povDiveProgress < 0.35) {
            const groundFade = Math.max(0, 1 - frame.rabbitJumpArc * 0.7 - frame.povDiveProgress * 2.5);
            const gShadowR = drawSize * 0.24 * (1 - frame.rabbitJumpArc * 0.2);
            const gShadowY = cy + drawSize * 0.34;
            ctx.save();
            ctx.translate(cx, gShadowY);
            ctx.scale(1, 0.24);
            const gGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, gShadowR);
            gGrad.addColorStop(0, `rgba(30, 41, 59, ${0.2 * groundFade * povClayAlpha})`);
            gGrad.addColorStop(1, "rgba(30, 41, 59, 0)");
            ctx.fillStyle = gGrad;
            ctx.beginPath();
            ctx.arc(0, 0, gShadowR, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          ctx.save();
          ctx.translate(liveX, liveY);
          ctx.rotate(spriteTilt);
          ctx.scale(spriteScaleX, spriteScaleY);
          ctx.globalAlpha = povClayAlpha;
          if (light) {
            ctx.shadowColor = "rgba(30, 41, 59, 0.18)";
            ctx.shadowBlur = 14;
            ctx.shadowOffsetY = 4;
          }
          ctx.drawImage(
            sprite,
            -drawSize * 0.5,
            -drawSize * 0.5,
            drawSize,
            drawSize
          );
          ctx.shadowBlur = 0;
          ctx.shadowColor = "transparent";

          if (
            !isTransitioning &&
            idleMotion.watchHighlight > 0.25 &&
            (activePose === "idle" || activePose === "point")
          ) {
            const wX = drawSize * 0.048;
            const wY = -drawSize * 0.085;
            const wR = drawSize * 0.044;
            ctx.strokeStyle = toneRgba(
              "cyan",
              idleMotion.watchHighlight * 0.48 * povClayAlpha,
              light
            );
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.arc(wX, wY, wR * 1.15, 0, Math.PI * 2);
            ctx.stroke();
          }

          ctx.restore();
          ctx.globalAlpha = 1;
        }

        if (applyPortalClip) {
          ctx.restore();
        }
      }

      // Velvety plunge bridge during crossfade (soft misty twilight in Light Mode; deep space in Dark Mode)
      if (
        isTransitioning &&
        frame.birdsEyeBlend > 0.01 &&
        frame.birdsEyeBlend < 0.99 &&
        !reducedMotion
      ) {
        const bridgeAlpha = Math.sin(frame.birdsEyeBlend * Math.PI) * (light ? 0.42 : 0.52);
        const bridgeGrad = ctx.createRadialGradient(
          cx,
          height * 0.5,
          minDim * 0.05,
          cx,
          height * 0.5,
          Math.hypot(width, height) * 0.55
        );
        if (light) {
          bridgeGrad.addColorStop(0, `rgba(67, 56, 202, ${bridgeAlpha * 0.88})`);
          bridgeGrad.addColorStop(0.38, `rgba(124, 58, 237, ${bridgeAlpha * 0.62})`);
          bridgeGrad.addColorStop(0.7, `rgba(14, 165, 233, ${bridgeAlpha * 0.36})`);
          bridgeGrad.addColorStop(1, `rgba(238, 242, 255, ${bridgeAlpha * 0.72})`);
        } else {
          bridgeGrad.addColorStop(0, `rgba(2, 1, 6, ${bridgeAlpha})`);
          bridgeGrad.addColorStop(0.55, `rgba(46, 16, 101, ${bridgeAlpha * 0.48})`);
          bridgeGrad.addColorStop(1, `rgba(4, 3, 10, ${bridgeAlpha * 0.85})`);
        }
        ctx.fillStyle = bridgeGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // =========================================================================
      // LAYER B — ALREADY INSIDE THE CHAOTIC SPACE WELL (Bird's-Eye View!)
      //   Unified 3D Parallax Camera Dolly: THE CAMERA pans, banks, flies PAST the
      //   enclosing Space Well walls, cosmic shards, and spinning fazed rabbit
      //   straight INTO the stationary pocket watch, then dollies BACK OUT to Hero!
      // =========================================================================
      const wellWeight = frame.birdsEyeBlend * frame.overlayOpacity;
      if (isTransitioning && wellWeight > 0.008 && !reducedMotion) {
        const wellAlpha = frame.spaceWellIntensity * frame.overlayOpacity;
        const spinPhase = frame.wellFlow * 0.52;
        const viewCy = height * 0.49;

        const resolvedTarget: MatchCutTarget = targetRef.current ?? {
          mode: "center-crossfade",
          x: cx,
          y: viewCy,
          radius: minDim * 0.16,
        };

        // Pocket watch sits at a natural FIXED world anchor inside the Space Well so the camera visibly pans & dollies into it
        const worldWatchX = cx + minDim * 0.072;
        const worldWatchY = viewCy - minDim * 0.042;
        const worldWatchR = Math.max(20, minDim * 0.078);

        // Moving Camera Look-At Target: pans smoothly from well center -> worldWatch -> pulls back aligning Hero slot
        const camTrack = Math.min(1, frame.clockZoomIn * 1.35);
        const camLookX = cx + (worldWatchX - cx) * camTrack;
        const camLookY = viewCy + (worldWatchY - viewCy) * camTrack;

        // Screen anchor where the camera's optical axis lands (center during push-in, shifting cleanly to Hero slot during pull-back)
        const lensAnchorX =
          resolvedTarget.mode === "land-on-slot"
            ? cx + (resolvedTarget.x - cx) * frame.clockPullBack
            : cx;
        const lensAnchorY =
          resolvedTarget.mode === "land-on-slot"
            ? viewCy + (resolvedTarget.y - viewCy) * frame.clockPullBack
            : viewCy;

        const cosCam = Math.cos(frame.cameraRollRad);
        const sinCam = Math.sin(frame.cameraRollRad);

        // Projects any world-space point (wx, wy) through the physically moving & dollying camera with 3D depth parallax!
        const projectWorld = (wx: number, wy: number, depthParallax: number) => {
          const pScale = Math.pow(frame.cameraDollyScale, depthParallax);
          const dx = wx - camLookX;
          const dy = wy - camLookY;
          const rx = dx * cosCam - dy * sinCam;
          const ry = dx * sinCam + dy * cosCam;
          return {
            x: lensAnchorX + rx * pScale,
            y: lensAnchorY + ry * pScale,
            scale: pScale,
          };
        };

        // 1. Organic Enclosing Space Well Interior (walls rush past the moving camera lens with strong foreground parallax!)
        if (wellAlpha > 0.01) {
          const abyssStratum = evaluateSpaceWellStratum(1, spinPhase, width, height);
          const abyssProj = projectWorld(abyssStratum.cx, abyssStratum.cy, 0.82);

          const wallGrad = ctx.createRadialGradient(
            abyssProj.x,
            abyssProj.y,
            Math.max(4, abyssStratum.radius * 0.45 * abyssProj.scale),
            lensAnchorX,
            lensAnchorY,
            Math.hypot(width, height) * 0.62 * Math.pow(frame.cameraDollyScale, 0.35)
          );
          if (light) {
            wallGrad.addColorStop(0, `rgba(30, 27, 88, ${0.78 * wellAlpha})`);
            wallGrad.addColorStop(0.24, `rgba(91, 33, 182, ${0.46 * wellAlpha})`);
            wallGrad.addColorStop(0.48, `rgba(79, 70, 229, ${0.26 * wellAlpha})`);
            wallGrad.addColorStop(0.74, `rgba(14, 165, 233, ${0.18 * wellAlpha})`);
            wallGrad.addColorStop(1, `rgba(238, 242, 255, ${0.58 * wellAlpha})`);
          } else {
            wallGrad.addColorStop(0, `rgba(1, 1, 5, ${0.98 * wellAlpha})`);
            wallGrad.addColorStop(0.2, `rgba(59, 7, 100, ${0.34 * wellAlpha})`);
            wallGrad.addColorStop(0.46, `rgba(49, 46, 129, ${0.2 * wellAlpha})`);
            wallGrad.addColorStop(0.76, `rgba(15, 11, 32, ${0.58 * wellAlpha})`);
            wallGrad.addColorStop(1, `rgba(2, 2, 7, ${0.92 * wellAlpha})`);
          }
          ctx.fillStyle = wallGrad;
          ctx.fillRect(0, 0, width, height);

          // Swirling organic nebula strata bands rushing past the camera as it dollies deeper into the Space Well
          const flowFrac = frame.wellFlow % 1;
          ctx.lineCap = "round";
          for (let i = 0; i < SPACE_WELL_STRATA; i++) {
            let u = 1 - (i + flowFrac) / SPACE_WELL_STRATA;
            if (u < 0.015) u += 1;
            const st = evaluateSpaceWellStratum(u, spinPhase, width, height);
            // Foreground well walls (low u) whip past the lens faster than deep abyss strata (high u)
            const wallParallax = 0.85 + (1 - u) * 0.62;
            const stProj = projectWorld(st.cx, st.cy, wallParallax);
            const scaledR = st.radius * stProj.scale;
            if (scaledR > Math.hypot(width, height) * 1.45) continue;

            const depthEnv = Math.sin(Math.min(1, u) * Math.PI);
            const bandAlpha = (0.09 + depthEnv * 0.3) * wellAlpha;
            if (bandAlpha <= 0.01) continue;

            for (let seg = 0; seg < 3; seg++) {
              const aStart =
                st.swirlAngle +
                frame.cameraRollRad +
                seg * ((Math.PI * 2) / 3) +
                (i % 4) * 0.42;
              const aSpan = Math.PI * (0.42 + ((i + seg) % 3) * 0.12);
              const steps = 16;

              ctx.beginPath();
              for (let s = 0; s <= steps; s++) {
                const f = s / steps;
                const a = aStart + f * aSpan;
                const wobble =
                  1 +
                  Math.sin(a * 3 + i * 1.3 + tSec * 2.1) * st.wobbleAmp +
                  Math.cos(a * 5 - tSec * 1.4) * (st.wobbleAmp * 0.45);
                const pxW = stProj.x + Math.cos(a) * scaledR * wobble;
                const pyW = stProj.y + Math.sin(a) * scaledR * st.ovalRatio * wobble;
                if (s === 0) ctx.moveTo(pxW, pyW);
                else ctx.lineTo(pxW, pyW);
              }

              const isCyanTint = (i + seg) % 7 === 0;
              const isPlumBand = (i + seg) % 2 === 0;

              ctx.strokeStyle = isCyanTint
                ? toneRgba("cyan", bandAlpha * (light ? 0.44 : 0.28), light)
                : isPlumBand
                  ? light
                    ? `rgba(147, 51, 234, ${bandAlpha * 0.44})`
                    : `rgba(88, 28, 135, ${bandAlpha * 0.42})`
                  : light
                    ? `rgba(59, 130, 246, ${bandAlpha * 0.38})`
                    : `rgba(67, 56, 202, ${bandAlpha * 0.34})`;
              ctx.lineWidth = (3.5 + (1 - u) * 14) * Math.min(2.2, stProj.scale) * (isCyanTint ? 0.58 : 1);
              ctx.stroke();

              ctx.strokeStyle = isCyanTint
                ? light
                  ? `rgba(125, 211, 252, ${Math.min(0.92, bandAlpha * 0.96)})`
                  : toneRgba("cyan", bandAlpha * 0.72, false)
                : light
                  ? `rgba(216, 180, 254, ${Math.min(0.88, bandAlpha * 0.85)})`
                  : `rgba(167, 139, 250, ${bandAlpha * 0.48})`;
              ctx.lineWidth = ((light ? 1.15 : 0.85) + (1 - u) * 0.8) * Math.min(1.8, stProj.scale);
              ctx.stroke();
            }
          }

          // Chaotic tumbling cosmic shards & wisps rushing radially past the dollying camera lens
          ctx.save();
          if (!light) ctx.globalCompositeOperation = "lighter";
          for (let i = 0; i < wellDebris.length; i++) {
            const item = wellDebris[i];
            let u = 1 - ((item.depthSeed + frame.wellFlow * 0.24) % 1);
            if (u < 0.02) u += 0.98;
            const st = evaluateSpaceWellStratum(u, spinPhase, width, height);
            const swirlA = item.angle + spinPhase * (1.2 + (1 - u) * 1.1) + u * 2.6;
            const rItem = st.radius * item.radialPos;
            const worldDx = st.cx + Math.cos(swirlA) * rItem;
            const worldDy = st.cy + Math.sin(swirlA) * rItem * st.ovalRatio;

            const debrisParallax = 0.88 + (1 - u) * 0.56;
            const dProj = projectWorld(worldDx, worldDy, debrisParallax);
            const itemAlpha = Math.sin(u * Math.PI) * wellAlpha * 0.72;
            if (itemAlpha <= 0.015) continue;

            if (item.kind === "shard") {
              const s = item.size * (0.45 + (1 - u) * 1.35) * Math.min(3, dProj.scale);
              ctx.save();
              ctx.translate(dProj.x, dProj.y);
              ctx.rotate(tSec * item.spinRate + item.angle + frame.cameraRollRad);
              ctx.fillStyle = debrisRgba(item.tone, itemAlpha * (light ? 0.88 : 0.78), light);
              ctx.beginPath();
              ctx.moveTo(-s * 0.65, -s * 0.25);
              ctx.lineTo(s * 0.15, -s * 0.7);
              ctx.lineTo(s * 0.72, s * 0.18);
              ctx.lineTo(-s * 0.22, s * 0.62);
              ctx.closePath();
              ctx.fill();
              if (light) {
                ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.85, itemAlpha * 0.72)})`;
                ctx.beginPath();
                ctx.moveTo(-s * 0.28, -s * 0.12);
                ctx.lineTo(s * 0.08, -s * 0.34);
                ctx.lineTo(s * 0.32, s * 0.08);
                ctx.lineTo(-s * 0.1, s * 0.26);
                ctx.closePath();
                ctx.fill();
              }
              ctx.restore();
            } else {
              const stCenterProj = projectWorld(st.cx, st.cy, debrisParallax);
              const wispWidth = item.size * (0.7 + (1 - u) * 0.8) * Math.min(2, dProj.scale);
              ctx.beginPath();
              ctx.arc(
                stCenterProj.x,
                stCenterProj.y,
                rItem * stCenterProj.scale,
                swirlA + frame.cameraRollRad,
                swirlA + frame.cameraRollRad + item.arcSpan * (0.6 + frame.dizzyIntensity * 0.75)
              );
              ctx.strokeStyle = debrisRgba(item.tone, itemAlpha * (light ? 0.74 : 0.62), light);
              ctx.lineWidth = light ? wispWidth * 1.45 : wispWidth;
              ctx.stroke();
              if (light) {
                ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(0.76, itemAlpha * 0.62)})`;
                ctx.lineWidth = Math.max(0.65, wispWidth * 0.42);
                ctx.stroke();
              }
            }
          }
          ctx.restore();

          // Bottomless jet-black well abyss pit receding cleanly in world space
          ctx.beginPath();
          ctx.ellipse(
            abyssProj.x,
            abyssProj.y,
            abyssStratum.radius * 0.96 * abyssProj.scale,
            abyssStratum.radius * abyssStratum.ovalRatio * 0.96 * abyssProj.scale,
            frame.cameraRollRad,
            0,
            Math.PI * 2
          );
          ctx.fillStyle = light
            ? `rgba(30, 27, 75, ${0.78 * wellAlpha})`
            : `rgba(1, 1, 4, ${0.96 * wellAlpha})`;
          ctx.fill();
        }

        // 2. Dizzy, Chaotic, Spinning Fazed Rabbit in World Space (camera flies RIGHT PAST him toward the watch!)
        const spiralRadius = minDim * 0.105 * frame.dizzyIntensity;
        const orbitAngle = frame.rabbitSpinRad * 0.68 + 0.6;
        // Rabbit orbits in world space slightly nearer to the camera lens (parallax = 1.22) than the watch plane (1.0)
        const worldRabbitX = cx - minDim * 0.04 + Math.cos(orbitAngle) * spiralRadius;
        const worldRabbitY = viewCy + minDim * 0.03 + Math.sin(orbitAngle) * spiralRadius * 0.82;
        const rabbitProj = projectWorld(worldRabbitX, worldRabbitY, 1.22);

        const fallScale = Math.max(0.56, 0.92 - frame.wellFlow * 0.045);
        const drawSize = portraitSize * fallScale * rabbitProj.scale;

        const wellClayAlpha =
          (frame.progress >= 0.3 ? frame.clayOpacity : 0) * wellWeight;
        const sprite =
          spritesRef.current[frame.clayPose] ??
          spritesRef.current.leap ??
          spritesRef.current.dive;

        if (sprite && wellClayAlpha > 0.01) {
          if (frame.dizzyIntensity > 0.08) {
            ctx.save();
            ctx.translate(rabbitProj.x, rabbitProj.y);
            if (!light) ctx.globalCompositeOperation = "lighter";
            for (let a = 0; a < 5; a++) {
              const rSwirl = drawSize * (0.32 + a * 0.085);
              const startA =
                frame.rabbitSpinRad * (a % 2 === 0 ? 1.15 : -0.95) +
                frame.cameraRollRad +
                a * 1.45;
              ctx.beginPath();
              ctx.arc(0, 0, rSwirl, startA, startA + 1.15 + (a % 2) * 0.45);
              if (light) {
                ctx.strokeStyle =
                  a % 2 === 0
                    ? `rgba(168, 85, 247, ${0.42 * frame.dizzyIntensity * wellClayAlpha})`
                    : `rgba(6, 182, 212, ${0.38 * frame.dizzyIntensity * wellClayAlpha})`;
                ctx.lineWidth = (a % 2 === 0 ? 5.2 : 3.6) * Math.min(2, rabbitProj.scale);
                ctx.stroke();
              }
              ctx.strokeStyle =
                a % 2 === 0
                  ? light
                    ? `rgba(243, 232, 255, ${0.86 * frame.dizzyIntensity * wellClayAlpha})`
                    : `rgba(167, 139, 250, ${0.38 * frame.dizzyIntensity * wellClayAlpha})`
                  : light
                    ? `rgba(224, 242, 254, ${0.84 * frame.dizzyIntensity * wellClayAlpha})`
                    : toneRgba("cyan", 0.32 * frame.dizzyIntensity * wellClayAlpha, false);
              ctx.lineWidth = (a % 2 === 0 ? 1.85 : 1.2) * Math.min(2, rabbitProj.scale);
              ctx.stroke();
            }
            ctx.restore();
          }

          // 3 spinning dizzy motion-echo afterimages trailing behind the fazed tumbling rabbit
          for (let g = 3; g >= 1; g--) {
            const lagAngle = frame.rabbitSpinRad - g * 0.24 + frame.cameraRollRad;
            const lagOrbit = orbitAngle - g * 0.22;
            const gWorldX = cx - minDim * 0.04 + Math.cos(lagOrbit) * spiralRadius * (1 + g * 0.04);
            const gWorldY = viewCy + minDim * 0.03 + Math.sin(lagOrbit) * spiralRadius * 0.82 * (1 + g * 0.04);
            const gProj = projectWorld(gWorldX, gWorldY, 1.22);
            ctx.save();
            ctx.translate(gProj.x, gProj.y);
            ctx.rotate(lagAngle);
            ctx.scale(-frame.clayScaleX, frame.clayScaleY);
            ctx.globalAlpha = wellClayAlpha * frame.dizzyIntensity * (0.17 / g);
            ctx.drawImage(sprite, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
            ctx.restore();
          }

          // Primary spinning fazed clay rabbit (with luminous cyan-violet glow aura as it ignites into stars in Day Mode)
          ctx.save();
          ctx.translate(rabbitProj.x, rabbitProj.y);
          ctx.rotate(frame.rabbitSpinRad + frame.cameraRollRad);
          ctx.scale(-frame.clayScaleX, frame.clayScaleY);
          ctx.globalAlpha = wellClayAlpha;
          if (light && frame.constellationForm > 0.02) {
            ctx.shadowColor = `rgba(56, 189, 248, ${Math.min(0.85, frame.constellationForm * 0.9)})`;
            ctx.shadowBlur = 24 * frame.constellationForm;
          }
          ctx.drawImage(sprite, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
          ctx.restore();
          ctx.globalAlpha = 1;
        }

        // 3. Spinning Constellation Dissolve & Outward Burst (projected through moving camera so shards fly past the lens!)
        const constellationFade =
          frame.constellationForm *
          Math.max(0, 1 - Math.max(0, (frame.constellationBreak - 0.48) / 0.52)) *
          wellWeight;

        if (constellationFade > 0.01) {
          // Luminous prismatic celestial nebula halo behind the dissolving rabbit in Day/Light Mode
          // so bright incandescent stars and glowing cyan/violet filaments radiate unmistakably on a light canvas
          if (light) {
            const auraR = Math.max(
              64,
              constellationScale * fallScale * rabbitProj.scale * (1.55 + frame.constellationBreak * 0.45)
            );
            const cAura = ctx.createRadialGradient(
              rabbitProj.x,
              rabbitProj.y,
              auraR * 0.04,
              rabbitProj.x,
              rabbitProj.y,
              auraR
            );
            cAura.addColorStop(0, `rgba(49, 46, 129, ${0.46 * constellationFade})`);
            cAura.addColorStop(0.32, `rgba(124, 58, 237, ${0.34 * constellationFade})`);
            cAura.addColorStop(0.62, `rgba(14, 165, 233, ${0.22 * constellationFade})`);
            cAura.addColorStop(0.84, `rgba(217, 70, 239, ${0.1 * constellationFade})`);
            cAura.addColorStop(1, "rgba(248, 250, 252, 0)");
            ctx.fillStyle = cAura;
            ctx.beginPath();
            ctx.arc(rabbitProj.x, rabbitProj.y, auraR, 0, Math.PI * 2);
            ctx.fill();
          }

          const rotY = Math.sin(tSec * 1.1) * 0.14;
          const rotX = Math.cos(tSec * 0.9) * 0.09;
          const rotZ = frame.rabbitSpinRad * 0.85 + frame.cameraRollRad;
          const pulseBoost =
            1 + Math.sin(tSec * 9.5) * 0.22 * Math.sin(frame.constellationBreak * Math.PI);

          const projectedVerts = antigravityMesh.vertices.map((v, idx) => {
            const seed = nodeDriftSeeds[idx];
            const localDrift = Math.max(
              0,
              Math.min(1, frame.constellationBreak * 1.35 - seed.delay)
            );
            const easedDrift = localDrift * localDrift;
            const spiralAngle = easedDrift * 2.2;
            const cosS = Math.cos(spiralAngle);
            const sinS = Math.sin(spiralAngle);
            const ox = v.x + seed.dx * easedDrift * 1.5;
            const oy = v.y + seed.dy * easedDrift * 1.4;
            const drifted = {
              x: ox * cosS - oy * sinS,
              y: ox * sinS + oy * cosS,
              z: v.z + (idx % 2 === 0 ? 0.3 : -0.3) * easedDrift,
            };
            const rotated = rotatePoint3D(drifted, rotX, rotY, rotZ);
            return {
              ...projectPoint3D(
                rotated,
                4.2,
                4.5,
                rabbitProj.x,
                rabbitProj.y,
                constellationScale * fallScale * rabbitProj.scale
              ),
              meta: v,
              localDrift,
            };
          });

          const edgeSurvival = Math.max(0, 1 - frame.constellationBreak * 1.45);
          if (edgeSurvival > 0.01) {
            const visibleEdges = Math.floor(
              antigravityMesh.edges.length * Math.min(1, frame.constellationForm * 1.28)
            );
            ctx.lineCap = "round";
            for (let e = 0; e < visibleEdges; e++) {
              const [aIdx, bIdx] = antigravityMesh.edges[e];
              const a = projectedVerts[aIdx];
              const b = projectedVerts[bIdx];
              const breakStagger = (e % 11) / 11;
              const localEdgeAlpha =
                Math.max(0, Math.min(1, edgeSurvival * 1.45 - breakStagger * 0.45)) *
                constellationFade *
                pulseBoost;
              if (localEdgeAlpha <= 0.01) continue;

              const edgeGrad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
              if (light) {
                // Pass 1: Vibrant soft chromatic bloom sheath
                const bloomGrad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
                bloomGrad.addColorStop(
                  0,
                  toneRgba(a.meta.tone, Math.min(0.62, 0.48 * localEdgeAlpha), true)
                );
                bloomGrad.addColorStop(
                  1,
                  toneRgba(b.meta.tone, Math.min(0.62, 0.48 * localEdgeAlpha), true)
                );
                ctx.strokeStyle = bloomGrad;
                ctx.lineWidth = 4.6;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();

                // Pass 2: Saturated luminous jewel filament
                edgeGrad.addColorStop(
                  0,
                  toneRgba(a.meta.tone, Math.min(0.98, 0.92 * localEdgeAlpha), true)
                );
                edgeGrad.addColorStop(
                  1,
                  toneRgba(b.meta.tone, Math.min(0.98, 0.92 * localEdgeAlpha), true)
                );
                ctx.strokeStyle = edgeGrad;
                ctx.lineWidth = 1.65;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();

                // Pass 3: Bright starlight core thread so lines visually glow
                ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(0.92, 0.78 * localEdgeAlpha)})`;
                ctx.lineWidth = 0.72;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
              } else {
                edgeGrad.addColorStop(
                  0,
                  toneRgba(a.meta.tone, Math.min(0.88, 0.7 * localEdgeAlpha), false)
                );
                edgeGrad.addColorStop(
                  1,
                  toneRgba(b.meta.tone, Math.min(0.88, 0.7 * localEdgeAlpha), false)
                );
                ctx.strokeStyle = edgeGrad;
                ctx.lineWidth = 1.0;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
              }
            }
          }

          ctx.save();
          if (!light) ctx.globalCompositeOperation = "lighter";
          for (let i = 0; i < projectedVerts.length; i++) {
            const p = projectedVerts[i];
            const revealDelay = (i / projectedVerts.length) * 0.25;
            const localReveal = Math.max(
              0,
              Math.min(1, (frame.constellationForm - revealDelay) / (1 - revealDelay))
            );
            if (localReveal <= 0) continue;

            const starAlpha =
              constellationFade * localReveal * (1 - p.localDrift * 0.72) * pulseBoost;
            const isStarHero =
              Boolean(p.meta.isEye) ||
              i === 2 ||
              i === 8 ||
              i === 22 ||
              i === 28 ||
              i === 32 ||
              i === 42 ||
              i === 47;

            drawStarburst(
              ctx,
              p.x,
              p.y,
              p.meta.size * p.scale * 0.84 * localReveal,
              p.meta.tone,
              Math.min(1, starAlpha),
              light,
              isStarHero
            );
          }
          ctx.restore();
        }

        // 4. STATIONARY WORLD-SPACE POCKET WATCH VIEWED THROUGH THE MOVING CAMERA:
        //    The camera dollies IN (`cameraDollyScale: 1 -> 4.65`) onto the stationary watch at (worldWatchX, worldWatchY),
        //    then dollies BACK OUT (`clockPullBack: 0 -> 1`) docking smoothly onto #hero-armillary-slot!
        const watchAppear = Math.min(
          1,
          Math.max(frame.clockZoomIn * 2.4, frame.constellationForm * 1.45)
        );
        if (watchAppear > 0.02) {
          const watchProj = projectWorld(worldWatchX, worldWatchY, 1.0);
          const dollyRadius = worldWatchR * watchProj.scale;

          // Smooth final scale alignment from worldWatchR -> resolvedTarget.radius as the camera pulls back to Hero
          const watchX = watchProj.x;
          const watchY = watchProj.y;
          const watchRadius =
            resolvedTarget.mode === "land-on-slot"
              ? dollyRadius + (resolvedTarget.radius - worldWatchR) * frame.clockPullBack
              : dollyRadius;

          const watchAlpha =
            watchAppear *
            (resolvedTarget.mode === "land-on-slot"
              ? Math.max(0, 1 - Math.max(0, (frame.progress - 0.92) / 0.08))
              : frame.overlayOpacity);

          if (
            watchAlpha > 0.01 &&
            Number.isFinite(watchX) &&
            Number.isFinite(watchY) &&
            watchRadius > 0.5
          ) {
            const coreDialRadius = Math.max(
              2,
              watchRadius * (1 - frame.armillaryMorph * 0.58)
            );

            ctx.save();
            if (!light) ctx.globalCompositeOperation = "lighter";
            const burstBoost = 1 + frame.clockDetailReveal * 0.65;
            const watchGlow = ctx.createRadialGradient(
              watchX,
              watchY,
              coreDialRadius * 0.18,
              watchX,
              watchY,
              watchRadius * 1.55
            );
            if (light) {
              watchGlow.addColorStop(0, `rgba(14, 165, 233, ${0.34 * burstBoost * watchAlpha})`);
              watchGlow.addColorStop(0.38, `rgba(139, 92, 246, ${0.24 * burstBoost * watchAlpha})`);
              watchGlow.addColorStop(0.72, `rgba(79, 70, 229, ${0.1 * burstBoost * watchAlpha})`);
              watchGlow.addColorStop(1, "rgba(243, 245, 249, 0)");
            } else {
              watchGlow.addColorStop(0, `rgba(56, 189, 248, ${0.2 * burstBoost * watchAlpha})`);
              watchGlow.addColorStop(0.46, `rgba(139, 92, 246, ${0.16 * burstBoost * watchAlpha})`);
              watchGlow.addColorStop(1, "rgba(4, 3, 10, 0)");
            }
            ctx.fillStyle = watchGlow;
            ctx.beginPath();
            ctx.arc(watchX, watchY, watchRadius * 1.55, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            const ringBlend = Math.min(
              1,
              frame.clockZoomIn * 0.26 + frame.armillaryMorph * 0.96
            );
            if (ringBlend > 0.02) {
              for (let rIdx = 0; rIdx < armillaryRings.length; rIdx++) {
                const ring = armillaryRings[rIdx];
                const ringR =
                  coreDialRadius * 1.06 +
                  (watchRadius * ring.radius - coreDialRadius * 1.06) *
                    Math.max(0.28, frame.armillaryMorph);
                const rx = ring.tiltX * ringBlend + tSec * ring.speedX;
                const ry = ring.tiltY * ringBlend + tSec * ring.speedY;
                const rz = ring.tiltZ * ringBlend + frame.cameraRollRad;

                ctx.beginPath();
                for (let s = 0; s <= ring.segments; s++) {
                  const a = (s / ring.segments) * Math.PI * 2;
                  const p = rotatePoint3D(
                    { x: Math.cos(a), y: Math.sin(a), z: 0 },
                    rx,
                    ry,
                    rz
                  );
                  const proj = projectPoint3D(p, 4.4, 4.5, watchX, watchY, ringR);
                  if (s === 0) ctx.moveTo(proj.x, proj.y);
                  else ctx.lineTo(proj.x, proj.y);
                }
                if (light) {
                  ctx.strokeStyle = toneRgba(
                    ring.tone,
                    0.28 * ringBlend * watchAlpha,
                    true
                  );
                  ctx.lineWidth = rIdx === 0 ? 4.0 : 2.8;
                  ctx.stroke();
                }
                ctx.strokeStyle = toneRgba(
                  ring.tone,
                  (ring.tone === "white" ? (light ? 0.72 : 0.52) : light ? 0.76 : 0.48) *
                    ringBlend *
                    watchAlpha,
                  light
                );
                ctx.lineWidth = rIdx === 0 ? 1.45 : rIdx < 3 ? 1.05 : 0.82;
                ctx.stroke();
              }
            }

            drawChronometerClockFace(ctx, {
              cx: watchX,
              cy: watchY,
              radius: coreDialRadius,
              isLight: light,
              alpha: watchAlpha,
              pocketWatchCrown: Math.max(0, 1 - frame.armillaryMorph),
              detailReveal: frame.clockDetailReveal,
              gearTimeSec: tSec,
            });
          }
        }
      }

      if (isTransitioning && frame.isComplete && !completedRef.current) {
        completedRef.current = true;
        document.body.style.overflow = "";
        onRevealChange(1);
        onComplete(tSec);
        return;
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [
    active,
    ambientDust,
    antigravityMesh,
    armillaryRings,
    getArmillaryTargetRect,
    nodeDriftSeeds,
    onComplete,
    onRevealChange,
    reducedMotion,
    wellDebris,
  ]);

  if (!active) return null;

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Follow the White Rabbit opening sequence"
      className="fixed inset-0 z-50 flex flex-col justify-between select-none focus:outline-none"
    >
      <div
        ref={backdropRef}
        aria-hidden="true"
        className="studio-atmosphere pointer-events-none absolute inset-0"
      />

      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      />

      {/* Minimal Top Hairline Brand Bar (Aligned with Navbar) */}
      <motion.header
        animate={{ opacity: stage === "transitioning" ? 0 : 1 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="relative z-10 w-full border-b border-[var(--hairline)] px-4 py-5 sm:px-6 lg:px-7"
      >
        <div className="flex w-full items-center justify-between">
          <span className="font-mono text-xs tracking-[0.12em] text-[var(--text-secondary)]">
            {PROFILE.brand}
          </span>
        </div>
      </motion.header>

      {/* Clear Geometric Chamfered Outline Button — "FOLLOW THE RABBIT" */}
      <div className="relative z-10 flex flex-col items-center justify-end px-6 pb-10 sm:pb-12">
        <motion.button
          type="button"
          onClick={triggerMatchCut}
          animate={
            stage === "transitioning"
              ? { opacity: 0, scale: 0.97 }
              : { opacity: 1, scale: 1 }
          }
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="group relative inline-flex cursor-pointer items-center justify-center bg-transparent px-10 py-3.5 focus-visible:outline-none sm:px-16"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none hidden h-px w-10 bg-gradient-to-r from-transparent to-[var(--hairline-hover)] transition-all duration-300 group-hover:w-14 group-hover:to-[var(--text-primary)] sm:block"
          />

          <span className="relative inline-flex items-center justify-center px-8 py-3 sm:px-12">
            <svg
              viewBox="0 0 340 48"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <path
                d="M1 24 L18 4 Q21 1 25 1 H315 Q319 1 322 4 L339 24 L322 44 Q319 47 315 47 H25 Q21 47 18 44 Z"
                fill="var(--surface-inset)"
                stroke="var(--hairline-hover)"
                strokeWidth="1.05"
                className="transition-all duration-300 group-hover:fill-[var(--surface-pill)] group-hover:stroke-[var(--text-primary)] group-focus-visible:stroke-[var(--accent-cyan)]"
              />
            </svg>

            <span className="relative z-10 whitespace-nowrap font-sans text-[11px] font-normal uppercase tracking-[0.34em] text-[var(--text-secondary)] transition-colors duration-300 group-hover:text-[var(--text-primary)] sm:text-[12px]">
              FOLLOW THE RABBIT
            </span>
          </span>

          <span
            aria-hidden="true"
            className="pointer-events-none hidden h-px w-10 bg-gradient-to-l from-transparent to-[var(--hairline-hover)] transition-all duration-300 group-hover:w-14 group-hover:to-[var(--text-primary)] sm:block"
          />
        </motion.button>
      </div>

      {/* Subtle SKIP Control Bottom-Right */}
      <motion.button
        type="button"
        onClick={skipIntro}
        animate={{ opacity: stage === "transitioning" ? 0.55 : 1 }}
        transition={{ duration: 0.25 }}
        aria-label="Skip intro animation"
        className="fixed right-6 bottom-6 z-20 cursor-pointer rounded-full border border-[var(--hairline)] bg-[var(--surface-card)] px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[var(--text-muted)] backdrop-blur-sm transition-colors hover:border-[var(--hairline-hover)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)]"
      >
        SKIP
      </motion.button>
    </div>
  );
}
