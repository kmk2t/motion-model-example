import type { Pose } from "../../lib/pose.ts";
import { type Gait, tailOf, travelOf as lengthOf } from "../../lib/quadruped.ts";
import { createRig } from "../../lib/rig.ts";
import creature from "./creature.ts";

export { bump, type Gait, stand, steps, swing } from "../../lib/quadruped.ts";

const REST = createRig(creature.rig);

export function travelOf(gait: Gait): number {
  return lengthOf(gait, REST.leg);
}

export const tail = tailOf(REST, ["Tail1", "Tail2", "Tail3", "Tail4"]);

/**
 * Moves the drop ears: `back` swings them to the rear and `out` lifts them
 * away from the head (rad). The tips get `tipBack` and `tipOut` on top.
 */
export function ears(pose: Pose, back: number, out: number, tipBack = back, tipOut = out): void {
  for (const [side, sign] of [["L", 1], ["R", -1]] as const) {
    pose.add("Ear" + side, back, 0, -out * sign);
    pose.add("EarTip" + side, tipBack, 0, -tipOut * sign);
  }
}
