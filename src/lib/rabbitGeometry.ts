export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export type NodeTone = "violet" | "cyan" | "white";

export interface MeshVertex3D extends Vec3 {
  tone: NodeTone;
  size: number;
  region: "ear" | "head" | "body" | "paw" | "tail";
  isEye?: boolean;
}

export interface WireframeMesh3D {
  vertices: readonly MeshVertex3D[];
  edges: readonly [number, number][];
}

export interface PortalFunnelMesh3D {
  rings: number;
  segments: number;
  vertices: readonly (Vec3 & { normRadius: number })[];
  edges: readonly [number, number][];
}

export interface ProjectedPoint {
  x: number;
  y: number;
  scale: number;
  depth: number;
}

export interface PocketWatchGeometry {
  center: Vec3;
  outerRadius: number;
  innerRadius: number;
  dialTicks: readonly { angle: number; major: boolean }[];
  bowPoints: readonly Vec3[];
  tiltAngle: number;
}

export interface ArmillaryRing3D {
  id: string;
  radius: number;
  tiltX: number;
  tiltY: number;
  tiltZ: number;
  speedX: number;
  speedY: number;
  tone: NodeTone;
  segments: number;
  dashed?: boolean;
}

export interface DissolveParticle {
  origin: Vec3;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  color: "#8B5CF6" | "#38BDF8" | "#E2E8F0";
  delay: number;
  driftPhase: number;
}

export interface AmbientDust {
  x: number;
  y: number;
  z: number;
  size: number;
  color: "#8B5CF6" | "#38BDF8" | "#E2E8F0";
  phase: number;
}

export interface PixelDustParticle {
  origin: Vec3;
  kind: "pixel" | "dust";
  vx: number;
  vy: number;
  spin: number;
  size: number;
  color: "#8B5CF6" | "#38BDF8" | "#E2E8F0" | "#94A3B8";
  delay: number;
  driftPhase: number;
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Right-facing constellation White Rabbit wireframe silhouette matching the exact
 * geometric constellation aesthetic in Photo #2 (clean tall paired ears, alert head,
 * arched back, curled hind foot, cotton tail, and poised forepaws holding the watch).
 */
