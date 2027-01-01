import { stride, strideLength } from "../../lib/gait.ts";
import { Foot, type Pose, wave } from "../../lib/pose.ts";
import { createRig, type Rig } from "../../lib/rig.ts";
import creature, { SHUT } from "./creature.ts";

export const SIDES = ["L", "R"] as const;
const LIMBS = ["ThighL", "ThighR", "ArmL", "ArmR"] as const;
const TAILS = ["Tail1", "Tail2", "Tail3"];
const LEG = createRig(creature.rig).leg;

export interface Gait {
  /** The time each foot lands, as a fraction of the cycle. */
  lands: Record<(typeof LIMBS)[number], number>;
  planted: number;
  /** Half of the fore-aft travel of a foot, per leg length. */
  reach: number;
  /** Height of a swinging foot, per leg length. */
  lift: number;
  /** Heel lift when kicking off (rad). */
  push: number;
  /** Fold of the foot while swinging (rad). */
  tuck: number;
}

export function travelOf(gait: Gait): number {
  return strideLength(gait.reach * LEG, gait.planted);
}

export function steps(p: Pose, rig: Rig, t: number, gait: Gait): void {
  const { reach, planted, lift, push, tuck } = gait;
  for (const limb of LIMBS) {
    p.feet[limb] = stride(t - gait.lands[limb], reach * rig.leg, planted, lift * rig.leg, push, tuck, 0);
  }
}

export function tail(p: Pose, pitch: number, yaw: (i: number) => number = () => 0): void {
  TAILS.forEach((name, i) => p.add(name, pitch, yaw(i)));
}

/** Rounds the back, or hollows it when negative, and keeps the head level. */
export function arch(p: Pose, amount: number): void {
  p.add("Hips", -amount);
  p.add("Spine1", 0.6 * amount);
  p.add("Spine2", 0.8 * amount);
  p.add("Chest", 0.3 * amount);
  p.add("Neck1", -0.7 * amount);
}

/** Shuts the eyes: 0 is open, 1 closed. */
export function shut(p: Pose, amount: number): void {
  const [pitch, yaw] = SHUT;
  for (const [side, sign] of [["L", 1], ["R", -1]] as const) p.add("Lid" + side, pitch * amount, yaw * amount * sign);
}

/** Small, quick breaths that lift the ribs and leave the head still. */
export function breathe(p: Pose, t: number, times: number, amount = 1): void {
  const breath = amount * wave(t, 0, times);
  p.add("Spine1", -0.02 * breath);
  p.add("Spine2", 0.012 * breath);
  p.add("Neck1", 0.008 * breath);
}

/** The tip of the nose twitches `times` per cycle. */
export function twitch(p: Pose, t: number, times: number, amount: number): void {
  p.add("Snout", 0.12 * amount * wave(t, 0, times));
  p.add("Nose", 0.2 * amount * wave(t, 0.25 / times, times));
}

/** Lets go of a foot by `amount`; a loose foot counts as lifted. */
export function letGo(p: Pose, limb: string, amount: number): void {
  if (amount <= 0) return;
  p.loose[limb] = amount;
  const foot = (p.feet[limb] ??= new Foot());
  foot.high = Math.max(foot.high, 1e-6);
}
