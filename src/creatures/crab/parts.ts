// Shared by the crab motions. The crab walks sideways: every motion turns its
// body a quarter turn, so that it goes the same way (+Z) as everything else.
import { Vector3 } from "three";
import { type Aim, aimChain, aimOf } from "../../lib/aim.ts";
import { Foot, type Pose, turned } from "../../lib/pose.ts";
import type { Rig } from "../../lib/rig.ts";

/** How far the face is turned from the way it walks (rad). */
const SIDEWAYS = Math.PI / 2;

/**
 * Turns the whole crab sideways and stands it on its feet. `step` moves a foot
 * from its place: `ahead` is along the way it walks. Call it after the claws
 * are posed, as they are aimed in the crab's own space.
 */
export function sideways(p: Pose, rig: Rig, step: (pair: number, side: "L" | "R") => Foot = () => new Foot()): void {
  const { x, z } = rig.bones.get(rig.rootName)!.head;
  const pivot = new Vector3(x, 0, z);
  const turn = turned(0, SIDEWAYS);
  p.add(rig.rootName, 0, SIDEWAYS);
  for (const pair of [1, 2, 3, 4]) {
    for (const [side, sign] of [["L", 1], ["R", -1]] as const) {
      const rest = rig.bones.get("Tarsus" + pair + side)!.tail;
      const moved = rest.clone().sub(pivot).applyQuaternion(turn).add(pivot);
      const { ahead, high, out } = step(pair, side);
      p.feet["Femur" + pair + side] = new Foot(moved.z - rest.z + ahead, high, 0, 0, (moved.x - rest.x) * sign + out, SIDEWAYS * sign);
    }
  }
}

/** Azimuth and elevation of each part of a claw as it rests. */
export function restAims(rig: Rig, claw: "Big" | "Small"): Aim[] {
  return ["Arm", "Fore", "Palm"].map((part) => {
    const { head, tail } = rig.bones.get(claw + part)!;
    return aimOf(tail.clone().sub(head));
  });
}

/** Points the parts of a claw and opens its finger by `open` (rad). */
export function claws(p: Pose, rig: Rig, claw: "Big" | "Small", aims: readonly Aim[], open: number): void {
  aimChain(p, rig, ["Arm", "Fore", "Palm"].map((part) => claw + part), aims);
  p.add(claw + "Top", -open);
}
