// Gaits and tails for a four-legged creature whose stepping limbs start with
// "Thigh" and "Arm".
import { stride, strideLength } from "./gait.ts";
import { Foot, type Pose, smooth } from "./pose.ts";
import type { Rig } from "./rig.ts";

const HIND = ["ThighL", "ThighR"];
const LIMBS = [...HIND, "ArmL", "ArmR"] as const;

export interface Gait {
  /** Time in the cycle at which each foot lands. */
  lands: Record<(typeof LIMBS)[number], number>;
  planted: number;
  /** Half of the fore-aft travel of a foot, as a ratio of the leg length. */
  reach: number;
  /** Height of a swinging foot, as a ratio of the leg length. */
  lift: number;
  /** Heel lift when kicking off (rad). */
  push: number;
  /** Fold of the leg while swinging (rad). */
  tuck: number;
  /** How far ahead of the standing pose the hind and fore feet work, as ratios of the leg length. */
  ahead?: readonly [hind: number, fore: number];
}

/** 1 at `peak`, -1 half a turn away; `times` turns per cycle. */
export function swing(t: number, peak: number, times = 1): number {
  return Math.cos(2 * Math.PI * times * (t - peak));
}

/** Rises from 0 to 1 at `peak` and falls back, within `width` on each side. */
export function bump(t: number, peak: number, width: number): number {
  return smooth(1 - Math.abs(t - peak) / width);
}

export function travelOf(gait: Gait, leg: number): number {
  return strideLength(gait.reach * leg, gait.planted);
}

export function steps(pose: Pose, rig: Rig, t: number, gait: Gait): void {
  for (const name of LIMBS) {
    const foot = stride(t - gait.lands[name], gait.reach * rig.leg, gait.planted, gait.lift * rig.leg, gait.push, gait.tuck, 0.5);
    foot.ahead += (gait.ahead?.[HIND.includes(name) ? 0 : 1] ?? 0) * rig.leg;
    pose.feet[name] = foot;
  }
}

export function stand(pose: Pose): void {
  for (const name of LIMBS) pose.feet[name] = new Foot();
}

/**
 * Makes the tail turner of a rig: `lift(i)` raises a bone (rad) and `side(i)`
 * swings it to the left (rad), whichever way the bone points.
 */
export function tailOf(rig: Rig, names: readonly string[]) {
  // How far each tail bone points up at rest (rad): 0 is straight back.
  const rise = names.map((name) => {
    const bone = rig.bones.get(name)!;
    return Math.atan2(bone.tail.y - bone.head.y, bone.head.z - bone.tail.z);
  });
  return (pose: Pose, lift: (i: number) => number, side: (i: number) => number): void => {
    names.forEach((name, i) => {
      const up = lift(i);
      // A bone lying flat swings with yaw, an upright one with roll.
      const flat = Math.cos(rise[i]! + up);
      const upright = Math.sin(rise[i]!);
      const swing = side(i) / Math.max(0.6, flat * flat + upright * upright);
      pose.add(name, up, -swing * flat, swing * upright);
    });
  };
}
