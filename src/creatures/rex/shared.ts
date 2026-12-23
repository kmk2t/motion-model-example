import { stride } from "../../lib/gait.ts";
import { Foot, Pose } from "../../lib/pose.ts";
import type { Rig } from "../../lib/rig.ts";

/** Leg length the lengths in these motions were written for (m). */
const REFERENCE_LEG = 3.138;

/** Multiply a length by this to fit it to the legs of `rig`. */
export const legScale = (rig: Rig) => rig.leg / REFERENCE_LEG;

export const NECK = ["Neck1", "Neck2", "Neck3", "Neck4", "Neck5"];
export const NECK_REACH = [0.04, 0.05, 0.04, 0.0, -0.03];
export const TAILS = ["Tail1", "Tail2", "Tail3", "Tail4", "Tail5", "Tail6", "Tail7", "Tail8", "Tail9"];
export const TAIL_ARCH = [-0.05, -0.05, -0.04, -0.02, 0.0, 0.03, 0.05, 0.06, 0.06];

export const bump = (x: number, mid: number, wide: number) => Math.exp(-(((x - mid) / wide) ** 2));

export function move(p: Pose, rig: Rig, forward: number, left: number, up: number): void {
  const m = legScale(rig);
  p.move = [left * m, up * m, forward * m];
}

export function foot(rig: Rig, ahead: number, high = 0, heel = 0, toes = 0, out = 0, yaw = 0): Foot {
  const m = legScale(rig);
  return new Foot(ahead * m, high * m, heel, toes, out * m, yaw);
}

export function runningStep(rig: Rig, t: number, reach: number, planted: number, lift: number): Foot {
  const m = legScale(rig);
  const step = stride(t, reach * m, planted, lift * m, 1.0, 1.0, 0.6);
  const u = ((((t % 1) + 1) % 1) - planted) / (1 - planted);
  if (u > 0) {
    const speed = (-2 * reach * (1 - planted)) / planted;
    const air = Math.sin(Math.PI * u) ** 2;
    const ahead =
      reach * (6 * u ** 2 - 4 * u ** 3 - 1) +
      speed * (2 * u ** 3 - 3 * u ** 2 + u) +
      air * (1.25 * bump(u, 0.78, 0.17) - 1.5 * bump(u, 0.22, 0.15));
    step.ahead = ahead * m;
    step.high += air * 0.2 * m * bump(u, 0.72, 0.2);
  }
  return step;
}

const standingFeet = (rig: Rig) => ({
  ThighL: foot(rig, 0.42, 0, -0.05, 0, 0, 0.12),
  ThighR: foot(rig, -0.42, 0, 0.1, 0, 0, 0.16),
});

export function stand(rig: Rig): Pose {
  const p = new Pose();
  move(p, rig, 0, 0, -0.18);
  p.add("Hips", -0.02);
  p.feet = standingFeet(rig);
  NECK.forEach((name, i) => p.add(name, NECK_REACH[i]!));
  TAILS.forEach((name, i) => p.add(name, TAIL_ARCH[i]!));
  p.gaze = [-0.14, 0, 0, 0.9];
  return p;
}

export interface Posture {
  /** How far the hips sink, as a share of their height. */
  drop?: number;
  /** Tips the body forward from the hips. */
  pitch?: number;
  /** Bend of the four upper neck bones and the head, positive downwards. */
  neck?: readonly number[];
  /** 0 is shut, 1 is wide open. */
  mouth?: number;
  /** Swings the neck sideways. */
  twist?: number;
  /** Counters the lift of the tail when the body tips forward. */
  tail?: number;
}

const POSED_NECK = ["Neck2", "Neck3", "Neck4", "Neck5", "Head"];

export function lay(p: Pose, rig: Rig, { drop = 0, pitch = 0, neck = [], mouth = 0, twist = 0, tail = 0 }: Posture): Pose {
  p.move = [p.move[0], p.move[1] - drop * rig.bones.get("Hips")!.head.y, p.move[2]];
  p.add("Hips", pitch);
  POSED_NECK.forEach((name, i) => p.add(name, neck[i] ?? 0, twist * 0.3));
  p.add("Jaw", 0.58 * mouth);
  for (const name of TAILS.slice(0, 3)) p.add(name, -tail / 3);
  if (p.gaze) {
    // The head keeps its aim in the world, so the aim has to bend with the neck.
    const [aim, yaw, roll, hold] = p.gaze;
    const bend = neck.reduce((sum, v) => sum + v, pitch);
    p.gaze = [aim + bend, yaw + twist, roll, hold];
  }
  return p;
}

export const bow = (down: number, head: number) => [down * 0.3, down * 0.26, down * 0.2, down * 0.14, head];