export function createRabbitMesh(): WireframeMesh3D {
  const vertices: MeshVertex3D[] = [
    // 0..6: Rear/left tall ear
    { x: -0.02, y: -0.34, z: -0.08, tone: "violet", size: 1.8, region: "ear" },
    { x: -0.14, y: -0.58, z: -0.1, tone: "violet", size: 2.1, region: "ear" },
    { x: -0.25, y: -0.84, z: -0.09, tone: "white", size: 2.0, region: "ear" },
    { x: -0.21, y: -0.94, z: -0.06, tone: "cyan", size: 2.3, region: "ear" },
    { x: -0.11, y: -0.78, z: -0.03, tone: "violet", size: 1.7, region: "ear" },
    { x: -0.04, y: -0.56, z: -0.03, tone: "white", size: 1.9, region: "ear" },
    { x: 0.04, y: -0.37, z: -0.04, tone: "violet", size: 1.7, region: "ear" },

    // 7..13: Front/right tall ear
    { x: 0.06, y: -0.36, z: 0.05, tone: "violet", size: 2.0, region: "ear" },
    { x: 0.0, y: -0.61, z: 0.08, tone: "cyan", size: 1.9, region: "ear" },
    { x: -0.05, y: -0.86, z: 0.07, tone: "white", size: 2.2, region: "ear" },
    { x: 0.05, y: -0.74, z: 0.11, tone: "white", size: 1.8, region: "ear" },
    { x: 0.1, y: -0.53, z: 0.1, tone: "cyan", size: 2.1, region: "ear" },
    { x: 0.13, y: -0.35, z: 0.07, tone: "white", size: 1.8, region: "ear" },
    { x: 0.03, y: -0.56, z: 0.03, tone: "violet", size: 1.6, region: "ear" },

    // 14..24: Alert right-facing faceted head & muzzle
    { x: 0.24, y: -0.32, z: 0.05, tone: "white", size: 2.1, region: "head" },
    { x: 0.34, y: -0.23, z: 0.08, tone: "cyan", size: 2.4, region: "head" },
    { x: 0.4, y: -0.14, z: 0.05, tone: "cyan", size: 2.7, region: "head" },
    { x: 0.34, y: -0.05, z: 0.04, tone: "white", size: 2.0, region: "head" },
    { x: 0.21, y: -0.05, z: 0.09, tone: "violet", size: 2.1, region: "head" },
    { x: 0.14, y: -0.17, z: 0.14, tone: "violet", size: 2.3, region: "head" },
    { x: 0.23, y: -0.22, z: 0.13, tone: "cyan", size: 3.0, region: "head", isEye: true },
    { x: 0.01, y: -0.23, z: 0.08, tone: "white", size: 1.9, region: "head" },
    { x: -0.04, y: -0.18, z: -0.09, tone: "violet", size: 1.8, region: "head" },
    { x: 0.19, y: -0.18, z: -0.1, tone: "violet", size: 1.6, region: "head" },
    { x: 0.15, y: -0.02, z: -0.05, tone: "cyan", size: 1.7, region: "head" },

    // 25..42: Seated arched spine, torso & hind foot
    { x: -0.15, y: -0.08, z: 0.06, tone: "violet", size: 2.1, region: "body" },
    { x: -0.17, y: -0.06, z: -0.12, tone: "violet", size: 1.8, region: "body" },
    { x: -0.34, y: 0.04, z: 0.05, tone: "violet", size: 2.5, region: "body" },
    { x: -0.35, y: 0.08, z: -0.13, tone: "cyan", size: 1.7, region: "body" },
    { x: -0.49, y: 0.23, z: 0.04, tone: "white", size: 2.2, region: "body" },
    { x: -0.54, y: 0.43, z: 0.02, tone: "violet", size: 2.1, region: "body" },
    { x: -0.39, y: 0.57, z: 0.07, tone: "cyan", size: 2.2, region: "body" },
    { x: -0.16, y: 0.59, z: 0.12, tone: "white", size: 2.3, region: "body" },
    { x: 0.14, y: 0.59, z: 0.14, tone: "cyan", size: 2.4, region: "body" },
    { x: 0.24, y: 0.54, z: 0.1, tone: "white", size: 2.1, region: "body" },
    { x: -0.25, y: 0.34, z: 0.19, tone: "cyan", size: 2.7, region: "body" },
    { x: -0.04, y: 0.19, z: 0.2, tone: "violet", size: 2.5, region: "body" },
    { x: -0.09, y: 0.39, z: 0.19, tone: "violet", size: 2.2, region: "body" },
    { x: 0.09, y: 0.43, z: 0.14, tone: "cyan", size: 2.1, region: "body" },
    { x: 0.17, y: 0.14, z: 0.14, tone: "cyan", size: 2.4, region: "body" },
    { x: 0.18, y: 0.31, z: 0.11, tone: "white", size: 2.0, region: "body" },
    { x: -0.14, y: 0.34, z: -0.16, tone: "violet", size: 1.6, region: "body" },
    { x: 0.08, y: 0.18, z: -0.13, tone: "cyan", size: 1.6, region: "body" },

    // 43..49: Poised forepaws reaching right toward the pocket watch
    { x: 0.26, y: 0.08, z: 0.13, tone: "cyan", size: 2.2, region: "paw" },
    { x: 0.34, y: 0.16, z: 0.14, tone: "white", size: 2.1, region: "paw" },
    { x: 0.39, y: 0.12, z: 0.15, tone: "cyan", size: 2.5, region: "paw" },
    { x: 0.27, y: 0.27, z: 0.15, tone: "violet", size: 2.1, region: "paw" },
    { x: 0.36, y: 0.36, z: 0.14, tone: "violet", size: 2.3, region: "paw" },
    { x: 0.39, y: 0.44, z: 0.13, tone: "white", size: 2.2, region: "paw" },
    { x: 0.24, y: 0.42, z: 0.1, tone: "cyan", size: 1.9, region: "paw" },

    // 50..54: Cotton tail tuft
    { x: -0.59, y: 0.29, z: 0.01, tone: "violet", size: 2.0, region: "tail" },
    { x: -0.68, y: 0.38, z: 0.04, tone: "violet", size: 2.4, region: "tail" },
    { x: -0.64, y: 0.49, z: 0.0, tone: "white", size: 2.1, region: "tail" },
    { x: -0.57, y: 0.41, z: -0.08, tone: "violet", size: 1.7, region: "tail" },
    { x: -0.58, y: 0.39, z: 0.09, tone: "cyan", size: 1.9, region: "tail" },
  ];

  const edges: [number, number][] = [
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0],
    [0, 5], [1, 5], [1, 4], [2, 4], [5, 3], [6, 1],
    [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 7],
    [7, 13], [8, 13], [9, 13], [10, 13], [11, 13], [12, 13],
    [6, 7], [0, 7], [5, 8],
    [12, 14], [14, 15], [15, 16], [16, 17], [17, 18], [18, 19],
    [19, 21], [21, 7], [21, 0], [12, 20], [14, 20], [15, 20],
    [16, 20], [17, 20], [18, 20], [19, 20], [19, 12], [19, 7],
    [21, 22], [22, 0], [22, 23], [23, 14], [23, 15], [23, 16],
    [23, 24], [24, 17], [24, 18], [24, 22], [18, 21], [14, 21],
    [21, 25], [22, 26], [25, 26], [25, 27], [26, 28], [27, 28],
    [27, 29], [28, 29], [29, 30], [30, 31], [31, 32], [32, 33],
    [33, 34], [34, 38], [38, 32], [38, 37], [37, 32], [37, 31],
    [25, 36], [27, 36], [27, 35], [29, 35], [30, 35], [31, 35],
    [35, 36], [35, 37], [36, 37], [36, 39], [36, 40], [37, 40],
    [37, 38], [38, 40], [39, 40], [25, 39], [19, 39], [18, 39],
    [21, 36], [24, 39], [24, 42], [26, 42], [26, 41], [28, 41],
    [29, 41], [30, 41], [31, 41], [41, 42], [42, 39], [41, 37],
    [32, 35], [33, 38], [34, 49], [38, 49], [40, 49],
    [39, 43], [43, 44], [44, 45], [45, 43], [18, 43], [40, 43],
    [40, 44], [40, 46], [46, 47], [47, 48], [48, 49], [49, 46],
    [46, 44], [47, 49], [39, 46], [42, 43],
    [29, 50], [50, 51], [51, 52], [52, 30], [30, 50],
    [50, 54], [51, 54], [52, 54], [29, 54], [30, 54],
    [50, 53], [51, 53], [52, 53], [29, 53], [30, 53],
  ];

  return { vertices, edges };
}

/**
 * Downward-plunging constellation White Rabbit silhouette aligned 1-to-1 with Keyframe 7 (`07-dive.jpg`):
 * head and forepaws leading downward toward the rabbit hole, swept-back sculpted ears, arched coat torso,
 * and elongated hind legs trailing upward — using the Hero page's silver-white, icy cyan, and restrained violet palette.
 */
