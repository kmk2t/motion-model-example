import { Vector3 } from "three";
import { type Aim, aimChain, aimOf } from "../../lib/aim.ts";
import { Foot, Pose, turned } from "../../lib/pose.ts";
import type { Rig } from "../../lib/rig.ts";
import { FRONT_RAD } from "./creature.ts";

export const PAIRS = [1, 2, 3, 4] as const;
export const SIDES = [["L", 1], ["R", -1]] as const;
export type Side = (typeof SIDES)[number][0];

export interface Claw {
  /** Where the arm, the forearm and the palm point, as seen from the body: azimuth 0 is where the face looks. */
  aims: readonly Aim[];
  /** How far the movable finger is opened (rad). */
  open: number;
}

export interface Parts {
  big: Claw;
  small: Claw;
  /** Lowers the face. */
  pitch?: number;
  /** Leans to the left of the crab. */
  roll?: number;
  /** Height of the body over standing (m). */
  up?: number;
  /** [pitch, roll] of an eye stalk; `sign` is 1 on the left. */
  eyes?: (sign: number) => readonly [number, number];
  /** A foot relative to standing; `ahead` is the way the crab walks, to its right. */
  step?: (pair: number, side: Side) => Foot;
}

export function posed(rig: Rig, { big, small, pitch = 0, roll = 0, up = 0, eyes, step }: Parts): Pose {
  const p = new Pose();
  for (const [name, claw] of [["Big", big], ["Small", small]] as const) {
    aimChain(p, rig, ["Arm", "Fore", "Palm"].map((part) => name + part), claw.aims);
    p.add(name + "Top", -claw.open);
  }
  for (const [side, sign] of SIDES) {
    const [forward, out] = eyes?.(sign) ?? [0, 0];
    p.add("Eye" + side, forward, 0, out);
  }
  p.add(rig.rootName, pitch, FRONT_RAD, roll);
  p.move = [0, up, 0];
  for (const pair of PAIRS) {
    for (const [side, sign] of SIDES) {
      const rest = rig.bones.get("Tarsus" + pair + side)!.tail;
      const stands = facing(rig, rest);
      const { ahead, high, out } = step?.(pair, side) ?? new Foot();
      p.feet["Femur" + pair + side] = new Foot(stands.z - rest.z + ahead, high, 0, 0, (stands.x - rest.x) * sign + out, FRONT_RAD * sign);
    }
  }
  return p;
}

/** Where a point of the rest pose, [left, up, ahead] of the crab, is once it faces sideways. */
export function facing(rig: Rig, point: Vector3): Vector3 {
  const { x, z } = rig.bones.get(rig.rootName)!.head;
  const pivot = new Vector3(x, 0, z);
  return point.clone().sub(pivot).applyQuaternion(turned(0, FRONT_RAD)).add(pivot);
}

export function restAims(rig: Rig, claw: "Big" | "Small"): Aim[] {
  return ["Arm", "Fore", "Palm"].map((part) => {
    const { head, tail } = rig.bones.get(claw + part)!;
    return aimOf(tail.clone().sub(head));
  });
}

export const raised = (aims: readonly Aim[], by: number): Aim[] => aims.map(([azimuth, elevation]) => [azimuth, elevation + by]);

/** The aims `w` of the way from one pose of a claw to another. */
export const between = (from: readonly Aim[], to: readonly Aim[], w: number): Aim[] =>
  from.map(([azimuth, elevation], i) => [azimuth + (to[i]![0] - azimuth) * w, elevation + (to[i]![1] - elevation) * w]);
