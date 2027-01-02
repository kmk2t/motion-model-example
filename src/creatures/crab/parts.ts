import { Vector3 } from "three";
import { type Aim, aimChain, aimOf } from "../../lib/aim.ts";
import { Foot, type Pose, turned } from "../../lib/pose.ts";
import type { Rig } from "../../lib/rig.ts";

const FACE_TURN_RAD = Math.PI / 2;

export function sideways(p: Pose, rig: Rig, step: (pair: number, side: "L" | "R") => Foot = () => new Foot()): void {
  const { x, z } = rig.bones.get(rig.rootName)!.head;
  const pivot = new Vector3(x, 0, z);
  const turn = turned(0, FACE_TURN_RAD);
  p.add(rig.rootName, 0, FACE_TURN_RAD);
  for (const pair of [1, 2, 3, 4]) {
    for (const [side, sign] of [["L", 1], ["R", -1]] as const) {
      const rest = rig.bones.get("Tarsus" + pair + side)!.tail;
      const moved = rest.clone().sub(pivot).applyQuaternion(turn).add(pivot);
      const { ahead, high, out } = step(pair, side);
      p.feet["Femur" + pair + side] = new Foot(moved.z - rest.z + ahead, high, 0, 0, (moved.x - rest.x) * sign + out, FACE_TURN_RAD * sign);
    }
  }
}

export function restAims(rig: Rig, claw: "Big" | "Small"): Aim[] {
  return ["Arm", "Fore", "Palm"].map((part) => {
    const { head, tail } = rig.bones.get(claw + part)!;
    return aimOf(tail.clone().sub(head));
  });
}

export function claws(p: Pose, rig: Rig, claw: "Big" | "Small", aims: readonly Aim[], open: number): void {
  aimChain(p, rig, ["Arm", "Fore", "Palm"].map((part) => claw + part), aims);
  p.add(claw + "Top", -open);
}
