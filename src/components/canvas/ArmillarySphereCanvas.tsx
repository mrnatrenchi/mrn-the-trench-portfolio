"use client";

import { useEffect, useMemo, useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useTheme } from "@/hooks/useTheme";
import { drawChronometerClockFace } from "@/lib/chronometerRenderer";
import {
  createArmillaryRings,
  projectPoint3D,
  rotatePoint3D,
  type NodeTone,
} from "@/lib/rabbitGeometry";

export interface ArmillarySphereCanvasProps {
  visible: boolean;
  handoffTimeSec: number;
  className?: string;
}

function metallicStroke(
  tone: NodeTone,
  depth: number,
  isLight: boolean,
  alphaScale = 1
): string {
  const front = Math.max(0, Math.min(1, (depth + 1) * 0.5));
  if (isLight) {
    // Luminous prism-iridescent daylight horology: rich amethyst-violet, sapphire-cyan & indigo-pearl
    if (tone === "violet") {
      return `rgba(124, 58, 237, ${(0.34 + front * 0.56) * alphaScale})`;
    }
    if (tone === "cyan") {
      return `rgba(14, 165, 233, ${(0.32 + front * 0.58) * alphaScale})`;
    }
    // Iridescent deep indigo-slate metallic sheen on main equatorial ring
    const r = Math.round(99 - front * 56);
    const g = Math.round(102 - front * 46);
    const b = Math.round(212 - front * 52);
    return `rgba(${r}, ${g}, ${b}, ${(0.34 + front * 0.56) * alphaScale})`;
  }

  if (tone === "violet") {
    return `rgba(139, 92, 246, ${(0.14 + front * 0.52) * alphaScale})`;
  }
  if (tone === "cyan") {
    return `rgba(56, 189, 248, ${(0.12 + front * 0.48) * alphaScale})`;
  }
  const lum = Math.round(92 + front * 148);
  return `rgba(${lum}, ${lum + 4}, ${Math.min(255, lum + 12)}, ${(0.16 + front * 0.62) * alphaScale})`;
}

