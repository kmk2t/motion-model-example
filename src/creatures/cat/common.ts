import type { Pose } from "../../lib/pose.ts";
import { type Gait, tailOf, travelOf as lengthOf } from "../../lib/quadruped.ts";
import { createRig } from "../../lib/rig.ts";
import creature from "./creature.ts";

export { bump, type Gait, stand, steps, swing } from "../../lib/quadruped.ts";

export const REST = createRig(creature.rig);

export function travelOf(gait: Gait): number {
  return lengthOf(gait, REST.leg);
}

export const tail = tailOf(REST, ["Tail1", "Tail2", "Tail3", "Tail4", "Tail5", "Tail6"]);

/** Pricked ears: `back` lays them to the rear and `out` tips them sideways (rad). */
export function ears(pose: Pose, back: number, out = 0): void {
  for (const [side, sign] of [["L", 1], ["R", -1]] as const) pose.add("Ear" + side, -back, 0, out * sign);
}

/** Raises the shoulder blades (rad). */
export function blades(pose: Pose, left: number, right: number): void {
  pose.add("BladeL", 0, 0, -left);
  pose.add("BladeR", 0, 0, right);
}
