// Shared by the gibbon motions: puts a wrist where it is wanted.
import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import { solve } from "../../lib/gait.ts";
import type { Pose } from "../../lib/pose.ts";
import { carried, turnOf } from "../../lib/prop.ts";
import type { Rig } from "../../lib/rig.ts";

export const SIDES = [["L", 1], ["R", -1]] as const;

function basis(way: Vector3, side: Vector3): Matrix4 {
  const x = way.clone().normalize();
  const y = side.clone().addScaledVector(x, -side.dot(x)).normalize();
  return new Matrix4().makeBasis(x, y, x.clone().cross(y));
}

function turnTo(p: Pose, name: string, parent: Quaternion, world: Quaternion): void {
  const e = new Euler().setFromQuaternion(parent.clone().invert().multiply(world), "YXZ");
  p.turn[name] = [e.x, e.y, -e.z];
}

/**
 * Bends the arm so that the wrist is at `wrist` (rig space) with the elbow
 * towards `pole`, and points the hand along `hand` (along the forearm when it
 * is left out). Call it after the body is posed and moved.
 */
export function reachArm(p: Pose, rig: Rig, side: "L" | "R", wrist: Vector3, pole: Vector3, hand?: Vector3): void {
  const [arm, fore, paw] = ["Arm", "Fore", "Hand"].map((n) => rig.bones.get(n + side)!);
  const solved = solve(rig, p);
  const shoulder = carried(rig, solved, arm!.name, arm!.head);
  const chest = turnOf(rig, solved, arm!.parent!);
  const a = arm!.head.distanceTo(arm!.tail);
  const b = fore!.head.distanceTo(fore!.tail);
  const way = wrist.clone().sub(shoulder);
  const d = Math.max(Math.abs(a - b) + 0.05, Math.min(way.length(), 0.996 * (a + b)));
  way.normalize();
  const out = pole.clone().addScaledVector(way, -pole.dot(way)).normalize();
  const run = (a * a + d * d - b * b) / (2 * d);
  const elbow = shoulder.clone().addScaledVector(way, run).addScaledVector(out, Math.sqrt(Math.max(0, a * a - run * run)));
  const end = shoulder.clone().addScaledVector(way, d);
  // At rest the elbow points back.
  const restPlane = paw!.head.clone().sub(arm!.head).cross(new Vector3(0, 0, -1));
  const plane = way.clone().cross(out);
  const spin = (to: Vector3, from: Vector3) =>
    new Quaternion().setFromRotationMatrix(basis(to, plane).multiply(basis(from, restPlane).transpose()));
  const upper = spin(elbow.clone().sub(shoulder), arm!.tail.clone().sub(arm!.head));
  const lower = spin(end.clone().sub(elbow), fore!.tail.clone().sub(fore!.head));
  turnTo(p, arm!.name, chest, upper);
  turnTo(p, fore!.name, upper, lower);
  const rest = paw!.tail.clone().sub(paw!.head).normalize();
  const along = (hand ?? end.clone().sub(elbow)).clone().normalize();
  const bent = new Quaternion().setFromUnitVectors(rest.applyQuaternion(lower), along);
  turnTo(p, paw!.name, lower, bent.multiply(lower));
}
