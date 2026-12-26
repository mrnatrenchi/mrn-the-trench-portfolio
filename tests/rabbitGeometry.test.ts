import { describe, expect, it } from "vitest";
import {
  computeClockHandAngles,
  createAntigravityRabbitMesh,
  createArmillaryRings,
  createDivingRabbitMesh,
  createPocketWatchGeometry,
  createPortalFunnelMesh,
  createRabbitMesh,
  evaluateCurvedTunnelCenter,
  evaluateSpaceWellStratum,
  evaluateWireframeRippleHeight,
  evaluateWormholeRing,
  generateDissolveParticles,
  generatePixelDustParticles,
  generateSpaceWellDebris,
  projectPoint3D,
} from "@/lib/rabbitGeometry";

describe("rabbitGeometry constellation silhouette, portal mesh, and smooth wireframe ripple math", () => {
  it("constructs the right-facing Photo #2 constellation White Rabbit mesh with clean edge indices", () => {
    const mesh = createRabbitMesh();
    expect(mesh.vertices.length).toBeGreaterThanOrEqual(35);
    expect(mesh.edges.length).toBeGreaterThanOrEqual(65);

    const regions = new Set(mesh.vertices.map((v) => v.region));
    expect(regions.has("ear")).toBe(true);
    expect(regions.has("head")).toBe(true);
    expect(regions.has("body")).toBe(true);
    expect(regions.has("paw")).toBe(true);
    expect(regions.has("tail")).toBe(true);
    expect(mesh.vertices.some((v) => v.isEye)).toBe(true);

    for (const v of mesh.vertices) {
      expect(Number.isFinite(v.x)).toBe(true);
      expect(Number.isFinite(v.y)).toBe(true);
      expect(Number.isFinite(v.z)).toBe(true);
      expect(["violet", "cyan", "white"]).toContain(v.tone);
    }

    for (const [a, b] of mesh.edges) {
      expect(a).toBeGreaterThanOrEqual(0);
      expect(a).toBeLessThan(mesh.vertices.length);
      expect(b).toBeGreaterThanOrEqual(0);
      expect(b).toBeLessThan(mesh.vertices.length);
      expect(a).not.toBe(b);
    }
  });

  it("constructs a downward-plunging diving constellation rabbit mesh with head/paws leading downward and hind legs trailing upward", () => {
    const diveMesh = createDivingRabbitMesh();
    expect(diveMesh.vertices.length).toBeGreaterThanOrEqual(34);
    expect(diveMesh.edges.length).toBeGreaterThanOrEqual(55);

    const headAvgY =
      diveMesh.vertices
        .filter((v) => v.region === "head")
        .reduce((acc, v) => acc + v.y, 0) /
      diveMesh.vertices.filter((v) => v.region === "head").length;
    const tailAvgY =
      diveMesh.vertices
        .filter((v) => v.region === "tail")
        .reduce((acc, v) => acc + v.y, 0) /
      diveMesh.vertices.filter((v) => v.region === "tail").length;

    // Diving head-first downward means head Y > tail/hind Y in screen-down Y coordinates
    expect(headAvgY).toBeGreaterThan(tailAvgY);

    for (const [a, b] of diveMesh.edges) {
      expect(a).toBeGreaterThanOrEqual(0);
      expect(a).toBeLessThan(diveMesh.vertices.length);
      expect(b).toBeGreaterThanOrEqual(0);
      expect(b).toBeLessThan(diveMesh.vertices.length);
      expect(a).not.toBe(b);
    }
  });

  it("constructs a smooth radial-concentric wireframe portal surface for ripples", () => {
    const funnel = createPortalFunnelMesh();
    expect(funnel.rings).toBeGreaterThanOrEqual(6);
    expect(funnel.segments).toBeGreaterThanOrEqual(24);
    expect(funnel.vertices.length).toBe(funnel.rings * funnel.segments);
    expect(funnel.edges.length).toBeGreaterThan(funnel.vertices.length);

    for (const [a, b] of funnel.edges) {
      expect(a).toBeGreaterThanOrEqual(0);
      expect(a).toBeLessThan(funnel.vertices.length);
      expect(b).toBeGreaterThanOrEqual(0);
      expect(b).toBeLessThan(funnel.vertices.length);
      expect(a).not.toBe(b);
    }
  });

  it("evaluates a smoothly damped sinusoidal wireframe ripple height that decays to zero at rest", () => {
    expect(evaluateWireframeRippleHeight(0.5, 0)).toBe(0);
    expect(evaluateWireframeRippleHeight(0.5, 1)).toBeCloseTo(0, 2);

    const midWave = evaluateWireframeRippleHeight(0.45, 0.35);
    expect(Number.isFinite(midWave)).toBe(true);
    expect(Math.abs(midWave)).toBeGreaterThan(0);
  });

  it("evaluates a curved 3D rabbit-hole tunnel spine with lateral bend and downward perspective drift", () => {
    const mouth = evaluateCurvedTunnelCenter(0, 0.2);
    const deeper = evaluateCurvedTunnelCenter(0.55, 0.2);
    const deepest = evaluateCurvedTunnelCenter(0.95, 0.6);

    expect(mouth.x).toBeCloseTo(0, 5);
    expect(mouth.y).toBeCloseTo(0, 5);
    expect(Math.hypot(deeper.x, deeper.y)).toBeGreaterThan(0.05);
    expect(Number.isFinite(deepest.x)).toBe(true);
    expect(Number.isFinite(deepest.y)).toBe(true);
    // Curve visibly shifts as the viewer travels downward through the shaft
    const shifted = evaluateCurvedTunnelCenter(0.55, 0.8);
    expect(shifted.x).not.toBeCloseTo(deeper.x, 3);
  });

  it("evaluates hyperbolic top-down wormhole funnel rings narrowing monotonically from rim to deep throat", () => {
    const rim = evaluateWormholeRing(0.05, 0.4, 800, 600);
    const mid = evaluateWormholeRing(0.5, 0.4, 800, 600);
    const throat = evaluateWormholeRing(0.95, 0.4, 800, 600);

    expect(rim.rx).toBeGreaterThan(mid.rx);
    expect(mid.rx).toBeGreaterThan(throat.rx);
    expect(throat.rx).toBeGreaterThan(10);
    expect(throat.y).toBeGreaterThan(rim.y);
    expect(Number.isFinite(mid.y)).toBe(true);
  });

  it("evaluates interior Space Well cylindrical strata narrowing downward with subtle organic dizzy wobble", () => {
    const nearWall = evaluateSpaceWellStratum(0.08, 1.2, 800, 600);
    const midWell = evaluateSpaceWellStratum(0.5, 1.2, 800, 600);
    const deepAbyss = evaluateSpaceWellStratum(0.95, 1.2, 800, 600);

    expect(nearWall.radius).toBeGreaterThan(midWell.radius);
    expect(midWell.radius).toBeGreaterThan(deepAbyss.radius);
    expect(deepAbyss.radius).toBeGreaterThan(12);
    expect(Number.isFinite(midWell.cx)).toBe(true);
    expect(Number.isFinite(midWell.cy)).toBe(true);
    expect(Number.isFinite(midWell.swirlAngle)).toBe(true);
  });

  it("generates deterministic chaotic Space Well cosmic shards and swirling streaks", () => {
    const runA = generateSpaceWellDebris(72);
    const runB = generateSpaceWellDebris(72);

    expect(runA).toHaveLength(72);
    expect(runA).toEqual(runB);
    expect(runA.some((d) => d.kind === "shard")).toBe(true);
    expect(runA.some((d) => d.kind === "wisp")).toBe(true);
    for (const d of runA) {
      expect(d.radialPos).toBeGreaterThanOrEqual(0.25);
      expect(d.radialPos).toBeLessThanOrEqual(1.1);
    }
  });

  it("constructs the sprawling antigravity constellation rabbit mesh matching Panel 2 with clean edge indices", () => {
    const mesh = createAntigravityRabbitMesh();
    expect(mesh.vertices.length).toBeGreaterThanOrEqual(42);
    expect(mesh.edges.length).toBeGreaterThanOrEqual(75);

    const regions = new Set(mesh.vertices.map((v) => v.region));
    expect(regions.has("ear")).toBe(true);
    expect(regions.has("head")).toBe(true);
    expect(regions.has("body")).toBe(true);
    expect(regions.has("paw")).toBe(true);
    expect(regions.has("tail")).toBe(true);

    for (const [a, b] of mesh.edges) {
      expect(a).toBeGreaterThanOrEqual(0);
      expect(a).toBeLessThan(mesh.vertices.length);
      expect(b).toBeGreaterThanOrEqual(0);
      expect(b).toBeLessThan(mesh.vertices.length);
      expect(a).not.toBe(b);
    }
  });

  it("generates deterministic geometric pixel and fine-dust metamorphosis particles matching the Hero palette", () => {
    const diveMesh = createDivingRabbitMesh();
    const runA = generatePixelDustParticles(diveMesh, 110);
    const runB = generatePixelDustParticles(diveMesh, 110);

    expect(runA).toHaveLength(110);
    expect(runA).toEqual(runB);
    expect(runA.some((p) => p.kind === "pixel")).toBe(true);
    expect(runA.some((p) => p.kind === "dust")).toBe(true);
    for (const p of runA) {
      expect(["#8B5CF6", "#38BDF8", "#E2E8F0", "#94A3B8"]).toContain(p.color);
      expect(p.size).toBeGreaterThan(0);
    }
  });

  it("provides chronometer pocket-watch geometry positioned beside the rabbit with 12 radial dial ticks", () => {
    const watch = createPocketWatchGeometry();
    expect(watch.center.x).toBeGreaterThan(0.45);
    expect(watch.outerRadius).toBeGreaterThan(0.18);
    expect(watch.dialTicks).toHaveLength(12);
    expect(watch.bowPoints.length).toBeGreaterThanOrEqual(8);
  });

  it("builds interlocking multi-axis armillary rings for the Hero sphere", () => {
    const rings = createArmillaryRings();
    expect(rings.length).toBeGreaterThanOrEqual(5);
    const tilts = new Set(
      rings.map((r) => `${r.tiltX.toFixed(2)},${r.tiltY.toFixed(2)}`)
    );
    expect(tilts.size).toBeGreaterThanOrEqual(4);
  });

  it("projects 3D points with larger apparent scale as points approach the camera", () => {
    const farPoint = projectPoint3D(
      { x: 0.5, y: -0.2, z: -0.5 },
      4.2,
      4.5,
      500,
      400,
      220
    );
    const nearPoint = projectPoint3D(
      { x: 0.5, y: -0.2, z: 0.5 },
      4.2,
      4.5,
      500,
      400,
      220
    );

    expect(Number.isFinite(farPoint.x)).toBe(true);
    expect(Number.isFinite(farPoint.y)).toBe(true);
    expect(nearPoint.scale).toBeGreaterThan(farPoint.scale);
    expect(nearPoint.x).toBeGreaterThan(farPoint.x);
  });

  it("generates deterministic downward dissolve particles with violet/cyan/white accents", () => {
    const mesh = createRabbitMesh();
    const runA = generateDissolveParticles(mesh, 140);
    const runB = generateDissolveParticles(mesh, 140);

    expect(runA).toHaveLength(140);
    expect(runA).toEqual(runB);

    for (const p of runA) {
      expect(p.vy).toBeGreaterThan(0);
      expect(["#8B5CF6", "#38BDF8", "#E2E8F0"]).toContain(p.color);
    }
  });

  it("computes accurate ticking clock hand angles with 12 o'clock pointing up (-PI/2)", () => {
    const noon = new Date(2026, 11, 23, 12, 0, 0, 0);
    const noonAngles = computeClockHandAngles(noon);
    expect(noonAngles.hour).toBeCloseTo(-Math.PI / 2, 5);
    expect(noonAngles.minute).toBeCloseTo(-Math.PI / 2, 5);
    expect(noonAngles.second).toBeCloseTo(-Math.PI / 2, 5);
  });
});
