import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import { solve } from "../../lib/gait.ts";
import { Pose } from "../../lib/pose.ts";
import { carried, liftedFeet, turnOf } from "../../lib/prop.ts";
import type { Rig } from "../../lib/rig.ts";

export const SIDES = [["L", 1], ["R", -1]] as const;

export type Side = (typeof SIDES)[number][0];

/** Where an arm goes, in the space of the rig. */
export interface Reach {
  wrist: Vector3;
  /** The way the elbow points. */
  elbow: Vector3;
  /** The way the fingers point; without it they carry on from the forearm. */
  fingers?: Vector3;
  /** How much of the way from the forearm to `fingers` the hand is turned, 1 unless given. */
  turned?: number;
}

/** Where a point of the rest pose has got to with a bone. */
export type At = (bone: string, point: Vector3) => Vector3;

export interface Parts {
  /** Turns and moves everything but the arms. */
  body: (p: Pose) => void;
  /** Says where the arms go once the body is in place. */
  arms: (at: At) => Record<Side, Reach>;
  /** The legs hang from the hips instead of standing on their feet. */
  hanging?: boolean;
}

export function posed(rig: Rig, { body, arms, hanging = false }: Parts): Pose {
  const p = new Pose();
  body(p);
  const goals = arms(placed(rig, p));
  for (const [side] of SIDES) reachArm(p, rig, side, goals[side]);
  if (hanging) liftedFeet(rig, p, ["ThighL", "ThighR"], 1);
  return p;
}

/** Tells where points of a pose are. It does not follow later changes of the pose. */
export function placed(rig: Rig, p: Pose): At {
  const solved = solve(rig, p);
  return (bone, point) => carried(rig, solved, bone, point);
}

export const shoulderOf = (rig: Rig, side: Side) => rig.bones.get("Arm" + side)!.head;

function basis(way: Vector3, side: Vector3): Matrix4 {
  const x = way.clone().normalize();
  const y = side.clone().addScaledVector(x, -side.dot(x)).normalize();
  return new Matrix4().makeBasis(x, y, x.clone().cross(y));
}

function turnTo(p: Pose, name: string, parent: Quaternion, world: Quaternion): void {
  const e = new Euler().setFromQuaternion(parent.clone().invert().multiply(world), "YXZ");
  p.turn[name] = [e.x, e.y, -e.z];
}

function reachArm(p: Pose, rig: Rig, side: Side, { wrist, elbow: pole, fingers, turned = 1 }: Reach): void {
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
  const restPlane = paw!.head.clone().sub(arm!.head).cross(new Vector3(0, 0, -1));
  const plane = way.clone().cross(out);
  const spin = (to: Vector3, from: Vector3) =>
    new Quaternion().setFromRotationMatrix(basis(to, plane).multiply(basis(from, restPlane).transpose()));
  const upper = spin(elbow.clone().sub(shoulder), arm!.tail.clone().sub(arm!.head));
  const lower = spin(end.clone().sub(elbow), fore!.tail.clone().sub(fore!.head));
  turnTo(p, arm!.name, chest, upper);
  turnTo(p, fore!.name, upper, lower);
  const rest = paw!.tail.clone().sub(paw!.head).normalize();
  const straight = end.clone().sub(elbow).normalize();
  const whole = new Quaternion().setFromUnitVectors(straight, (fingers ?? straight).clone().normalize());
  const bent = new Quaternion().slerp(whole, turned).multiply(new Quaternion().setFromUnitVectors(rest.applyQuaternion(lower), straight));
  turnTo(p, paw!.name, lower, bent.multiply(lower));
}
