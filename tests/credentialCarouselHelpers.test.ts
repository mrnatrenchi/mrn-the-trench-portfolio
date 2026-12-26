import { describe, expect, it } from "vitest";
import {
  clampCarouselIndex,
  getLinearVisibleIndices,
  getSpotlightCardPose,
  getTwoCardPairPose,
} from "@/lib/credentialCarouselHelpers";

describe("credentialCarouselHelpers", () => {
  it("clamps navigation indices strictly within [0, count - 1] with zero wrap-around", () => {
    expect(clampCarouselIndex(-2, 4)).toBe(0);
    expect(clampCarouselIndex(-1, 4)).toBe(0);
    expect(clampCarouselIndex(0, 4)).toBe(0);
    expect(clampCarouselIndex(2, 4)).toBe(2);
    expect(clampCarouselIndex(3, 4)).toBe(3);
    expect(clampCarouselIndex(4, 4)).toBe(3);
    expect(clampCarouselIndex(10, 4)).toBe(3);
    expect(clampCarouselIndex(2, 1)).toBe(0);
    expect(clampCarouselIndex(2, 0)).toBe(0);
  });

  it("shows only real non-looping certificate indices with clear start and end bounds", () => {
    expect(getLinearVisibleIndices(0, 0)).toEqual([]);
    expect(getLinearVisibleIndices(1, 0)).toEqual([0]);
    expect(getLinearVisibleIndices(2, 0)).toEqual([0, 1]);
    expect(getLinearVisibleIndices(2, 1)).toEqual([0, 1]);
    expect(getLinearVisibleIndices(3, 0)).toEqual([0, 1, 2]);
    expect(getLinearVisibleIndices(3, 1)).toEqual([0, 1, 2]);
    expect(getLinearVisibleIndices(3, 2)).toEqual([0, 1, 2]);
    expect(getLinearVisibleIndices(7, 0)).toEqual([0, 1, 2]);
    expect(getLinearVisibleIndices(7, 3)).toEqual([1, 2, 3, 4, 5]);
    expect(getLinearVisibleIndices(7, 6)).toEqual([4, 5, 6]);
  });

  it("centers 2-certificate pairs cleanly with zero overlap on desktop", () => {
    const halfCard = 324 / 2;
    const firstActive = getTwoCardPairPose(0, 0, false);
    const secondCompanion = getTwoCardPairPose(1, 0, false);

    expect(firstActive.rotateY).toBe(0);
    expect(firstActive.scale).toBe(1);
    expect(secondCompanion.scale).toBeLessThan(firstActive.scale);
    const projectedHalfCompanion =
      halfCard *
      secondCompanion.scale *
      Math.cos((secondCompanion.rotateY * Math.PI) / 180);
    expect(secondCompanion.x - projectedHalfCompanion).toBeGreaterThan(
      firstActive.x + halfCard
    );

    const firstCompanion = getTwoCardPairPose(0, 1, false);
    const secondActive = getTwoCardPairPose(1, 1, false);
    expect(firstCompanion.x).toBe(-secondCompanion.x);
    expect(secondActive.x).toBe(-firstActive.x);
  });

  it("keeps the active spotlight card strictly flat and centered with symmetric convex wings", () => {
    const center = getSpotlightCardPose(0, false);
    expect(center).toEqual({
      x: 0,
      y: 0,
      scale: 1,
      rotateY: 0,
      opacity: 1,
      zIndex: 30,
    });

    const left1 = getSpotlightCardPose(-1, false);
    const right1 = getSpotlightCardPose(1, false);
    expect(left1.x).toBe(-right1.x);
    expect(left1.rotateY).toBe(-right1.rotateY);
    expect(left1.scale).toBe(right1.scale);
    expect(left1.opacity).toBe(right1.opacity);
    expect(left1.scale).toBeLessThan(center.scale);
    expect(left1.zIndex).toBeLessThan(center.zIndex);

    const left2 = getSpotlightCardPose(-2, false);
    const right2 = getSpotlightCardPose(2, false);
    expect(left2.x).toBe(-right2.x);
    expect(left2.rotateY).toBe(-right2.rotateY);
    expect(left2.scale).toBeLessThan(left1.scale);
    expect(left2.opacity).toBeLessThan(left1.opacity);
  });

  it("maintains positive non-overlapping clearance between center and wing cards on desktop", () => {
    const halfCard = 324 / 2;
    const right1 = getSpotlightCardPose(1, false);
    const projectedHalf1 =
      halfCard * right1.scale * Math.cos((right1.rotateY * Math.PI) / 180);
    expect(right1.x - projectedHalf1).toBeGreaterThan(halfCard);

    const right2 = getSpotlightCardPose(2, false);
    const projectedHalf2 =
      halfCard * right2.scale * Math.cos((right2.rotateY * Math.PI) / 180);
    expect(right2.x - projectedHalf2).toBeGreaterThan(right1.x + projectedHalf1);
  });
});
