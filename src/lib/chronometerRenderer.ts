import { computeClockHandAngles } from "@/lib/rabbitGeometry";

export interface ChronometerClockOptions {
  cx: number;
  cy: number;
  radius: number;
  isLight: boolean;
  alpha?: number;
  /** 0 = pure Hero chronometer core, 1 = pocket-watch bezel + top crown/bow ring */
  pocketWatchCrown?: number;
  /** 0 = crisp minimal Hero dial, 1 = full Phase-3 zoom-in with Roman numerals, spinning gears & glow burst */
  detailReveal?: number;
  /** Elapsed time in seconds for smooth meshed gear rotation during Phase 3 zoom-in */
  gearTimeSec?: number;
  /** Optional custom date for deterministic snapshots; defaults to live time */
  now?: Date;
}

const ROMAN_NUMERALS = [
  "XII",
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
  "X",
  "XI",
] as const;

/**
 * Draws a precision watchmaker toothed gear with machined spokes and center arbor pin.
 */
function drawMechanicalGear(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  pitchRadius: number,
  teeth: number,
  angle: number,
  strokeStyle: string,
  fillStyle: string
): void {
  const outerR = pitchRadius * 1.13;
  const rootR = pitchRadius * 0.89;
  const innerR = pitchRadius * 0.64;
  const hubR = pitchRadius * 0.22;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const step = (Math.PI * 2) / teeth;
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.66;
    const a4 = a0 + step * 0.78;
    if (i === 0) {
      ctx.moveTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
    } else {
      ctx.lineTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
    }
    ctx.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    ctx.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    ctx.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = Math.max(0.75, pitchRadius * 0.045);
  ctx.stroke();

  // Inner cutout ring & watchmaker spokes
  ctx.beginPath();
  ctx.arc(0, 0, innerR, 0, Math.PI * 2);
  ctx.stroke();

  const spokes = teeth >= 14 ? 5 : 4;
  for (let s = 0; s < spokes; s++) {
    const sa = (s / spokes) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(sa) * hubR, Math.sin(sa) * hubR);
    ctx.lineTo(Math.cos(sa) * innerR, Math.sin(sa) * innerR);
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(0, 0, hubR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

/**
 * Shared Canvas2D chronometer / pocket-watch dial renderer reused by both
 * ArmillarySphereCanvas (Hero page) and PreIntroOverlay (pocket-watch match-cut bridge)
 * so the clock face, bezel, radial indices, metallic tones, and live hands remain
 * 100% visually identical across the entire experience.
 */
export function drawChronometerClockFace(
  ctx: CanvasRenderingContext2D,
  options: ChronometerClockOptions
): void {
  const {
    cx,
    cy,
    radius,
    isLight,
    alpha = 1,
    pocketWatchCrown = 0,
    detailReveal = 0,
    gearTimeSec = 0,
    now = new Date(),
  } = options;

  if (
    alpha <= 0.005 ||
    !Number.isFinite(cx) ||
    !Number.isFinite(cy) ||
    !Number.isFinite(radius) ||
    radius <= 1
  ) {
    return;
  }

  ctx.save();
  ctx.translate(cx, cy);

  // Soft prism-indigo elevation shadow behind the chronometer dial in Day/Light Mode
  if (isLight) {
    const shadowGrad = ctx.createRadialGradient(
      0,
      radius * 0.1,
      radius * 0.65,
      0,
      radius * 0.1,
      radius * 1.32
    );
    shadowGrad.addColorStop(0, `rgba(79, 70, 229, ${0.24 * alpha})`);
    shadowGrad.addColorStop(0.45, `rgba(14, 165, 233, ${0.13 * alpha})`);
    shadowGrad.addColorStop(0.76, `rgba(168, 85, 247, ${0.07 * alpha})`);
    shadowGrad.addColorStop(1, "rgba(247, 248, 252, 0)");
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.arc(0, radius * 0.1, radius * 1.32, 0, Math.PI * 2);
    ctx.fill();
  }

  // Outer dial body & iridescent prism bezel (sky-pearl porcelain in Light Mode; obsidian in Dark Mode)
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  if (isLight) {
    const dialGrad = ctx.createRadialGradient(
      -radius * 0.24,
      -radius * 0.26,
      radius * 0.06,
      0,
      0,
      radius
    );
    dialGrad.addColorStop(0, `rgba(255, 255, 255, ${0.99 * alpha})`);
    dialGrad.addColorStop(0.68, `rgba(244, 246, 255, ${0.97 * alpha})`);
    dialGrad.addColorStop(1, `rgba(224, 232, 252, ${0.96 * alpha})`);
    ctx.fillStyle = dialGrad;
  } else {
    ctx.fillStyle = `rgba(8, 10, 20, ${(0.82 + pocketWatchCrown * 0.1) * alpha})`;
  }
  ctx.fill();

  if (isLight) {
    const bezelGrad = ctx.createLinearGradient(-radius, -radius, radius, radius);
    bezelGrad.addColorStop(0, `rgba(14, 165, 233, ${(0.76 + detailReveal * 0.18) * alpha})`);
    bezelGrad.addColorStop(0.48, `rgba(99, 102, 241, ${(0.72 + detailReveal * 0.2) * alpha})`);
    bezelGrad.addColorStop(1, `rgba(168, 85, 247, ${(0.78 + detailReveal * 0.18) * alpha})`);
    ctx.strokeStyle = bezelGrad;
    ctx.lineWidth = Math.max(
      1.65,
      radius * (0.036 + detailReveal * 0.018) * pocketWatchCrown +
        1.65 * (1 - pocketWatchCrown)
    );
  } else if (pocketWatchCrown > 0.02) {
    const bezelGrad = ctx.createLinearGradient(-radius, -radius, radius, radius);
    bezelGrad.addColorStop(
      0,
      `rgba(56, 189, 248, ${(0.45 + detailReveal * 0.48) * alpha})`
    );
    bezelGrad.addColorStop(
      0.52,
      `rgba(226, 232, 240, ${(0.62 + detailReveal * 0.3) * alpha})`
    );
    bezelGrad.addColorStop(
      1,
      `rgba(139, 92, 246, ${(0.48 + detailReveal * 0.44) * alpha})`
    );
    ctx.strokeStyle = bezelGrad;
    ctx.lineWidth = Math.max(
      1.15,
      radius * (0.036 + detailReveal * 0.022) * pocketWatchCrown +
        1.15 * (1 - pocketWatchCrown)
    );
  } else {
    ctx.strokeStyle = `rgba(226, 232, 240, ${0.42 * alpha})`;
    ctx.lineWidth = 1.15;
  }
  ctx.stroke();

  // Secondary machined metallic inner bevel during close-up
  if (detailReveal > 0.04) {
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.935, 0, Math.PI * 2);
    ctx.strokeStyle = isLight
      ? `rgba(100, 116, 139, ${0.32 * detailReveal * alpha})`
      : `rgba(224, 242, 254, ${0.38 * detailReveal * alpha})`;
    ctx.lineWidth = Math.max(0.8, radius * 0.008);
    ctx.stroke();
  }

  // Inner restrained precision chapter ring (iridescent amethyst in Light Mode; violet in Dark Mode)
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.86, 0, Math.PI * 2);
  ctx.strokeStyle = isLight
    ? `rgba(139, 92, 246, ${(0.42 + detailReveal * 0.2) * alpha})`
    : `rgba(139, 92, 246, ${(0.42 + detailReveal * 0.25) * alpha})`;
  ctx.lineWidth = Math.max(0.85, radius * 0.008);
  ctx.stroke();

  // Subtle pocket-watch top fluted crown & bow ring (smoothly retracts as camera pulls back to Hero sphere)
  if (pocketWatchCrown > 0.02) {
    const crownAlpha = pocketWatchCrown * alpha;
    const crownGrad = ctx.createLinearGradient(-radius * 0.22, -radius * 1.4, radius * 0.22, -radius);
    if (isLight) {
      crownGrad.addColorStop(0, `rgba(14, 165, 233, ${0.86 * crownAlpha})`);
      crownGrad.addColorStop(0.5, `rgba(99, 102, 241, ${0.82 * crownAlpha})`);
      crownGrad.addColorStop(1, `rgba(168, 85, 247, ${0.84 * crownAlpha})`);
    } else {
      crownGrad.addColorStop(0, `rgba(186, 230, 253, ${0.88 * crownAlpha})`);
      crownGrad.addColorStop(1, `rgba(167, 139, 250, ${0.82 * crownAlpha})`);
    }
    ctx.strokeStyle = crownGrad;
    ctx.lineWidth = Math.max(1.1, radius * 0.025);
    ctx.strokeRect(
      -radius * 0.095,
      -radius * 1.15,
      radius * 0.19,
      radius * 0.15
    );
    ctx.beginPath();
    ctx.ellipse(
      0,
      -radius * 1.31,
      radius * 0.21,
      radius * 0.155,
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }

  // Phase 3 Close-Up Detail Layer: Interlocking Spinning Mechanical Gears + Constellation Filigree + Roman Numerals
  // Strictly gated by detailReveal so Hero's ArmillarySphereCanvas remains 100% untouched!
  if (detailReveal > 0.02 && radius > 34) {
    const dAlpha = detailReveal * alpha;
    const innerRingR = radius * 0.56;

    // Inner chapter ring framing the mechanical gear chamber
    ctx.beginPath();
    ctx.arc(0, 0, innerRingR, 0, Math.PI * 2);
    ctx.strokeStyle = isLight
      ? `rgba(14, 165, 233, ${0.54 * dAlpha})`
      : `rgba(56, 189, 248, ${0.46 * dAlpha})`;
    ctx.lineWidth = Math.max(0.85, radius * 0.009);
    ctx.stroke();

    // Subtle interior star-constellation lines inside the gear chamber (matching Panel 3)
    const chamberStars = [
      { x: -0.32, y: -0.18 },
      { x: -0.12, y: -0.34 },
      { x: 0.14, y: -0.22 },
      { x: 0.28, y: 0.08 },
      { x: 0.04, y: 0.34 },
      { x: -0.26, y: 0.2 },
    ];
    ctx.strokeStyle = isLight
      ? `rgba(124, 58, 237, ${0.38 * dAlpha})`
      : `rgba(139, 92, 246, ${0.28 * dAlpha})`;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    for (let i = 0; i < chamberStars.length; i++) {
      const a = chamberStars[i];
      const b = chamberStars[(i + 1) % chamberStars.length];
      ctx.moveTo(a.x * radius, a.y * radius);
      ctx.lineTo(b.x * radius, b.y * radius);
    }
    ctx.stroke();

    // 4 mathematically meshed interlocking spinning clockwork gears
    const baseOmega = gearTimeSec * 0.72;
    const gearStrokeCyan = isLight
      ? `rgba(6, 182, 212, ${0.68 * dAlpha})`
      : `rgba(56, 189, 248, ${0.62 * dAlpha})`;
    const gearStrokeViolet = isLight
      ? `rgba(124, 58, 237, ${0.64 * dAlpha})`
      : `rgba(167, 139, 250, ${0.6 * dAlpha})`;
    const gearFillDark = isLight
      ? `rgba(224, 231, 255, ${0.42 * dAlpha})`
      : `rgba(15, 23, 42, ${0.55 * dAlpha})`;

    const rMain = radius * 0.2;
    const rUpper = radius * 0.135;
    const rLowerR = radius * 0.16;
    const rLowerL = radius * 0.145;

    // Center main drive wheel (16 teeth)
    drawMechanicalGear(
      ctx,
      0,
      0,
      rMain,
      16,
      baseOmega,
      gearStrokeCyan,
      gearFillDark
    );
    // Upper-right meshed pinion (10 teeth, counter-rotating)
    drawMechanicalGear(
      ctx,
      (rMain + rUpper) * 0.76,
      -(rMain + rUpper) * 0.65,
      rUpper,
      10,
      -baseOmega * (16 / 10) + 0.28,
      gearStrokeViolet,
      gearFillDark
    );
    // Lower-right escapement wheel (12 teeth, counter-rotating)
    drawMechanicalGear(
      ctx,
      (rMain + rLowerR) * 0.62,
      (rMain + rLowerR) * 0.78,
      rLowerR,
      12,
      -baseOmega * (16 / 12) + 0.14,
      gearStrokeViolet,
      gearFillDark
    );
    // Lower-left balance wheel (14 teeth, counter-rotating)
    drawMechanicalGear(
      ctx,
      -(rMain + rLowerL) * 0.78,
      (rMain + rLowerL) * 0.62,
      rLowerL,
      14,
      -baseOmega * (16 / 14) + 0.2,
      gearStrokeCyan,
      gearFillDark
    );

    // Crisp radial Roman numerals (XII .. XI) arranged cleanly along the chapter ring
    const fontSize = Math.max(8, radius * 0.135);
    ctx.font = `500 ${fontSize.toFixed(1)}px Georgia, "Times New Roman", serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = isLight
      ? `rgba(15, 23, 42, ${0.86 * dAlpha})`
      : `rgba(224, 242, 254, ${0.9 * dAlpha})`;

    const numeralR = radius * 0.715;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.save();
      ctx.translate(Math.cos(a) * numeralR, Math.sin(a) * numeralR);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillText(ROMAN_NUMERALS[i], 0, 0);
      ctx.restore();
    }
  }

  // 12 crisp radial hour indices (crossfade cleanly with Roman numerals during close-up)
  const tickOpacityScale = 1 - detailReveal * 0.45;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const major = i % 3 === 0;
    const r1 = radius * (detailReveal > 0.2 ? 0.8 : major ? 0.68 : 0.76);
    const r2 = radius * 0.855;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
    ctx.strokeStyle = isLight
      ? major
        ? `rgba(30, 41, 59, ${0.74 * alpha * tickOpacityScale})`
        : `rgba(100, 116, 139, ${0.42 * alpha * tickOpacityScale})`
      : major
        ? `rgba(245, 245, 247, ${0.78 * alpha * tickOpacityScale})`
        : `rgba(161, 161, 170, ${0.36 * alpha * tickOpacityScale})`;
    ctx.lineWidth = major ? Math.max(1.1, radius * 0.014) : Math.max(0.7, radius * 0.008);
    ctx.stroke();
  }

  // Live ticking hands matching the Hero armillary chronometer
  const hands = computeClockHandAngles(now);
  ctx.lineCap = "round";

  // Hour hand
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(hands.hour) * radius * 0.42, Math.sin(hands.hour) * radius * 0.42);
  ctx.strokeStyle = isLight
    ? `rgba(30, 27, 75, ${0.9 * alpha})`
    : `rgba(248, 250, 252, ${0.92 * alpha})`;
  ctx.lineWidth = Math.max(1.65, radius * 0.022);
  ctx.stroke();

  // Minute hand (crystalline cerulean-cyan in Light Mode; icy cyan in Dark Mode)
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(hands.minute) * radius * 0.62, Math.sin(hands.minute) * radius * 0.62);
  ctx.strokeStyle = isLight
    ? `rgba(2, 132, 199, ${0.92 * alpha})`
    : `rgba(56, 189, 248, ${0.94 * alpha})`;
  ctx.lineWidth = Math.max(1.2, radius * 0.015);
  ctx.stroke();

  // Second hand (luminous amethyst-violet in Light Mode; violet in Dark Mode)
  ctx.beginPath();
  ctx.moveTo(-Math.cos(hands.second) * radius * 0.14, -Math.sin(hands.second) * radius * 0.14);
  ctx.lineTo(Math.cos(hands.second) * radius * 0.7, Math.sin(hands.second) * radius * 0.7);
  ctx.strokeStyle = isLight
    ? `rgba(139, 92, 246, ${0.9 * alpha})`
    : `rgba(139, 92, 246, ${0.92 * alpha})`;
  ctx.lineWidth = Math.max(0.85, radius * 0.01);
  ctx.stroke();

  // Center jewel with subtle specular glint
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(2.1, radius * 0.036), 0, Math.PI * 2);
  ctx.fillStyle = isLight
    ? `rgba(49, 46, 129, ${0.96 * alpha})`
    : `rgba(255, 255, 255, ${0.96 * alpha})`;
  ctx.fill();

  ctx.restore();
}
