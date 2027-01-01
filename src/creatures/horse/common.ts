// Parts shared by the motions of this creature.
import { stride, strideLength } from "../../lib/gait.ts";
import type { Pose } from "../../lib/pose.ts";
import { tailOf } from "../../lib/quadruped.ts";
import { createRig } from "../../lib/rig.ts";
import creature from "./creature.ts";

const REST = createRig(creature.rig);
const LIMBS = ["ThighL", "ThighR", "ArmL", "ArmR"] as const;

/** How one pair of legs steps. Lengths are ratios of the leg length. */
export interface Step {
  lift: number;
  /** Heel lift when kicking off (rad). */
  push: number;
  /** Fold of the cannon while swinging (rad). */
  tuck: number;
  /** How far the hoof hangs while swinging (rad). */
  curl: number;
}

export interface Gait {
  /** Time in the cycle at which each foot lands. */
  lands: Record<(typeof LIMBS)[number], number>;
  planted: number;
  /** Half of the fore-aft travel of a foot, as a ratio of the leg length. */
  reach: number;
  hind: Step;
  fore: Step;
}

export function travelOf({ reach, planted }: Gait): number {
  return strideLength(reach * REST.leg, planted);
}

/** A horse snaps its fore knee up and lets the hoof curl under it, so each pair steps in its own way. */
export function steps(pose: Pose, t: number, gait: Gait): void {
  for (const name of LIMBS) {
    const { lift, push, tuck, curl } = name.startsWith("Thigh") ? gait.hind : gait.fore;
    const at = t - gait.lands[name];
    pose.feet[name] = stride(at, gait.reach * REST.leg, gait.planted, lift * REST.leg, push, tuck, curl, 0.5);
  }
}

export const tail = tailOf(REST, ["Tail1", "Tail2", "Tail3", "Tail4"]);

/** Pricked ears: `back` lays them to the rear (rad). */
export function ears(pose: Pose, left: number, right = left): void {
  pose.add("EarL", -left);
  pose.add("EarR", -right);
}
