import { Vector3 } from "three";
import { type Aim, aimChain, worldTurn } from "../../lib/aim.ts";
import type { Pose } from "../../lib/pose.ts";
import type { Rig } from "../../lib/rig.ts";
import { armBones, AZIMUTHS, BASE, HEIGHTS, isLeft, LENGTHS } from "./shape.ts";

const GRIP = 4;

export function aimArm(p: Pose, rig: Rig, i: number, aims: readonly Aim[]): void {
  aimChain(p, rig, armBones(i), aims);
}

function baseOf(p: Pose, rig: Rig, i: number): Vector3 {
  const body = rig.bones.get("Body")!.head;
  return rig.bones
    .get(armBones(i)[0]!)!
    .head.clone()
    .sub(body)
    .applyQuaternion(worldTurn(rig, p, "Body"))
    .add(body)
    .add(new Vector3(...p.move));
}

export function home(i: number, out: number): [left: number, forward: number] {
  return [(BASE + out) * Math.sin(AZIMUTHS[i]!), (BASE + out) * Math.cos(AZIMUTHS[i]!)];
}

export function reachArm(p: Pose, rig: Rig, i: number, grip: readonly [number, number, number], curl: number): void {
  const from = baseOf(p, rig, i);
  const [left, up, forward] = grip;
  const lifted = up - HEIGHTS[GRIP]!;
  const heights = [from.y, ...[0.45, 0.8, 0.95, 1].map((f, k) => from.y + (HEIGHTS[GRIP]! - from.y) * f + lifted * [0.7, 1.2, 1.2, 1][k]!)];
  const flat = LENGTHS.slice(0, GRIP).map((length, k) => Math.sqrt(length ** 2 - Math.min(length * 0.95, Math.abs(heights[k + 1]! - heights[k]!)) ** 2));
  const chord = (bend: number): [number, number] =>
    flat.reduce<[number, number]>((sum, length, k) => [sum[0] + length * Math.sin(bend * (k - 1.5)), sum[1] + length * Math.cos(bend * (k - 1.5))], [0, 0]);
  const far = Math.hypot(left - from.x, forward - from.z);
  let [low, high] = [0, 1.3];
  for (let n = 0; n < 30; n++) {
    const middle = (low + high) / 2;
    if (Math.hypot(...chord(middle)) > far) low = middle;
    else high = middle;
  }
  const bend = isLeft(i) ? low : -low;
  const [x, z] = chord(bend);
  const start = Math.atan2(left - from.x, forward - from.z) - Math.atan2(x, z);
  const aims = LENGTHS.map((length, k): Aim => {
    const azimuth = start + bend * (Math.min(k, GRIP) - 1.5) + (k >= GRIP ? curl * (k - GRIP + 1) : 0);
    const drop = k < GRIP ? heights[k + 1]! - heights[k]! : HEIGHTS[k + 1]! - HEIGHTS[k]!;
    return [azimuth, Math.asin(Math.max(-0.95, Math.min(0.95, drop / length)))];
  });
  aimArm(p, rig, i, aims);
}

export function breathe(p: Pose, full: number): void {
  p.add("SideL", 0, -0.3 * full);
  p.add("SideR", 0, 0.3 * full);
}
