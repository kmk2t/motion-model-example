// Shared by the elephant motions: the trunk and the ears.
import { type Aim, aimChain } from "../../lib/aim.ts";
import type { Pose } from "../../lib/pose.ts";
import type { Rig } from "../../lib/rig.ts";
import { TRUNK_BONES } from "./creature.ts";

/** How far each part of the trunk points up (rad): below -π/2 it curls back, above π/2 it goes over the head. */
export type Trunk = readonly [number, number, number, number, number, number];

export const HANGING: Trunk = [-1.1, -1.34, -1.51, -1.57, -1.47, -1.07];

/** Points the trunk, whatever the head does. `side` swings each part to the left (rad). */
export function trunk(p: Pose, rig: Rig, up: readonly number[], side: (i: number) => number = () => 0): void {
  aimChain(p, rig, TRUNK_BONES, up.map((elevation, i): Aim => [side(i), elevation]));
}

/** Spreads both ears from the head, 0 lying back and 1 held straight out. */
export function ears(p: Pose, spread: number): void {
  for (const [side, sign] of [["L", 1], ["R", -1]] as const) p.add("Ear" + side, 0, -0.9 * spread * sign, 0);
}
