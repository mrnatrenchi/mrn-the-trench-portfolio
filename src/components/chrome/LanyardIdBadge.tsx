"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  animate,
  motion,
  useAnimationFrame,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { RotateCw } from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { usePhilippineTime } from "@/hooks/usePhilippineTime";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Normalizes any Y-rotation angle (including 180deg back face and multi-turns)
 * into the local visible face angle in [-90, 90] so gloss and iridescent prism
 * highlights sweep smoothly and symmetrically across both sides of the badge.
 */
function normalizeLocalFaceAngle(ry: number): number {
  return ((((ry + 90) % 180) + 180) % 180) - 90;
}

/**
 * Realistic double-sided clear glossy polycarbonate / vinyl ID badge pouch with
 * heat-sealed double-rim edge refraction, translucent two-sided clip hardware,
 * silky studio surface reflection, and a subtle motion-reactive rainbow sheen.
 *
 * - Enters from a side angle (-54deg) with a damped 3D spring turn before
 *   settling into calm steady poise.
 * - Click / tap or swipe horizontally to turn the ID 180deg and reveal the
 *   hand-lettered "JUST SHOW UP [pressed 4-leaf clover] / JUST BECOMING" note on the back.
 */
export function LanyardIdBadge() {
  const phtClock = usePhilippineTime();
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.25 });
  const [isDragging, setIsDragging] = useState(false);
  const [entrySettled, setEntrySettled] = useState(false);
  const [flipTurns, setFlipTurns] = useState(0);
  const hasFlippedOnceRef = useRef(false);

  const isBackVisible = Math.abs(flipTurns) % 2 === 1;

  // Side-angle 3D entry turn -> smooth settle into calm steady poise
  const entryRotateY = useMotionValue(reducedMotion ? 0 : -54);
  const entryRotateZ = useMotionValue(reducedMotion ? -1.6 : -8.5);
  const entryShiftX = useMotionValue(reducedMotion ? 0 : -22);
  const entryOpacity = useMotionValue(reducedMotion ? 1 : 0);

  // Interactive 180deg flip turn (front <-> back)
  const flipRotateY = useMotionValue(0);
  const flipKickZ = useMotionValue(0);

  // Interactive drag, hover tilt, and steady micro-poise
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const hoverTiltX = useMotionValue(0);
  const hoverTiltY = useMotionValue(0);
  const steadySwing = useMotionValue(-1.6);
  const steadyYaw = useMotionValue(0);

  const springX = useSpring(dragX, { stiffness: 155, damping: 14, mass: 0.9 });
  const springY = useSpring(dragY, { stiffness: 165, damping: 15, mass: 0.9 });
  const springTiltX = useSpring(hoverTiltX, { stiffness: 170, damping: 20 });
  const springTiltY = useSpring(hoverTiltY, { stiffness: 170, damping: 20 });

  // Scroll-in side-angle entrance turn
  useEffect(() => {
    if (reducedMotion) {
      entryRotateY.set(0);
      entryRotateZ.set(-1.6);
      entryShiftX.set(0);
      entryOpacity.set(1);
      return;
    }
    if (!isInView) return;

    const cOpacity = animate(entryOpacity, 1, {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
    });
    const cShiftX = animate(entryShiftX, 0, {
      type: "spring",
      stiffness: 85,
      damping: 16,
      mass: 1.0,
    });
    const cRotZ = animate(entryRotateZ, 0, {
      type: "spring",
      stiffness: 78,
      damping: 13,
      mass: 1.05,
    });
    const cRotY = animate(entryRotateY, 0, {
      type: "spring",
      stiffness: 68,
      damping: 11.5,
      mass: 1.15,
      onComplete: () => setEntrySettled(true),
    });

    return () => {
      cOpacity.stop();
      cShiftX.stop();
      cRotZ.stop();
      cRotY.stop();
    };
  }, [
    entryOpacity,
    entryRotateY,
    entryRotateZ,
    entryShiftX,
    isInView,
    reducedMotion,
  ]);

  // Smooth physical 3D turn when flipping between front and back
  useEffect(() => {
    if (!hasFlippedOnceRef.current && flipTurns === 0) return;
    hasFlippedOnceRef.current = true;

    const targetDeg = flipTurns * 180;
    if (reducedMotion) {
      const cInstant = animate(flipRotateY, targetDeg, {
        duration: 0.24,
        ease: [0.22, 1, 0.36, 1],
      });
      return () => cInstant.stop();
    }

    const kickDirection = flipTurns % 2 !== 0 ? 3.2 : -3.2;
    const cFlip = animate(flipRotateY, targetDeg, {
      type: "spring",
      stiffness: 60,
      damping: 12.2,
      mass: 1.15,
    });
    const cKick = animate(flipKickZ, [0, kickDirection, 0], {
      duration: 0.72,
      ease: [0.22, 1, 0.36, 1],
    });

    return () => {
      cFlip.stop();
      cKick.stop();
    };
  }, [flipKickZ, flipRotateY, flipTurns, reducedMotion]);

  // Combined 3D transforms
  const totalX = useTransform(
    [entryShiftX, springX],
    ([ex, sx]: number[]) => ex + sx
  );
  const dragRotateZ = useTransform(springX, [-100, 0, 100], [14, 0, -14]);
  const totalRotateZ = useTransform(
    [entryRotateZ, steadySwing, dragRotateZ, flipKickZ],
    ([ez, steady, dz, kz]: number[]) => ez + steady + dz + kz
  );
  const totalRotateY = useTransform(
    [entryRotateY, flipRotateY, steadyYaw, springTiltY, springX],
    ([ey, fy, sy, ty, sx]: number[]) => ey + fy + sy + ty + sx * 0.22
  );

  // Silky broad clear-vinyl studio reflection shifting organically across both faces
  const sheenPosX = useTransform(
    [totalRotateY, totalRotateZ],
    ([ry, rz]: number[]) => 36 - normalizeLocalFaceAngle(ry) * 1.8 - rz * 1.1
  );
  const sheenPosY = useTransform(springTiltX, (rx) => 34 + rx * 2.0);
  const silkyReflection = useMotionTemplate`radial-gradient(86% 74% at ${sheenPosX}% ${sheenPosY}%, rgba(255, 255, 255, 0.24) 0%, rgba(226, 232, 240, 0.08) 44%, transparent 74%)`;
  const backSilkyReflection = useMotionTemplate`radial-gradient(88% 76% at ${sheenPosX}% ${sheenPosY}%, rgba(255, 255, 255, 0.18) 0%, rgba(241, 245, 249, 0.05) 42%, transparent 72%)`;

  // Thin-film iridescent rainbow dispersion band sweeping symmetrically across front & back
  const prismAngle = useTransform(
    [totalRotateY, springTiltX],
    ([ry, rx]: number[]) => 118 + normalizeLocalFaceAngle(ry) * 1.1 - rx * 1.4
  );
  const prismCenter = useTransform(
    [totalRotateY, totalRotateZ],
    ([ry, rz]: number[]) =>
      Math.max(
        8,
        Math.min(92, 50 - normalizeLocalFaceAngle(ry) * 1.35 - rz * 1.1)
      )
  );
  const prismStop1 = useTransform(prismCenter, (c) => Math.max(0, c - 30));
  const prismStop2 = useTransform(prismCenter, (c) => Math.max(0, c - 15));
  const prismStop3 = useTransform(prismCenter, (c) => c);
  const prismStop4 = useTransform(prismCenter, (c) => Math.min(100, c + 15));
  const prismStop5 = useTransform(prismCenter, (c) => Math.min(100, c + 30));

  const rainbowFilm = useMotionTemplate`linear-gradient(${prismAngle}deg, transparent ${prismStop1}%, rgba(56, 189, 248, 0.22) ${prismStop2}%, rgba(52, 211, 153, 0.17) ${prismStop3}%, rgba(251, 191, 36, 0.15) ${prismStop4}%, rgba(244, 114, 182, 0.18) ${prismStop5}%, rgba(167, 139, 250, 0.19) 92%, transparent 100%)`;

  // Subtle at rest on BOTH front (0deg) and back (180deg); blooms through turns, tilts, and swings
  const rainbowOpacity = useTransform(
    [totalRotateY, springTiltX, springX],
    ([ry, rx, sx]: number[]) => {
      const localAngle = Math.abs(normalizeLocalFaceAngle(ry));
      const edgeTurnFactor = Math.abs(Math.sin((ry * Math.PI) / 180));
      const motionMagnitude =
        edgeTurnFactor * 0.62 +
        localAngle * 0.014 +
        Math.abs(rx) * 0.036 +
        Math.abs(sx) * 0.008;
      return Math.min(0.9, 0.24 + motionMagnitude);
    }
  );

  // Softer tint over the cream paper back so charcoal ink stays razor-sharp
  const backRainbowOpacity = useTransform(rainbowOpacity, (o) =>
    Math.min(0.58, o * 0.52)
  );

  // Outer clear-vinyl rim prism shimmer
  const rimPrismOpacity = useTransform(rainbowOpacity, (o) =>
    Math.min(0.9, o * 0.85)
  );

  const dragOriginRef = useRef<{ x: number; y: number; maxDist: number } | null>(
    null
  );

  useAnimationFrame((timeMs) => {
    if (reducedMotion) {
      steadySwing.set(-1.6);
      steadyYaw.set(0);
      return;
    }
    if (isDragging) return;
    const t = timeMs * 0.001;
    const steadyFactor = entrySettled ? 1 : 0.25;
    steadySwing.set(-1.6 + Math.sin(t * 0.82) * 0.65 * steadyFactor);
    steadyYaw.set(Math.sin(t * 0.62 + 0.4) * 1.65 * steadyFactor);
  });

  const handleToggleFlip = (direction?: 1 | -1) => {
    setFlipTurns((prev) => {
      if (direction) return prev + direction;
      return Math.abs(prev) % 2 === 1 ? prev - 1 : prev + 1;
    });
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;

    if (isDragging && dragOriginRef.current) {
      const rawDx = e.clientX - dragOriginRef.current.x;
      const rawDy = e.clientY - dragOriginRef.current.y;
      dragOriginRef.current.maxDist = Math.max(
        dragOriginRef.current.maxDist,
        Math.hypot(rawDx, rawDy)
      );
      const dx = Math.max(-92, Math.min(92, rawDx));
      const dy = Math.max(-32, Math.min(54, rawDy));
      dragX.set(dx * 0.72);
      dragY.set(dy * 0.56);
      return;
    }

    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    hoverTiltY.set(nx * 18);
    hoverTiltX.set(-ny * 12);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOriginRef.current = { x: e.clientX, y: e.clientY, maxDist: 0 };
    if (!reducedMotion) {
      setIsDragging(true);
    }
  };

  const handlePointerUpOrCancel = (e: PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const origin = dragOriginRef.current;
    if (origin && e.type === "pointerup") {
      const rawDx = e.clientX - origin.x;
      const rawDy = e.clientY - origin.y;
      if (origin.maxDist < 7) {
        // Clean click / tap turns the ID over
        handleToggleFlip();
      } else if (
        Math.abs(rawDx) >= 64 &&
        Math.abs(rawDx) > Math.abs(rawDy) * 1.15
      ) {
        // Deliberate horizontal swipe spins the ID in the swipe direction
        handleToggleFlip(rawDx > 0 ? 1 : -1);
      }
    }

    dragOriginRef.current = null;
    setIsDragging(false);
    dragX.set(0);
    dragY.set(0);
  };

  const handlePointerLeave = () => {
    if (!isDragging) {
      hoverTiltX.set(0);
      hoverTiltY.set(0);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleToggleFlip();
    }
  };

  const backArtSrc = PROFILE.idBackImage ?? "/images/id-back-clover.jpg";

  return (
    <motion.div
      ref={containerRef}
      style={{ opacity: entryOpacity, perspective: 1200 }}
      className="relative flex flex-col items-center justify-center py-4 select-none"
    >
      {/* Subtle Dual-Tone Atmospheric Corner Dispersion Behind Pouch */}
      <div
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(44% 44% at 24% 18%, rgba(52, 211, 153, 0.16) 0%, transparent 72%), radial-gradient(48% 48% at 78% 22%, rgba(59, 130, 246, 0.2) 0%, transparent 72%), radial-gradient(50% 48% at 50% 62%, rgba(139, 92, 246, 0.12) 0%, transparent 74%)",
        }}
        className="pointer-events-none absolute -inset-6 blur-xl"
      />

      {/* Double-Sided Hanging Clear Vinyl Pouch 3D Assembly */}
      <motion.div
        ref={cardRef}
        tabIndex={0}
        role="button"
        aria-pressed={isBackVisible}
        aria-label={
          isBackVisible
            ? `${PROFILE.fullName} ID badge back side — JUST SHOW UP, We are more than Death, Less than Life and JUST BECOMING. Click or press Enter to turn to front.`
            : `${PROFILE.fullName} clear glossy ID badge — click, swipe, or press Enter to turn and read the back.`
        }
        onKeyDown={handleKeyDown}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        onPointerLeave={handlePointerLeave}
        style={{
          transformOrigin: "50% 10px",
          x: totalX,
          y: reducedMotion ? 0 : springY,
          rotateZ: totalRotateZ,
          rotateX: reducedMotion ? 0 : springTiltX,
          rotateY: totalRotateY,
          transformStyle: "preserve-3d",
        }}
        className={`relative flex flex-col items-center touch-none will-change-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/60 focus-visible:ring-offset-4 focus-visible:ring-offset-transparent ${
          isDragging ? "cursor-grabbing" : "cursor-pointer"
        }`}
      >
        {/* 1. Double-Sided Translucent Smoked-Acrylic Top Clip Hardware */}
        <div
          aria-hidden="true"
          style={{ transformStyle: "preserve-3d" }}
          className="relative z-30 -mb-[23px] flex flex-col items-center"
        >
          {/* Clear/Chrome Top Loop */}
          <div className="h-4 w-4 rounded-t-full border-[2px] border-b-0 border-white/55 bg-white/[0.06] shadow-[0_2px_8px_rgba(0,0,0,0.45)] backdrop-blur-sm" />

          {/* Two-Sided Clasp Body */}
          <div
            style={{ transformStyle: "preserve-3d" }}
            className="relative -mt-1 grid"
          >
            {/* Clip Front Face */}
            <div
              style={{
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                transform: "translateZ(2px)",
              }}
              className="col-start-1 row-start-1 flex h-10 w-[30px] flex-col items-center justify-between rounded-[6px] border border-white/35 bg-gradient-to-b from-white/22 via-[#1E2433]/65 to-[#0B0E17]/78 py-1.5 backdrop-blur-md shadow-[0_6px_14px_rgba(0,0,0,0.5),inset_0_1px_1.5px_rgba(255,255,255,0.45)]"
            >
              <span className="h-[2px] w-4 rounded-full bg-white/45" />
              <span className="h-2.5 w-3.5 rounded-[3px] border border-white/30 bg-white/10 shadow-inner" />
            </div>

            {/* Clip Back Face (visible when ID is turned 180deg) */}
            <div
              style={{
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                transform: "rotateY(180deg) translateZ(2px)",
              }}
              className="col-start-1 row-start-1 flex h-10 w-[30px] flex-col items-center justify-between rounded-[6px] border border-white/32 bg-gradient-to-b from-white/18 via-[#171C28]/72 to-[#090C13]/82 py-1.5 backdrop-blur-md shadow-[0_6px_14px_rgba(0,0,0,0.5),inset_0_1px_1.5px_rgba(255,255,255,0.38)]"
            >
              <span className="h-1.5 w-1.5 rounded-full border border-white/45 bg-white/25" />
              <span className="h-3.5 w-[4px] rounded-full bg-white/30" />
            </div>
          </div>
        </div>

        {/* 2. Double-Sided Clear Glossy Heat-Sealed Vinyl Pouch Stack */}
        <div
          style={{ transformStyle: "preserve-3d" }}
          className="relative grid w-[278px] sm:w-[300px]"
        >
          {/* ================= FRONT FACE (Portrait ID) ================= */}
          <div
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "translateZ(1.5px)",
            }}
            className="col-start-1 row-start-1 relative overflow-hidden rounded-[20px] border border-white/32 bg-gradient-to-br from-white/[0.11] via-black/[0.22] to-white/[0.07] p-[11px] pt-[27px] backdrop-blur-[6px] shadow-[0_28px_58px_-14px_rgba(0,0,0,0.72),0_0_26px_rgba(56,189,248,0.14),0_0_46px_rgba(139,92,246,0.11),inset_0_1px_1.5px_rgba(255,255,255,0.52),inset_0_-1px_1.5px_rgba(255,255,255,0.22),inset_1px_0_1.5px_rgba(255,255,255,0.26),inset_-1px_0_1.5px_rgba(147,197,253,0.28)]"
          >
            {/* Outer Heat-Sealed Vinyl Channel Seam */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[4px] rounded-[16px] border border-white/15 shadow-[inset_0_0_8px_rgba(0,0,0,0.35)]"
            />

            {/* Molded Corner Specular Highlights */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/75 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-8 left-0 w-px bg-gradient-to-b from-white/55 via-white/15 to-white/45"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-8 right-0 w-px bg-gradient-to-b from-[#93C5FD]/55 via-white/15 to-[#C4B5FD]/45"
            />

            {/* Clear Punched Oval Slot in Transparent Header Lip */}
            <div
              aria-hidden="true"
              className="mx-auto -mt-[16px] mb-[10px] h-[8px] w-[50px] rounded-full border border-white/35 bg-black/30 shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.65),0_1px_1px_rgba(255,255,255,0.25)]"
            />

            {/* Front Inserted Laminated ID Card */}
            <div className="relative overflow-hidden rounded-[11px] border border-white/18 bg-[#0E1119] shadow-[0_4px_14px_rgba(0,0,0,0.45)]">
              <div className="relative aspect-[4/4.35] w-full overflow-hidden bg-[#191D28]">
                {PROFILE.portraitImage ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={PROFILE.portraitImage}
                    alt={`${PROFILE.fullName} ID portrait`}
                    draggable={false}
                    className="h-full w-full object-cover object-[50%_20%]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-display text-3xl font-semibold text-white/80">
                    {PROFILE.initials}
                  </div>
                )}
              </div>

              <div className="relative bg-gradient-to-b from-[#131722] to-[#0B0E16] px-4 pt-3.5 pb-3.5 text-center text-[#F4F5F8]">
                <p className="font-display text-[17px] font-semibold leading-tight tracking-[-0.02em] text-white">
                  {PROFILE.fullName}
                </p>
                <p className="mt-1 font-sans text-[11px] leading-snug text-white/68">
                  {PROFILE.location}
                </p>
                <p
                  className="tabular-clock mt-0.5 font-mono text-[10.5px] tracking-[0.04em] text-white/55"
                  suppressHydrationWarning
                >
                  {phtClock}
                </p>

                <div className="mx-auto my-2.5 h-px w-full bg-white/12" />

                <p className="font-display text-[11.5px] font-semibold tracking-[0.02em] text-white/92">
                  mrn the trench
                </p>
              </div>

              {/* Broad Silky Clear-Plastic Soft Reflection */}
              <motion.div
                aria-hidden="true"
                style={{ background: silkyReflection }}
                className="pointer-events-none absolute inset-0 mix-blend-screen"
              />

              {/* Motion-Reactive Thin-Film Iridescent Rainbow Shimmer */}
              <motion.div
                aria-hidden="true"
                style={{
                  background: rainbowFilm,
                  opacity: rainbowOpacity,
                }}
                className="pointer-events-none absolute inset-0 mix-blend-color-dodge"
              />
            </div>

            {/* Outer Clear-Vinyl Prismatic Rim Shimmer + Glossy Film Overlay */}
            <motion.div
              aria-hidden="true"
              style={{
                background: rainbowFilm,
                opacity: rimPrismOpacity,
              }}
              className="pointer-events-none absolute inset-0 rounded-[20px] mix-blend-screen"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[20px] bg-[linear-gradient(128deg,rgba(255,255,255,0.14)_0%,transparent_28%,rgba(255,255,255,0.06)_52%,transparent_76%,rgba(147,197,253,0.1)_100%)]"
            />
          </div>

          {/* ================= BACK FACE (JUST SHOW UP + Pressed 4-Leaf Clover) ================= */}
          <div
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg) translateZ(1.5px)",
            }}
            className="col-start-1 row-start-1 relative flex h-full flex-col overflow-hidden rounded-[20px] border border-white/32 bg-gradient-to-br from-white/[0.11] via-black/[0.22] to-white/[0.07] p-[11px] pt-[27px] backdrop-blur-[6px] shadow-[0_28px_58px_-14px_rgba(0,0,0,0.72),0_0_26px_rgba(56,189,248,0.14),0_0_46px_rgba(139,92,246,0.11),inset_0_1px_1.5px_rgba(255,255,255,0.52),inset_0_-1px_1.5px_rgba(255,255,255,0.22),inset_1px_0_1.5px_rgba(255,255,255,0.26),inset_-1px_0_1.5px_rgba(147,197,253,0.28)]"
          >
            {/* Outer Heat-Sealed Vinyl Channel Seam (Back) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[4px] rounded-[16px] border border-white/15 shadow-[inset_0_0_8px_rgba(0,0,0,0.35)]"
            />

            {/* Molded Corner Specular Highlights (Back) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/75 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-8 left-0 w-px bg-gradient-to-b from-[#93C5FD]/55 via-white/15 to-[#C4B5FD]/45"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-8 right-0 w-px bg-gradient-to-b from-white/55 via-white/15 to-white/45"
            />

            {/* Clear Punched Oval Slot in Transparent Header Lip (Back) */}
            <div
              aria-hidden="true"
              className="mx-auto -mt-[16px] mb-[10px] h-[8px] w-[50px] shrink-0 rounded-full border border-white/35 bg-black/30 shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.65),0_1px_1px_rgba(255,255,255,0.25)]"
            />

            {/* Inserted Woven-Linen Back Card Print */}
            <div className="relative min-h-0 flex-1 overflow-hidden rounded-[11px] border border-white/20 bg-[#EAE5D8] shadow-[0_4px_14px_rgba(0,0,0,0.45)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={backArtSrc}
                alt="JUST SHOW UP with an old pressed 4-leaf clover — We are more than Death, Less than Life and JUST BECOMING"
                draggable={false}
                className="h-full w-full object-cover object-center"
              />

              {/* Subtle Clear-Vinyl Gloss Reflection Over the Linen Card */}
              <motion.div
                aria-hidden="true"
                style={{ background: backSilkyReflection }}
                className="pointer-events-none absolute inset-0 mix-blend-screen"
              />

              {/* Delicate Motion-Reactive Rainbow Sheen Preserving Crisp Ink Legibility */}
              <motion.div
                aria-hidden="true"
                style={{
                  background: rainbowFilm,
                  opacity: backRainbowOpacity,
                }}
                className="pointer-events-none absolute inset-0 mix-blend-soft-light"
              />
            </div>

            {/* Outer Clear-Vinyl Prismatic Rim Shimmer + Glossy Film Overlay (Back) */}
            <motion.div
              aria-hidden="true"
              style={{
                background: rainbowFilm,
                opacity: rimPrismOpacity,
              }}
              className="pointer-events-none absolute inset-0 rounded-[20px] mix-blend-screen"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[20px] bg-[linear-gradient(128deg,rgba(255,255,255,0.12)_0%,transparent_28%,rgba(255,255,255,0.05)_52%,transparent_76%,rgba(147,197,253,0.1)_100%)]"
            />
          </div>
        </div>
      </motion.div>

      {/* Whisper-Subtle Turn Discoverability Cue */}
      <button
        type="button"
        onClick={() => handleToggleFlip()}
        className="group mt-3.5 inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)]/55 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)] backdrop-blur-sm transition-colors hover:border-[var(--border-hairline-strong)] hover:text-[var(--text-primary)]"
      >
        <RotateCw
          className={`h-3 w-3 transition-transform duration-500 ${
            isBackVisible ? "rotate-180" : "group-hover:rotate-45"
          }`}
          aria-hidden="true"
        />
        <span>{isBackVisible ? "Turn to front" : "Turn ID"}</span>
      </button>
    </motion.div>
  );
}
