import { type Aim, aimChain } from "../../lib/aim.ts";
import type { Pose } from "../../lib/pose.ts";
import type { Rig } from "../../lib/rig.ts";
import { TRUNK_BONES } from "./creature.ts";

export type Trunk = readonly [number, number, number, number, number, number];

export const HANGING: Trunk = [-1.1, -1.34, -1.51, -1.57, -1.47, -1.07];

export function trunk(p: Pose, rig: Rig, up: readonly number[], side: (i: number) => number = () => 0): void {
  aimChain(p, rig, TRUNK_BONES, up.map((elevation, i): Aim => [side(i), elevation]));
}

export function ears(p: Pose, spread: number, trailing = spread): void {
  for (const [side, sign] of [["L", 1], ["R", -1]] as const) {
    p.add("Ear" + side, 0, -0.75 * spread * sign, 0);
    p.add("EarTip" + side, 0, (0.25 - 0.6 * trailing) * sign, 0);
  }
}