export function ArmillarySphereCanvas({
  visible,
  handoffTimeSec,
  className = "",
}: ArmillarySphereCanvasProps) {
  const reducedMotion = useReducedMotion();
  const { isLight } = useTheme();
  const isLightRef = useRef(isLight);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: 0, y: 0, smoothX: 0, smoothY: 0 });
  const rings = useMemo(() => createArmillaryRings(), []);
  const orbitalNodes = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        ringIdx: i % 5,
        angleOffset: (i * 1.92) % (Math.PI * 2),
        speed: (i % 2 === 0 ? 1 : -1) * (0.18 + (i % 4) * 0.06),
        tone: (i % 3 === 0 ? "violet" : i % 3 === 1 ? "cyan" : "white") as NodeTone,
        size: i % 4 === 0 ? 2.2 : 1.4,
      })),
    []
  );

  useEffect(() => {
    isLightRef.current = isLight;
  }, [isLight]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 200;
    let height = 200;
    const mountPerfSec = performance.now() * 0.001;

    const resize = () => {
      const w = canvas.clientWidth || canvas.getBoundingClientRect().width;
      const h = canvas.clientHeight || canvas.getBoundingClientRect().height;
      width = Math.max(40, w);
      height = Math.max(40, h);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const draw = (now: number) => {
      const light = isLightRef.current;
      const tSec = reducedMotion
        ? handoffTimeSec
        : handoffTimeSec + (now * 0.001 - mountPerfSec);

      pointerRef.current.smoothX +=
        (pointerRef.current.x - pointerRef.current.smoothX) * 0.05;
      pointerRef.current.smoothY +=
        (pointerRef.current.y - pointerRef.current.smoothY) * 0.05;

      const tiltY = reducedMotion ? 0 : pointerRef.current.smoothX * 0.24;
      const tiltX = reducedMotion ? 0 : -pointerRef.current.smoothY * 0.16;

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const sphereRadius = Math.min(width, height) * 0.42;

      // Subtle atmospheric depth halo
      const aura = ctx.createRadialGradient(
        cx,
        cy,
        sphereRadius * 0.08,
        cx,
        cy,
        sphereRadius * 1.24
      );
      if (light) {
        aura.addColorStop(0, "rgba(99, 102, 241, 0.24)");
        aura.addColorStop(0.36, "rgba(56, 189, 248, 0.2)");
        aura.addColorStop(0.66, "rgba(168, 85, 247, 0.14)");
        aura.addColorStop(0.86, "rgba(236, 72, 153, 0.06)");
        aura.addColorStop(1, "rgba(247, 248, 252, 0)");
      } else {
        aura.addColorStop(0, "rgba(56, 189, 248, 0.14)");
        aura.addColorStop(0.45, "rgba(139, 92, 246, 0.09)");
        aura.addColorStop(1, "rgba(5, 5, 7, 0)");
      }
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, sphereRadius * 1.24, 0, Math.PI * 2);
      ctx.fill();

      // Subtle meridian cage
      for (let m = 0; m < 4; m++) {
        const mAngle = (m / 4) * Math.PI + tSec * 0.06;
        ctx.beginPath();
        for (let s = 0; s <= 40; s++) {
          const a = (s / 40) * Math.PI * 2;
          const base = {
            x: Math.cos(a) * Math.cos(mAngle),
            y: Math.sin(a),
            z: Math.cos(a) * Math.sin(mAngle),
          };
          const rot = rotatePoint3D(base, tiltX + 0.18, tiltY);
          const proj = projectPoint3D(rot, 4.4, 4.5, cx, cy, sphereRadius * 0.96);
          if (s === 0) ctx.moveTo(proj.x, proj.y);
          else ctx.lineTo(proj.x, proj.y);
        }
        ctx.strokeStyle = light
          ? "rgba(99, 102, 241, 0.16)"
          : "rgba(255, 255, 255, 0.055)";
        ctx.lineWidth = light ? 0.85 : 0.7;
        ctx.stroke();
      }

      // Multi-axis metallic armillary rings
      for (let rIdx = 0; rIdx < rings.length; rIdx++) {
        const ring = rings[rIdx];
        const rx = ring.tiltX + tSec * ring.speedX + tiltX;
        const ry = ring.tiltY + tSec * ring.speedY + tiltY;
        const rz = ring.tiltZ;
        const rPx = sphereRadius * ring.radius;

        let prev = projectPoint3D(
          rotatePoint3D({ x: 1, y: 0, z: 0 }, rx, ry, rz),
          4.4,
          4.5,
          cx,
          cy,
          rPx
        );

        for (let s = 1; s <= ring.segments; s++) {
          const a = (s / ring.segments) * Math.PI * 2;
          const pt3D = rotatePoint3D(
            { x: Math.cos(a), y: Math.sin(a), z: 0 },
            rx,
            ry,
            rz
          );
          const curr = projectPoint3D(pt3D, 4.4, 4.5, cx, cy, rPx);

          if (!ring.dashed || s % 2 === 0) {
            const avgDepth = (prev.depth + curr.depth) * 0.5;
            ctx.strokeStyle = metallicStroke(ring.tone, avgDepth, light);
            ctx.lineWidth = rIdx === 0 ? 1.4 : rIdx < 3 ? 1.05 : 0.8;
            ctx.beginPath();
            ctx.moveTo(prev.x, prev.y);
            ctx.lineTo(curr.x, curr.y);
            ctx.stroke();
          }

          if (rIdx === 0 && s % 2 === 0) {
            const tickIn = projectPoint3D(
              rotatePoint3D(
                { x: Math.cos(a) * 0.94, y: Math.sin(a) * 0.94, z: 0 },
                rx,
                ry,
                rz
              ),
              4.4,
              4.5,
              cx,
              cy,
              rPx
            );
            ctx.strokeStyle = metallicStroke("white", curr.depth, light, 0.55);
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(tickIn.x, tickIn.y);
            ctx.lineTo(curr.x, curr.y);
            ctx.stroke();
          }

          prev = curr;
        }
      }

      // Orbital beacon nodes
      ctx.save();
      if (!light) {
        ctx.globalCompositeOperation = "lighter";
      }
      for (const node of orbitalNodes) {
        const ring = rings[node.ringIdx];
        const rx = ring.tiltX + tSec * ring.speedX + tiltX;
        const ry = ring.tiltY + tSec * ring.speedY + tiltY;
        const a = node.angleOffset + tSec * node.speed;
        const pt3D = rotatePoint3D(
          { x: Math.cos(a), y: Math.sin(a), z: 0 },
          rx,
          ry,
          ring.tiltZ
        );
        const proj = projectPoint3D(
          pt3D,
          4.4,
          4.5,
          cx,
          cy,
          sphereRadius * ring.radius
        );
        const frontAlpha = Math.max(0.2, (proj.depth + 1) * 0.48);

        if (light) {
          const haloR = node.size * 3.1;
          const halo = ctx.createRadialGradient(
            proj.x,
            proj.y,
            0,
            proj.x,
            proj.y,
            haloR
          );
          const baseRgb =
            node.tone === "violet"
              ? "139, 92, 246"
              : node.tone === "cyan"
                ? "14, 165, 233"
                : "236, 72, 153";
          halo.addColorStop(0, `rgba(255, 255, 255, ${Math.min(0.95, frontAlpha + 0.2)})`);
          halo.addColorStop(0.28, `rgba(${baseRgb}, ${Math.min(0.92, frontAlpha * 0.96)})`);
          halo.addColorStop(0.62, `rgba(${baseRgb}, ${frontAlpha * 0.36})`);
          halo.addColorStop(1, `rgba(${baseRgb}, 0)`);
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, haloR, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const grad = ctx.createRadialGradient(
            proj.x,
            proj.y,
            0,
            proj.x,
            proj.y,
            node.size * 3.8
          );
          grad.addColorStop(0, `rgba(255, 255, 255, ${frontAlpha})`);
          grad.addColorStop(
            0.35,
            node.tone === "violet"
              ? `rgba(139, 92, 246, ${frontAlpha * 0.85})`
              : node.tone === "cyan"
                ? `rgba(56, 189, 248, ${frontAlpha * 0.85})`
                : `rgba(226, 232, 240, ${frontAlpha * 0.7})`
          );
          grad.addColorStop(1, "rgba(5, 5, 7, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, node.size * 3.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // Inner Suspended Chronometer / Pocket-Watch Core (shared renderer with PreIntroOverlay)
      const dialR = sphereRadius * 0.42;
      const dialCx = cx + tiltY * 2.5;
      const dialCy = cy + tiltX * 2.5;

      drawChronometerClockFace(ctx, {
        cx: dialCx,
        cy: dialCy,
        radius: dialR,
        isLight: light,
      });

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [handoffTimeSec, orbitalNodes, reducedMotion, rings]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="Interactive 3D wireframe armillary pocket-watch sphere"
      className={`block h-full w-full transition-opacity duration-500 ${
        visible ? "opacity-100" : "opacity-0"
      } ${className}`}
    />
  );
}
