// Parts shared by the motions of this creature.
import type { Pose } from "../../lib/pose.ts";
import { createRig } from "../../lib/rig.ts";
import creature from "./creature.ts";

export const REST = createRig(creature.rig);
export const SIDES = [["L", 1], ["R", -1]] as const;

/** Moves one ear: `back` lays it to the rear and `out` tips it sideways; the tip flops by `flop` more (rad). */
export function ear(pose: Pose, side: "L" | "R", back: number, out = 0, flop = back * 0.5): void {
  const sign = side === "L" ? 1 : -1;
  pose.add("Ear" + side, -back, 0, out * sign);
  pose.add("EarTip" + side, -flop, 0, out * 0.5 * sign);
}
