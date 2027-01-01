// Posing limbs that are off the ground: where a point of the body is, which way
// a bone points, and an arm that brings its paw to a place.
import { Euler, Vector3 } from "three";
import { worldTurn } from "../../lib/aim.ts";
import type { Pose } from "../../lib/pose.ts";
import type { Rig } from "../../lib/rig.ts";

/** Where a point has got to that moves with `bone` and is at `rest` in the rest pose. */
export function placeOf(rig: Rig, pose: Pose, bone: string, rest: Vector3): Vector3 {
  const { parent, head } = rig.bones.get(bone)!;
  const at = parent ? placeOf(rig, pose, parent, head) : head.clone().add(new Vector3(...pose.move));
  return rest.clone().sub(head).applyQuaternion(worldTurn(rig, pose, bone)).add(at);
}

/** Turns a bone the shortest way to point along `to`. The bones above it have to be turned before. */
export function point(rig: Rig, pose: Pose, name: string, to: Vector3): void {
  const { parent, head, tail } = rig.bones.get(name)!;
  const above = worldTurn(rig, pose, parent!);
  const from = tail.clone().sub(head).normalize();
  const turn = above.clone().invert();
  const local = to.clone().normalize().applyQuaternion(turn);
  const e = new Euler().setFromQuaternion(turn.setFromUnitVectors(from, local), "YXZ");
  pose.turn[name] = [e.x, e.y, -e.z];
}

/** Brings the wrist of an arm to `wrist`, as near as it gets, with the elbow towards `elbow`. */
export function reachFor(rig: Rig, pose: Pose, [upper, fore]: readonly [string, string], wrist: Vector3, elbow: Vector3): void {
  const { head, tail } = rig.bones.get(upper)!;
  const { head: bend, tail: end } = rig.bones.get(fore)!;
  const [a, b] = [head.distanceTo(tail), bend.distanceTo(end)];
  const shoulder = placeOf(rig, pose, upper, head);
  const way = wrist.clone().sub(shoulder);
  const d = Math.min(Math.max(way.length(), Math.abs(a - b) * 1.05 + 0.15 * a), (a + b) * 0.99);
  way.normalize();
  const side = elbow.clone().addScaledVector(way, -elbow.dot(way)).normalize();
  const along = (a * a + d * d - b * b) / (2 * d);
  const joint = way.clone().multiplyScalar(along).addScaledVector(side, Math.sqrt(Math.max(0, a * a - along * along)));
  point(rig, pose, upper, joint);
  point(rig, pose, fore, way.multiplyScalar(d).sub(joint));
}