export function createDivingRabbitMesh(): WireframeMesh3D {
  const vertices: MeshVertex3D[] = [
    // 0..5: Left upright swept-back ear
    { x: -0.18, y: 0.08, z: 0.05, tone: "white", size: 1.9, region: "ear" },
    { x: -0.22, y: -0.1, z: 0.04, tone: "cyan", size: 2.0, region: "ear" },
    { x: -0.15, y: -0.26, z: 0.01, tone: "white", size: 2.3, region: "ear" },
    { x: -0.09, y: -0.22, z: -0.03, tone: "violet", size: 1.8, region: "ear" },
    { x: -0.1, y: -0.04, z: 0.0, tone: "white", size: 1.8, region: "ear" },
    { x: -0.14, y: -0.12, z: 0.07, tone: "cyan", size: 1.6, region: "ear" },

    // 6..11: Right longer swept-back ear angling up-right
    { x: -0.05, y: 0.05, z: 0.08, tone: "white", size: 2.0, region: "ear" },
    { x: 0.04, y: -0.1, z: 0.09, tone: "cyan", size: 2.1, region: "ear" },
    { x: 0.17, y: -0.22, z: 0.07, tone: "white", size: 2.4, region: "ear" },
    { x: 0.21, y: -0.15, z: 0.03, tone: "cyan", size: 2.0, region: "ear" },
    { x: 0.1, y: -0.01, z: 0.04, tone: "violet", size: 1.8, region: "ear" },
    { x: 0.08, y: -0.11, z: 0.12, tone: "white", size: 1.7, region: "ear" },

    // 12..19: Downward-angled rabbit head & snout (leading downward into hole)
    { x: -0.26, y: 0.24, z: 0.08, tone: "white", size: 2.1, region: "head" },
    { x: -0.34, y: 0.39, z: 0.11, tone: "cyan", size: 2.5, region: "head" },
    { x: -0.32, y: 0.49, z: 0.1, tone: "white", size: 2.6, region: "head" },
    { x: -0.19, y: 0.5, z: 0.09, tone: "white", size: 2.1, region: "head" },
    { x: -0.1, y: 0.36, z: 0.13, tone: "cyan", size: 2.2, region: "head" },
    { x: -0.2, y: 0.31, z: 0.16, tone: "cyan", size: 3.0, region: "head", isEye: true },
    { x: -0.09, y: 0.18, z: 0.09, tone: "white", size: 2.0, region: "head" },
    { x: -0.18, y: 0.29, z: -0.08, tone: "violet", size: 1.7, region: "head" },

    // 20..30: Arched plunging torso & billowing coat silhouette
    { x: 0.04, y: 0.19, z: 0.12, tone: "white", size: 2.2, region: "body" },
    { x: 0.18, y: 0.05, z: 0.11, tone: "cyan", size: 2.4, region: "body" },
    { x: 0.29, y: -0.09, z: 0.07, tone: "violet", size: 2.3, region: "body" },
    { x: 0.36, y: -0.24, z: 0.04, tone: "white", size: 2.1, region: "body" },
    { x: 0.17, y: -0.32, z: 0.02, tone: "cyan", size: 2.2, region: "body" },
    { x: 0.01, y: -0.27, z: 0.05, tone: "white", size: 2.0, region: "body" },
    { x: -0.06, y: 0.33, z: -0.05, tone: "violet", size: 1.8, region: "body" },
    { x: 0.11, y: 0.23, z: -0.07, tone: "cyan", size: 1.9, region: "body" },
    { x: 0.24, y: 0.08, z: -0.09, tone: "violet", size: 1.8, region: "body" },
    { x: 0.11, y: -0.06, z: 0.15, tone: "white", size: 2.4, region: "body" },
    { x: 0.21, y: -0.19, z: 0.13, tone: "cyan", size: 2.3, region: "body" },

    // 31..36: Leading forepaws cradling the watch at the bottom edge of the dive
    { x: -0.3, y: 0.62, z: 0.1, tone: "white", size: 2.2, region: "paw" },
    { x: -0.35, y: 0.75, z: 0.11, tone: "cyan", size: 2.4, region: "paw" },
    { x: -0.25, y: 0.78, z: 0.13, tone: "white", size: 2.3, region: "paw" },
    { x: -0.05, y: 0.57, z: 0.12, tone: "cyan", size: 2.2, region: "paw" },
    { x: -0.09, y: 0.74, z: 0.14, tone: "white", size: 2.5, region: "paw" },
    { x: -0.17, y: 0.81, z: 0.12, tone: "cyan", size: 2.3, region: "paw" },

    // 37..44: Elongated muscular hind legs & cotton tail trailing upward
    { x: 0.09, y: -0.44, z: 0.06, tone: "white", size: 2.2, region: "tail" },
    { x: 0.16, y: -0.56, z: 0.08, tone: "cyan", size: 2.1, region: "body" },
    { x: 0.21, y: -0.78, z: 0.07, tone: "white", size: 2.5, region: "body" },
    { x: 0.28, y: -0.74, z: 0.04, tone: "cyan", size: 2.2, region: "body" },
    { x: 0.25, y: -0.52, z: 0.03, tone: "white", size: 2.0, region: "body" },
    { x: 0.35, y: -0.52, z: -0.02, tone: "violet", size: 2.1, region: "body" },
    { x: 0.42, y: -0.76, z: -0.04, tone: "white", size: 2.5, region: "body" },
    { x: 0.48, y: -0.7, z: -0.06, tone: "cyan", size: 2.1, region: "body" },
  ];

  const edges: [number, number][] = [
    // Left ear
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 5], [1, 5], [2, 5], [3, 5], [4, 5],
    // Right ear
    [6, 7], [7, 8], [8, 9], [9, 10], [10, 6], [6, 11], [7, 11], [8, 11], [9, 11], [10, 11],
    [4, 6], [0, 6],
    // Head & eye facet cluster
    [0, 12], [12, 13], [13, 14], [14, 15], [15, 16], [16, 18], [18, 6], [18, 0],
    [12, 17], [13, 17], [14, 17], [15, 17], [16, 17], [18, 17],
    [12, 19], [14, 19], [15, 19], [18, 19], [19, 26],
    // Torso & billowing coat
    [18, 20], [16, 20], [20, 21], [21, 22], [22, 23], [23, 24], [24, 25], [25, 10],
    [20, 29], [21, 29], [22, 29], [25, 29], [10, 29], [18, 29],
    [21, 30], [22, 30], [23, 30], [24, 30], [25, 30], [29, 30],
    [20, 27], [21, 28], [22, 28], [27, 28], [26, 27], [16, 26], [15, 26],
    // Forepaws leading downward
    [14, 31], [15, 31], [31, 32], [32, 33], [33, 31], [15, 33],
    [16, 34], [20, 34], [34, 35], [35, 36], [36, 34], [33, 36], [15, 34], [26, 34],
    // Tail & trailing upward hind legs
    [25, 37], [24, 37], [37, 38], [38, 39], [39, 40], [40, 41], [41, 38], [24, 41], [37, 41],
    [23, 42], [24, 42], [30, 42], [41, 42], [42, 43], [43, 44], [44, 23], [42, 44], [40, 43],
  ];

  return { vertices, edges };
}

