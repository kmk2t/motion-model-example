import { Foot, Pose } from "../../lib/pose.ts";
import type { Rig } from "../../lib/rig.ts";

/** Leg length the lengths in these motions were written for, in half metres. */
const REFERENCE_LEG = 2.81;

/** Multiply a length by this to fit it to the legs of `rig`. */
export const legScale = (rig: Rig) => rig.leg / REFERENCE_LEG;

export const NECK = ["Neck1", "Neck2", "Neck3", "Neck4", "Neck5", "Neck6"];
export const TAILS = ["Tail1", "Tail2", "Tail3", "Tail4", "Tail5", "Tail6", "Tail7", "Tail8"];

export const bump = (x: number, mid: number, wide: number) => Math.exp(-(((x - mid) / wide) ** 2));

export function move(p: Pose, rig: Rig, forward: number, left: number, up: number): void {
  const m = legScale(rig);
  p.move = [left * m, up * m, forward * m];
}

export function foot(rig: Rig, ahead: number, high = 0, heel = 0, toes = 0, out = 0, yaw = 0): Foot {
  const m = legScale(rig);
  return new Foot(ahead * m, high * m, heel, toes, out * m, yaw);
}
