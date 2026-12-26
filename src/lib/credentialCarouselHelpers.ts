export interface SpotlightCardPose {
  x: number;
  y: number;
  scale: number;
  rotateY: number;
  opacity: number;
  zIndex: number;
}

/**
 * Clamps an index strictly into [0, count - 1] with zero circular wrap-around
 * so carousel navigation starts cleanly at the first certificate and stops at the last.
 */
export function clampCarouselIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  return Math.max(0, Math.min(count - 1, index));
}

/**
 * Returns strictly non-repeating, non-looping item indices within `maxWing` slots
 * of `activeIndex`. Never wraps past index 0 or index `itemCount - 1`.
 */
export function getLinearVisibleIndices(
  itemCount: number,
  activeIndex: number,
  maxWing = 2
): readonly number[] {
  if (itemCount <= 0) return [];
  const active = clampCarouselIndex(activeIndex, itemCount);
  const start = Math.max(0, active - maxWing);
  const end = Math.min(itemCount - 1, active + maxWing);
  const indices: number[] = [];
  for (let i = start; i <= end; i++) {
    indices.push(i);
  }
  return indices;
}

/**
 * Computes an optically centered side-by-side 3D spotlight pose for tracks with
 * exactly 2 certificates so both cards stay visible without duplicating either item.
 */
export function getTwoCardPairPose(
  itemIndex: 0 | 1,
  activeIndex: 0 | 1,
  compact: boolean
): SpotlightCardPose {
  const isActive = itemIndex === activeIndex;
  const sign = itemIndex === 0 ? -1 : 1;

  if (compact) {
    if (isActive) {
      return {
        x: sign * 42,
        y: 0,
        scale: 1,
        rotateY: 0,
        opacity: 1,
        zIndex: 30,
      };
    }
    return {
      x: sign * 214,
      y: 6,
      scale: 0.85,
      rotateY: sign * 16,
      opacity: 0.78,
      zIndex: 20,
    };
  }

  if (isActive) {
    return {
      x: sign * 144,
      y: 0,
      scale: 1,
      rotateY: 0,
      opacity: 1,
      zIndex: 30,
    };
  }

  return {
    x: sign * 172,
    y: 7,
    scale: 0.87,
    rotateY: sign * 16,
    opacity: 0.84,
    zIndex: 20,
  };
}

/**
 * Computes clean planar 3D convex-arc transforms (no fisheye warping) for each slot
 * relative to the active center spotlight card (offset = 0).
 *
 * Spacing is calculated from card width (324px desktop / 268px compact) * scale * cos(rotateY)
 * so adjacent cards maintain a crisp ~12px architectural gap with zero overlap.
 */
export function getSpotlightCardPose(
  offset: number,
  compact: boolean
): SpotlightCardPose {
  const abs = Math.abs(offset);
  const sign = offset < 0 ? -1 : offset > 0 ? 1 : 0;

  if (abs === 0) {
    return {
      x: 0,
      y: 0,
      scale: 1,
      rotateY: 0,
      opacity: 1,
      zIndex: 30,
    };
  }

  if (abs === 1) {
    return {
      x: sign * (compact ? 250 : 304),
      y: compact ? 6 : 8,
      scale: compact ? 0.84 : 0.85,
      rotateY: sign * (compact ? 18 : 20),
      opacity: compact ? 0.58 : 0.78,
      zIndex: 20,
    };
  }

  if (abs === 2) {
    return {
      x: sign * (compact ? 432 : 542),
      y: compact ? 14 : 18,
      scale: compact ? 0.7 : 0.71,
      rotateY: sign * (compact ? 28 : 32),
      opacity: compact ? 0.28 : 0.52,
      zIndex: 10,
    };
  }

  return {
    x: sign * (compact ? 548 : 704),
    y: compact ? 22 : 26,
    scale: 0.62,
    rotateY: sign * 38,
    opacity: 0,
    zIndex: 0,
  };
}