/**
 * Sprawling antigravity constellation White Rabbit silhouette matching Panel 2:
 * tall V-angled paired ears, alert head angled right, outstretched left paw flung up-left,
 * right arm reaching right holding the glowing pocket watch, fluttering blue coat torso,
 * and sprawling kicked-out hind legs suspended in zero gravity.
 */
export function createAntigravityRabbitMesh(): WireframeMesh3D {
  const vertices: MeshVertex3D[] = [
    // 0..5: Left tall ear angled up-left
    { x: -0.22, y: -0.34, z: 0.04, tone: "cyan", size: 2.0, region: "ear" },
    { x: -0.37, y: -0.58, z: 0.06, tone: "white", size: 2.1, region: "ear" },
    { x: -0.52, y: -0.82, z: 0.03, tone: "cyan", size: 2.5, region: "ear" },
    { x: -0.43, y: -0.84, z: -0.02, tone: "violet", size: 2.0, region: "ear" },
    { x: -0.27, y: -0.58, z: -0.01, tone: "cyan", size: 1.9, region: "ear" },
    { x: -0.33, y: -0.66, z: 0.08, tone: "white", size: 1.8, region: "ear" },

    // 6..11: Right tall ear upright-slightly-left
    { x: -0.1, y: -0.38, z: 0.07, tone: "white", size: 2.1, region: "ear" },
    { x: -0.15, y: -0.64, z: 0.09, tone: "cyan", size: 2.2, region: "ear" },
    { x: -0.17, y: -0.89, z: 0.06, tone: "white", size: 2.6, region: "ear" },
    { x: -0.08, y: -0.78, z: 0.02, tone: "violet", size: 2.0, region: "ear" },
    { x: -0.02, y: -0.54, z: 0.04, tone: "cyan", size: 2.0, region: "ear" },
    { x: -0.09, y: -0.65, z: 0.11, tone: "white", size: 1.7, region: "ear" },

    // 12..19: Alert tilted head & muzzle facing right toward pocket watch
    { x: -0.26, y: -0.2, z: 0.08, tone: "cyan", size: 2.1, region: "head" },
    { x: -0.19, y: -0.05, z: 0.1, tone: "violet", size: 2.0, region: "head" },
    { x: -0.01, y: -0.01, z: 0.12, tone: "white", size: 2.3, region: "head" },
    { x: 0.11, y: -0.09, z: 0.11, tone: "cyan", size: 2.6, region: "head" },
    { x: 0.09, y: -0.22, z: 0.1, tone: "white", size: 2.3, region: "head" },
    { x: -0.02, y: -0.2, z: 0.16, tone: "cyan", size: 3.0, region: "head", isEye: true },
    { x: 0.01, y: -0.34, z: 0.07, tone: "white", size: 2.1, region: "head" },
    { x: -0.14, y: -0.21, z: -0.08, tone: "violet", size: 1.8, region: "head" },

    // 20..25: Outstretched left paw flung up-left in antigravity
    { x: -0.3, y: 0.04, z: 0.07, tone: "cyan", size: 2.2, region: "paw" },
    { x: -0.45, y: 0.14, z: 0.08, tone: "white", size: 2.1, region: "paw" },
    { x: -0.58, y: 0.24, z: 0.09, tone: "cyan", size: 2.5, region: "paw" },
    { x: -0.51, y: 0.34, z: 0.07, tone: "violet", size: 2.1, region: "paw" },
    { x: -0.36, y: 0.25, z: 0.06, tone: "white", size: 2.0, region: "paw" },
    { x: -0.44, y: 0.22, z: 0.12, tone: "cyan", size: 1.8, region: "paw" },

    // 26..30: Outstretched right arm reaching right to hold the pocket watch
    { x: 0.1, y: 0.04, z: 0.11, tone: "cyan", size: 2.3, region: "paw" },
    { x: 0.25, y: -0.03, z: 0.12, tone: "white", size: 2.2, region: "paw" },
    { x: 0.39, y: -0.1, z: 0.13, tone: "cyan", size: 2.6, region: "paw" },
    { x: 0.34, y: 0.05, z: 0.11, tone: "violet", size: 2.1, region: "paw" },
    { x: 0.21, y: 0.11, z: 0.09, tone: "white", size: 2.0, region: "paw" },

    // 31..39: Floating Victorian coat torso & chest
    { x: -0.21, y: 0.16, z: 0.12, tone: "white", size: 2.4, region: "body" },
    { x: -0.05, y: 0.13, z: 0.16, tone: "cyan", size: 2.6, region: "body" },
    { x: 0.09, y: 0.23, z: 0.14, tone: "violet", size: 2.4, region: "body" },
    { x: -0.28, y: 0.36, z: 0.08, tone: "cyan", size: 2.2, region: "body" },
    { x: -0.09, y: 0.38, z: 0.15, tone: "white", size: 2.5, region: "body" },
    { x: 0.12, y: 0.42, z: 0.11, tone: "cyan", size: 2.3, region: "body" },
    { x: -0.22, y: 0.52, z: 0.05, tone: "violet", size: 2.1, region: "body" },
    { x: -0.02, y: 0.56, z: 0.09, tone: "cyan", size: 2.3, region: "body" },
    { x: -0.35, y: 0.46, z: -0.04, tone: "white", size: 2.2, region: "tail" },

    // 40..49: Two sprawling kicked-out hind legs flailing in antigravity (down-right & forward-right)
    { x: 0.14, y: 0.62, z: 0.08, tone: "white", size: 2.2, region: "body" },
    { x: 0.27, y: 0.76, z: 0.06, tone: "cyan", size: 2.3, region: "body" },
    { x: 0.41, y: 0.87, z: 0.05, tone: "white", size: 2.6, region: "body" },
    { x: 0.46, y: 0.77, z: 0.03, tone: "violet", size: 2.2, region: "body" },
    { x: 0.28, y: 0.61, z: 0.07, tone: "cyan", size: 2.0, region: "body" },

    { x: 0.29, y: 0.45, z: 0.09, tone: "violet", size: 2.2, region: "body" },
    { x: 0.47, y: 0.41, z: 0.08, tone: "cyan", size: 2.4, region: "body" },
    { x: 0.62, y: 0.31, z: 0.06, tone: "white", size: 2.7, region: "body" },
    { x: 0.65, y: 0.42, z: 0.04, tone: "violet", size: 2.3, region: "body" },
    { x: 0.45, y: 0.54, z: 0.06, tone: "cyan", size: 2.1, region: "body" },
  ];

  const edges: [number, number][] = [
    // Left ear
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 5], [1, 5], [2, 5], [3, 5], [4, 5],
    // Right ear
    [6, 7], [7, 8], [8, 9], [9, 10], [10, 6], [6, 11], [7, 11], [8, 11], [9, 11], [10, 11],
    [4, 6], [0, 6],
    // Head
    [0, 12], [12, 13], [13, 14], [14, 15], [15, 16], [16, 18], [18, 6], [18, 10],
    [12, 17], [13, 17], [14, 17], [15, 17], [16, 17], [18, 17],
    [12, 19], [13, 19], [14, 19], [18, 19],
    // Left antigravity arm & paw
    [13, 20], [20, 21], [21, 22], [22, 23], [23, 24], [24, 20],
    [20, 25], [21, 25], [22, 25], [23, 25], [24, 25], [24, 31],
    // Right arm holding pocket watch
    [14, 26], [15, 26], [26, 27], [27, 28], [28, 29], [29, 30], [30, 26], [27, 29], [30, 32],
    // Floating coat torso & tail
    [13, 31], [14, 32], [20, 31], [26, 32], [26, 33], [30, 33],
    [31, 32], [32, 33], [31, 34], [31, 35], [32, 35], [33, 35], [33, 36],
    [34, 35], [35, 36], [34, 37], [35, 37], [35, 38], [36, 38], [37, 38],
    [34, 39], [37, 39], [24, 34],
    // Lower kicked hind leg
    [38, 40], [36, 40], [40, 41], [41, 42], [42, 43], [43, 44], [44, 40],
    [40, 43], [41, 44], [37, 40], [38, 44],
    // Upper kicked hind leg
    [36, 45], [33, 45], [45, 46], [46, 47], [47, 48], [48, 49], [49, 45],
    [45, 48], [46, 49], [40, 45], [44, 49],
  ];

  return { vertices, edges };
}

