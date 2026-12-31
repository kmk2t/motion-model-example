import { type Aim, aimChain } from "../../lib/aim.ts";
import type { Pose } from "../../lib/pose.ts";
import type { Rig } from "../../lib/rig.ts";

export const SIDES = [["L", 1], ["R", -1]] as const;
export const PAIRS = [1, 2, 3, 4] as const;

export function aimLeg(p: Pose, rig: Rig, pair: number, side: "L" | "R", aims: readonly Aim[]): void {
  const sign = side === "L" ? 1 : -1;
  const bones = ["Femur", "Tibia", "Tarsus"].map((b) => b + pair + side);
  aimChain(p, rig, bones, aims.map(([out, up]): Aim => [sign * out, up]));
}
