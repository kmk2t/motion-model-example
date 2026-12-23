import type { ExtraSpec, Point } from "../../lib/rig.ts";

export const LENGTHS = [0.08, 0.075, 0.07, 0.065, 0.06, 0.055] as const;
export const HEIGHTS = [0.11, 0.07, 0.033, 0.02, 0.016, 0.012, 0.009] as const;
export const RADII = [0.036, 0.03, 0.024, 0.018, 0.013, 0.009, 0.004] as const;
export const BASE = 0.045;
const PARTS = ["a", "b", "c", "d", "e", "f"] as const;

export const AZIMUTHS = [1, 3, 5, 7, -1, -3, -5, -7].map((k) => (k * Math.PI) / 8);

export const isLeft = (i: number) => i < AZIMUTHS.length / 2;

export const armBones =(i: number) => PARTS.map((part) => `Arm${i}${part}`);

export const armSpecs: ExtraSpec[] = AZIMUTHS.flatMap((azimuth, i) => {
  let out = BASE;
  const joints = HEIGHTS.map((up, k): Point => {
    if (k) out += Math.sqrt(LENGTHS[k - 1]! ** 2 - (up - HEIGHTS[k - 1]!) ** 2);
    return [out * Math.sin(azimuth), up, out * Math.cos(azimuth)];
  });
  return armBones(i).map((name, k) => ({
    name,
    parent: k ? armBones(i)[k - 1]! : "Body",
    from: joints[k]!,
    to: joints[k + 1]!,
  }));
});