/**
 * Smooth, architectural radial-concentric wireframe surface surrounding the portal opening.
 * Designed to undulate smoothly like a refined monochrome wireframe water/gravity ripple
 * (clean concentric rings + slender radial meridians, zero messy AI-slop triangles).
 */
export function createPortalFunnelMesh(
  rings = 9,
  segments = 36
): PortalFunnelMesh3D {
  const vertices: (Vec3 & { normRadius: number })[] = [];
  const edges: [number, number][] = [];

  for (let r = 0; r < rings; r++) {
    const normRadius = r / (rings - 1);
    // Ring 0 sits just inside the aperture depression, expanding smoothly outward across the surface
    const radius = 0.56 + Math.pow(normRadius, 1.05) * 1.55;
    // Gentle architectural well curvature inside the inner rim
    const baseDepth = normRadius < 0.25 ? (0.25 - normRadius) * 0.95 : 0;

    for (let s = 0; s < segments; s++) {
      const angle = (s / segments) * Math.PI * 2;
      vertices.push({
        x: Math.cos(angle) * radius,
        y: baseDepth,
        z: Math.sin(angle) * radius,
        normRadius,
      });
    }
  }

  for (let r = 0; r < rings; r++) {
    const rowStart = r * segments;
    for (let s = 0; s < segments; s++) {
      const nextS = (s + 1) % segments;
      const currIdx = rowStart + s;
      // Smooth concentric ring arc
      edges.push([currIdx, rowStart + nextS]);

      // Clean radial meridians (every 3rd segment so the wireframe stays airy and architectural)
      if (r < rings - 1 && s % 3 === 0) {
        edges.push([currIdx, (r + 1) * segments + s]);
      }
    }
  }

  return { rings, segments, vertices, edges };
}

