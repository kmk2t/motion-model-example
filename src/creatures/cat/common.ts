import type { Pose } from "../../lib/pose.ts";
import { type Gait, tailOf, travelOf as lengthOf } from "../../lib/quadruped.ts";
import { createRig } from "../../lib/rig.ts";
import creature, { BRUSH, MANE, RAISED } from "./creature.ts";

export { bump, type Gait, stand, steps, swing } from "../../lib/quadruped.ts";

export const REST = createRig(creature.rig);

export function travelOf(gait: Gait): number {
  return lengthOf(gait, REST.leg);
}

const curl = tailOf(REST, ["Tail1", "Tail2", "Tail3", "Tail4", "Tail5", "Tail6"]);

export function tail(...args: Parameters<typeof curl>): void {
  curl(...args);
  // The tufts reach over the joints: they lie halfway between the two bones, or a bend would bare them.
  const [pose] = args;
  for (const bone of BRUSH) {
    const [pitch, yaw, roll] = pose.turn[bone]!;
    for (const prefix of ["Fur", "Side"]) pose.add(prefix + bone, -pitch / 2, -yaw / 2, -roll / 2);
  }
}

/** Pricked ears: `back` lays them to the rear and `out` tips them sideways (rad). */
export function ears(pose: Pose, back: number, out = 0): void {
  for (const [side, sign] of [["L", 1], ["R", -1]] as const) pose.add("Ear" + side, -back, 0, out * sign);
}

/** How far the tufts of the tail stand off it (rad). */
const LEAN = 0.78;

/** Raises the fur along the back and around the tail, from 0 (flat) to 1. */
export function bristle(pose: Pose, back: number, brush = back): void {
  for (const bone of MANE) pose.add("Fur" + bone, RAISED * back);
  for (const bone of BRUSH) {
    pose.add("Fur" + bone, LEAN * brush);
    // Across: with yaw where the tail lies flat, with roll where it stands.
    const { head, tail: tip } = REST.bones.get(bone)!;
    const rise = Math.atan2(tip.y - head.y, head.z - tip.z);
    pose.add("Side" + bone, 0, LEAN * brush * Math.cos(rise), -LEAN * brush * Math.sin(rise));
  }
}

/** Raises the shoulder blades (rad). */
export function blades(pose: Pose, left: number, right: number): void {
  pose.add("BladeL", 0, 0, -left);
  pose.add("BladeR", 0, 0, right);
}
