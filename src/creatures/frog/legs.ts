import { type Aim, aimChain } from "../../lib/aim.ts";
import type { Pose } from "../../lib/pose.ts";
import type { Rig } from "../../lib/rig.ts";

export const SIDES = [["L", 1], ["R", -1]] as const;

export const HIND = ["Thigh", "Shin", "Foot", "Toes"];
export const FORE = ["Arm", "Fore", "Hand"];

export function aimLeg(p: Pose, rig: Rig, bones: readonly string[], side: "L" | "R", aims: readonly Aim[]): void {
  const sign = side === "L" ? 1 : -1;
  aimChain(p, rig, bones.map((b) => b + side), aims.map(([out, up]): Aim => [sign * out, up]));
}