/**
 * Smoothly damped radial traveling wave height for the architectural wireframe ripple
 * triggered when the constellation rabbit falls into the hole.
 */
export function evaluateWireframeRippleHeight(
  normalizedRadius: number,
  rippleProgress: number
): number {
  if (rippleProgress <= 0 || rippleProgress >= 1) return 0;

  // Wavefront radiates outward from the portal rim (0 -> 1.25)
  const waveFront = rippleProgress * 1.35;
  const distFromFront = normalizedRadius - waveFront;
  // Gaussian wave packet so the ripple stays smooth and localized rather than jittery noise
  const packet = Math.exp(-(distFromFront * distFromFront) / 0.045);
  // Smooth start and gentle natural dissipation to 0
  const envelope = Math.sin(rippleProgress * Math.PI) * (1 - rippleProgress * 0.35);
  const spatialFade = 1 - normalizedRadius * 0.45;

  return Math.sin(distFromFront * 17.5) * packet * envelope * spatialFade;
}

/**
 * Evaluates the curved 3D rabbit-hole tunnel centerline at normalized depth `zNorm` (0 = mouth at camera,
 * 1 = far bend ahead) as the viewer travels downward along `travelProgress` (0 -> 1).
 * Translates the sweeping curved descent perspective into clean mathematical space.
 */
export function evaluateCurvedTunnelCenter(
  zNorm: number,
  travelProgress: number
): { x: number; y: number } {
  const z = Math.max(0, Math.min(1, zNorm));
  if (z === 0) return { x: 0, y: 0 };

  // Smooth S-curve bend that sweeps laterally and dips downward as depth recedes
  const bendEnvelope = Math.pow(z, 1.45);
  const phase = travelProgress * Math.PI * 2.15;
  const x =
    (Math.sin(z * 2.6 + phase) - Math.sin(phase)) * 0.34 * bendEnvelope +
    Math.cos(phase * 0.7) * 0.14 * bendEnvelope;
  const y =
    (Math.cos(z * 2.1 + phase * 0.85) - Math.cos(phase * 0.85)) *
      0.22 *
      bendEnvelope +
    0.16 * bendEnvelope;

  return { x, y };
}

export interface WormholeRingMetrics {
  cx: number;
  cy: number;
  y: number;
  rx: number;
  ry: number;
}

export interface SpaceWellStratumMetrics {
  cx: number;
  cy: number;
  radius: number;
  ovalRatio: number;
  swirlAngle: number;
  wobbleAmp: number;
}

export interface SpaceWellDebrisItem {
  kind: "shard" | "wisp";
  angle: number;
  depthSeed: number;
  radialPos: number;
  size: number;
  spinRate: number;
  arcSpan: number;
  tone: "plum" | "violet" | "indigo" | "cyan" | "silver";
}

/**
 * Evaluates a single ring of a top-down hyperbolic 3D wireframe wormhole funnel
 * (`depthNorm` 0 = wide near-camera rim, 1 = deep narrow glowing vortex throat),
 * matching the pulsing deep-space cyan-to-violet wormhole perspective in Image 1.
 */
export function evaluateWormholeRing(
  depthNorm: number,
  pulsePhase: number,
  width: number,
  height: number
): WormholeRingMetrics {
  const u = Math.max(0, Math.min(1, depthNorm));
  const maxSpan = Math.hypot(width, height) * 0.74;
  const throatRx = Math.max(18, Math.min(width, height) * 0.068);
  const pulse = 1 + Math.sin(pulsePhase * Math.PI * 2 - u * 7.5) * 0.028 * (1 - u * 0.5);

  // Hyperbolic trumpet curvature: stays broad near the camera rim, curves steeply into the throat
  const curve = Math.pow(1 - u, 1.92);
  const rx = (throatRx + (maxSpan - throatRx) * curve) * pulse;
  const ry = rx * (0.72 - u * 0.24);

  const rimY = height * 0.44;
  const throatY = height * 0.67;
  const cy = rimY + (throatY - rimY) * Math.pow(u, 0.78);

  return {
    cx: width * 0.5,
    cy,
    y: cy,
    rx,
    ry,
  };
}

/**
 * Evaluates a tight interior cylindrical stratum ALREADY INSIDE a deep Space Well
 * (`depthNorm` 0 = enclosing wall brushing the camera, 1 = deep bottomless abyss below)
 * with organic dizzying camera vertigo drift and swirling angle.
 */
