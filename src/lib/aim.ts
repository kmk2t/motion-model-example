// Posing a chain of bones by where each one points, for arms and for legs that
// are let loose. Directions are [azimuth, elevation] in the rig's space: azimuth
// 0 is forward and positive to the left, elevation is positive up.
import { Euler, Quaternion, Vector3 } from "three";
import { type Pose, turned } from "./pose.ts";
import type { Rig } from "./rig.ts";

export type Aim = readonly [azimuth: number, elevation: number];

/** The direction of a vector as [azimuth, elevation]. */
export function aimOf(v: Vector3): Aim {
  return [Math.atan2(v.x, v.z), Math.atan2(v.y, Math.hypot(v.x, v.z))];
}

/** How far the pose has turned a bone from its rest, in the rig's space. */
export function worldTurn(rig: Rig, pose: Pose, name: string): Quaternion {
  const q = new Quaternion();
  for (let at: string | null = name; at; at = rig.bones.get(at)!.parent) q.premultiply(turned(...(pose.turn[at] ?? [0, 0, 0])));
  return q;
}

/** Turns the bones of a chain, from its root outwards, to point where `aims` say. */
export function aimChain(pose: Pose, rig: Rig, names: readonly string[], aims: readonly Aim[]): void {
  let parent = worldTurn(rig, pose, rig.bones.get(names[0]!)!.parent!);
  names.forEach((name, i) => {
    const bone = rig.bones.get(name)!;
    const [azimuth, elevation] = aimOf(bone.tail.clone().sub(bone.head));
    const [to, up] = aims[i]!;
    const world = turned(-up, to).multiply(turned(-elevation, azimuth).invert());
    const e = new Euler().setFromQuaternion(parent.invert().multiply(world), "YXZ");
    pose.turn[name] = [e.x, e.y, -e.z];
    parent = world;
  });
}
