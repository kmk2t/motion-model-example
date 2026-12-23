import { Foot, type Pose } from "../../lib/pose.ts";

/** How far above its standing height the body flies (m). */
export const HEIGHT = 0.8;

const LEGS = ["ThighL", "ThighR"];

/** Legs drawn up under the tail, `w` from 0 (hanging as standing) to 1. */
export function tuck(pose: Pose, w = 1): void {
  for (const side of ["L", "R"]) {
    pose.add("Thigh" + side, 0.35 * w);
    pose.add("Shin" + side, 0.55 * w);
    pose.add("Foot" + side, 0.75 * w);
    pose.add("Toes" + side, 1.1 * w);
  }
}

/** The whole bird off the ground, its feet let go of. */
export function aloft(pose: Pose, height: number): void {
  for (const name of LEGS) {
    pose.feet[name] = new Foot(0, height);
    pose.loose[name] = 1;
  }
  pose.move[1] += height;
  tuck(pose);
}

/** The neck stretched ahead, the head level. */
export function reach(pose: Pose, w = 1): void {
  pose.add("Neck1", 0.5 * w);
  pose.add("Neck2", 0.28 * w);
}