export function evaluateSpaceWellStratum(
  depthNorm: number,
  spinPhase: number,
  width: number,
  height: number
): SpaceWellStratumMetrics {
  const u = Math.max(0, Math.min(1, depthNorm));
  const minDim = Math.min(width, height);
  const enclosingR = Math.hypot(width, height) * 0.58;
  const abyssR = Math.max(22, minDim * 0.082);

  // Tight cylindrical well interior tapering smoothly downward into the deep pit
  const perspective = 1 / (1 + Math.pow(u, 1.32) * 5.2);
  const radius = abyssR + (enclosingR - abyssR) * perspective;

  // Dizzying subtle spiral vertigo wobble shifting deeper strata organically
  const driftScale = minDim * 0.065 * Math.pow(u, 0.85);
  const cx = width * 0.5 + Math.cos(spinPhase * 1.4 + u * 3.1) * driftScale;
  const cy = height * 0.5 + Math.sin(spinPhase * 1.15 + u * 2.7) * driftScale * 0.85;

  return {
    cx,
    cy,
    radius,
    ovalRatio: 0.92 + Math.sin(spinPhase * 0.9 + u * 4.2) * 0.06,
    swirlAngle: spinPhase * 1.35 + u * 2.4,
    wobbleAmp: 0.035 + (1 - u) * 0.04,
  };
}

/**
 * Generates deterministic chaotic Space Well cosmic shards and swirling nebula wisps
 * whipping upward along the enclosing dark-space well walls (zero dull CAD gridlines).
 */
export function generateSpaceWellDebris(count: number): SpaceWellDebrisItem[] {
  const rand = mulberry32(883142);
  const tones: readonly SpaceWellDebrisItem["tone"][] = [
    "plum",
    "violet",
    "indigo",
    "cyan",
    "silver",
  ];
  const items: SpaceWellDebrisItem[] = [];

  for (let i = 0; i < count; i++) {
    const isShard = i % 3 !== 0;
    const tone =
      i % 7 === 0
        ? tones[3]
        : i % 5 === 0
          ? tones[4]
          : i % 3 === 0
            ? tones[2]
            : i % 2 === 0
              ? tones[1]
              : tones[0];

    items.push({
      kind: isShard ? "shard" : "wisp",
      angle: rand() * Math.PI * 2,
      depthSeed: rand(),
      radialPos: 0.34 + rand() * 0.72,
      size: isShard ? 2.2 + rand() * 5.8 : 1.1 + rand() * 2.2,
      spinRate: (rand() > 0.5 ? 1 : -1) * (1.2 + rand() * 3.6),
      arcSpan: 0.22 + rand() * 0.52,
      tone,
    });
  }

  return items;
}

/**
 * Geometric chronometer / pocket watch aligned with the antique watch held in the
 * storybook rabbit's paw, then focusing cleanly center-screen before landing on the Hero.
 */
export function createPocketWatchGeometry(): PocketWatchGeometry {
  const dialTicks = Array.from({ length: 12 }, (_, i) => ({
    angle: (i / 12) * Math.PI * 2 - Math.PI / 2,
    major: i % 3 === 0,
  }));

  const bowPoints: Vec3[] = [];
  const bowSteps = 12;
  for (let i = 0; i < bowSteps; i++) {
    const a = (i / bowSteps) * Math.PI * 2;
    bowPoints.push({
      x: Math.cos(a) * 0.056,
      y: -0.32 + Math.sin(a) * 0.044,
      z: Math.sin(a) * 0.014,
    });
  }

  return {
    center: { x: 0.62, y: 0.14, z: 0.12 },
    outerRadius: 0.24,
    innerRadius: 0.185,
    dialTicks,
    bowPoints,
    tiltAngle: 0.12,
  };
}

export function createArmillaryRings(): ArmillaryRing3D[] {
  return [
    {
      id: "outer-ecliptic",
      radius: 1.0,
      tiltX: 0.34,
      tiltY: 0.22,
      tiltZ: 0.12,
      speedX: 0.08,
      speedY: 0.18,
      tone: "white",
      segments: 64,
    },
    {
      id: "meridian-violet",
      radius: 0.91,
      tiltX: 1.18,
      tiltY: -0.45,
      tiltZ: 0.28,
      speedX: -0.14,
      speedY: 0.11,
      tone: "violet",
      segments: 60,
    },
    {
      id: "equatorial-cyan",
      radius: 0.82,
      tiltX: 0.68,
      tiltY: 0.92,
      tiltZ: -0.35,
      speedX: 0.12,
      speedY: -0.21,
      tone: "cyan",
      segments: 56,
    },
    {
      id: "inner-gimbal-a",
      radius: 0.69,
      tiltX: -0.82,
      tiltY: 0.42,
      tiltZ: 0.52,
      speedX: 0.19,
      speedY: 0.15,
      tone: "violet",
      segments: 48,
      dashed: true,
    },
    {
      id: "inner-gimbal-b",
      radius: 0.56,
      tiltX: 0.22,
      tiltY: -1.04,
      tiltZ: 0.18,
      speedX: -0.16,
      speedY: -0.24,
      tone: "cyan",
      segments: 44,
    },
    {
      id: "chronometer-core",
      radius: 0.43,
      tiltX: 0.16,
      tiltY: 0.12,
      tiltZ: 0.0,
      speedX: 0.05,
      speedY: 0.07,
      tone: "white",
      segments: 40,
    },
  ];
}

export function rotatePoint3D(p: Vec3, rotX: number, rotY: number, rotZ = 0): Vec3 {
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const x1 = p.x * cosY + p.z * sinY;
  const z1 = -p.x * sinY + p.z * cosY;

  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;

  if (rotZ === 0) {
    return { x: x1, y: y2, z: z2 };
  }

  const cosZ = Math.cos(rotZ);
  const sinZ = Math.sin(rotZ);
  return {
    x: x1 * cosZ - y2 * sinZ,
    y: x1 * sinZ + y2 * cosZ,
    z: z2,
  };
}

export function projectPoint3D(
  p: Vec3,
  fov: number,
  cameraZ: number,
  cx: number,
  cy: number,
  scale: number
): ProjectedPoint {
  const dz = Math.max(0.45, cameraZ - p.z);
  const perspective = fov / dz;
  return {
    x: cx + p.x * scale * perspective,
    y: cy + p.y * scale * perspective,
    scale: perspective,
    depth: p.z,
  };
}

export function generateDissolveParticles(
  mesh: WireframeMesh3D,
  count: number
): DissolveParticle[] {
  const rand = mulberry32(20260419);
  const palette: readonly ("#8B5CF6" | "#38BDF8" | "#E2E8F0")[] = [
    "#8B5CF6",
    "#38BDF8",
    "#E2E8F0",
  ];
  const particles: DissolveParticle[] = [];

  for (let i = 0; i < count; i++) {
    let origin: Vec3;
    if (i < mesh.vertices.length) {
      const v = mesh.vertices[i];
      origin = { x: v.x, y: v.y, z: v.z };
    } else {
      const edge = mesh.edges[i % mesh.edges.length];
      const a = mesh.vertices[edge[0]];
      const b = mesh.vertices[edge[1]];
      const t = rand();
      origin = {
        x: a.x + (b.x - a.x) * t + (rand() - 0.5) * 0.03,
        y: a.y + (b.y - a.y) * t + (rand() - 0.5) * 0.03,
        z: a.z + (b.z - a.z) * t + (rand() - 0.5) * 0.04,
      };
    }

    const colorPick =
      i % 3 === 0 ? palette[2] : i % 3 === 1 ? palette[1] : palette[0];

    particles.push({
      origin,
      vx: (rand() - 0.5) * 0.3,
      vy: 0.65 + rand() * 1.25,
      vz: (rand() - 0.5) * 0.35,
      size: 0.9 + rand() * 1.8,
      color: colorPick,
      delay: rand() * 0.22,
      driftPhase: rand() * Math.PI * 2,
    });
  }

  return particles;
}

export function generateAmbientDust(count: number): AmbientDust[] {
  const rand = mulberry32(99173);
  const colors: readonly ("#8B5CF6" | "#38BDF8" | "#E2E8F0")[] = [
    "#8B5CF6",
    "#38BDF8",
    "#E2E8F0",
  ];
  const dust: AmbientDust[] = [];

  for (let i = 0; i < count; i++) {
    const angle = rand() * Math.PI * 2;
    const radius = 0.32 + Math.sqrt(rand()) * 1.15;
    dust.push({
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius * 0.88,
      z: (rand() - 0.5) * 0.7,
      size: 0.65 + rand() * 1.35,
      color: colors[i % colors.length],
      phase: rand() * Math.PI * 2,
    });
  }

  return dust;
}

/**
 * Generates deterministic square architectural micro-pixels and luminous fine dust motes
 * anchored to the diving rabbit's silhouette for the distortion -> pixels/dust -> constellation
 * metamorphosis inside the curved descent. Strictly restricted to the Hero palette.
 */
export function generatePixelDustParticles(
  mesh: WireframeMesh3D,
  count: number
): PixelDustParticle[] {
  const rand = mulberry32(4172026);
  const palette: readonly ("#8B5CF6" | "#38BDF8" | "#E2E8F0" | "#94A3B8")[] = [
    "#E2E8F0",
    "#38BDF8",
    "#94A3B8",
    "#8B5CF6",
  ];
  const particles: PixelDustParticle[] = [];

  for (let i = 0; i < count; i++) {
    const edge = mesh.edges[i % mesh.edges.length];
    const a = mesh.vertices[edge[0]];
    const b = mesh.vertices[edge[1]];
    const lerp = rand();
    const isPixel = i % 2 === 0;
    // Favor silver/slate/cyan with restrained violet matching the existing Hero hierarchy
    const color =
      i % 7 === 0
        ? palette[3]
        : i % 3 === 0
          ? palette[1]
          : i % 2 === 0
            ? palette[0]
            : palette[2];

    particles.push({
      origin: {
        x: a.x + (b.x - a.x) * lerp + (rand() - 0.5) * 0.08,
        y: a.y + (b.y - a.y) * lerp + (rand() - 0.5) * 0.08,
        z: a.z + (b.z - a.z) * lerp + (rand() - 0.5) * 0.06,
      },
      kind: isPixel ? "pixel" : "dust",
      vx: (rand() - 0.5) * 0.95,
      // Upward slipstream draft relative to the falling camera
      vy: -(0.35 + rand() * 1.15),
      spin: (rand() - 0.5) * 4.5,
      size: isPixel ? 1.8 + rand() * 2.8 : 0.9 + rand() * 1.6,
      color,
      delay: rand() * 0.34,
      driftPhase: rand() * Math.PI * 2,
    });
  }

  return particles;
}

export function computeClockHandAngles(date: Date): {
  hour: number;
  minute: number;
  second: number;
} {
  const ms = date.getMilliseconds();
  const seconds = date.getSeconds() + ms / 1000;
  const minutes = date.getMinutes() + seconds / 60;
  const hours = (date.getHours() % 12) + minutes / 60;

  return {
    hour: (hours / 12) * Math.PI * 2 - Math.PI / 2,
    minute: (minutes / 60) * Math.PI * 2 - Math.PI / 2,
    second: (seconds / 60) * Math.PI * 2 - Math.PI / 2,
  };
}
