// Shared by the human motions.
import { Vector3 } from "three";
import { Foot, turned, type Pose } from "../../lib/pose.ts";
import type { Rig } from "../../lib/rig.ts";

export const SIDES = [
  ["L", 1],
  ["R", -1],
] as const;

/** The standing leg is almost straight, so every motion keeps the hips a little low. */
export const SINK_PER_LEG = 0.008;

export type Keys = readonly (readonly [time: number, value: number])[];

/**
 * A smooth curve through `keys` that never overshoots them, so a run of equal
 * keys stays exactly flat. With `loop` the keys (times from 0 to below 1) repeat
 * every cycle; without it the curve rests at both ends.
 */
export function path(t: number, keys: Keys, loop = false): number {
  const n = keys.length;
  const key = (i: number): readonly [number, number] => {
    if (!loop) return keys[Math.max(0, Math.min(n - 1, i))]!;
    const turn = Math.floor(i / n);
    const [time, value] = keys[i - turn * n]!;
    return [time + turn, value];
  };
  if (loop) t -= Math.floor(t);
  else t = Math.max(keys[0]![0], Math.min(keys[n - 1]![0], t));
  let i = loop ? -1 : 0;
  while (i + 1 < n - (loop ? 0 : 1) && key(i + 1)[0] <= t) i++;
  const slope = (j: number) => {
    const [a, b] = [key(j), key(j + 1)];
    return b[0] > a[0] ? (b[1] - a[1]) / (b[0] - a[0]) : 0;
  };
  const tangent = (j: number) => {
    const [before, after] = [slope(j - 1), slope(j)];
    return before * after > 0 ? (2 * before * after) / (before + after) : 0;
  };
  const [a, b] = [key(i), key(i + 1)];
  const span = b[0] - a[0];
  if (!span) return a[1];
  return hermite((t - a[0]) / span, a[1], tangent(i) * span, b[1], tangent(i + 1) * span);
}

/** A cubic from `a` to `b` with the given slopes, `u` from 0 to 1. */
export function hermite(u: number, a: number, slopeA: number, b: number, slopeB: number): number {
  const v = u * u;
  const w = v * u;
  return (2 * w - 3 * v + 1) * a + (w - 2 * v + u) * slopeA + (-2 * w + 3 * v) * b + (w - v) * slopeB;
}

export interface Gait {
  /** Fraction of the cycle from the landing until the foot leaves the ground. */
  planted: number;
  /** Distance moved in one cycle, per leg length. */
  travel: number;
  /** How far ahead of its standing place the ball of the foot is when the sole is flat at time 0, per leg. */
  ahead: number;
  /** Extra height in the middle of the swing, per leg, and when it peaks (0 to 1 of the swing). */
  lift: number;
  peak: number;
  /** Pitch of the foot over the cycle: negative lands on the heel, positive lifts it. */
  heel: Keys;
  /** Pitch of the toes against the ground over the cycle. */
  toes: Keys;
}

/**
 * One cycle of a human foot, landing at 0. The foot rolls over the ground
 * without sliding: on the heel while the toes are up, on the ball while the
 * heel rises, on the tip of the toes until it leaves. Position and speed are
 * continuous over the whole cycle.
 */
export function step(t: number, gait: Gait, rig: Rig): Foot {
  const leg = rig.leg;
  const ball = rig.bones.get("ToesL")!.head;
  const tip = rig.bones.get("ToesL")!.tail;
  const sole = ball.y;
  const heelBack = ball.z - rig.bones.get("HeelL")!.tail.z;
  const toeLength = tip.z - ball.z;

  const heel = (time: number) => path(time, gait.heel, true);
  const toes = (time: number) => path(time, gait.toes, true);
  /** Height of the ball that keeps the heel and the toe tip on the ground. */
  const floor = (time: number) => {
    const [phi, psi] = [heel(time), toes(time)];
    const onHeel = phi < 0 ? heelBack * Math.sin(-phi) - sole * (1 - Math.cos(phi)) : 0;
    return Math.max(0, onHeel) + (psi > 0 ? toeLength * Math.sin(psi) : 0);
  };
  /** Where the ball is while the foot rolls on the ground. */
  const rolling = (time: number) => {
    const [phi, psi] = [heel(time), toes(time)];
    const onHeel = phi < 0 ? sole * Math.sin(phi) + heelBack * (Math.cos(phi) - 1) : 0;
    const onToes = psi > 0 ? toeLength * (1 - Math.cos(psi)) : 0;
    return (gait.ahead - gait.travel * time) * leg + onHeel + onToes;
  };

  t -= Math.floor(t);
  const foot = new Foot(0, floor(t), heel(t), toes(t));
  if (t < gait.planted) {
    foot.ahead = rolling(t);
    return foot;
  }
  const swing = 1 - gait.planted;
  const u = (t - gait.planted) / swing;
  const h = 1e-4;
  const leaving = ((rolling(gait.planted) - rolling(gait.planted - h)) / h) * swing;
  const landing = ((rolling(h) - rolling(0)) / h) * swing;
  foot.ahead = hermite(u, rolling(gait.planted), leaving, rolling(0), landing);
  foot.high += gait.lift * leg * Math.sin(Math.PI * u ** (Math.log(0.5) / Math.log(gait.peak))) ** 2;
  return foot;
}

/**
 * Sets the height of the hips from the legs: as high as possible while each
 * knee stays bent by at least `flex[side]` (rad). Call it after the feet, the
 * turn of the hips and the sideways move are set.
 */
export function stand(p: Pose, rig: Rig, flex: Record<"L" | "R", number>): void {
  const hips = rig.bones.get("Hips")!.head;
  const turn = turned(...(p.turn.Hips ?? [0, 0, 0]));
  const heights = SIDES.map(([side, sign]) => {
    const [hip0, knee0, ankle0, ball0] = ["Thigh", "Shin", "Foot", "Toes"].map((n) => rig.bones.get(n + side)!.head);
    const foot = p.feet["Thigh" + side] ?? new Foot();
    const ankle = ankle0!
      .clone()
      .sub(ball0!)
      .applyQuaternion(turned(foot.heel, foot.yaw * sign))
      .add(ball0!)
      .add(new Vector3(foot.out * sign, foot.high, foot.ahead));
    const hip = hip0!.clone().sub(hips).applyQuaternion(turn).add(hips).add(new Vector3(p.move[0], 0, p.move[2]));
    const [a, b] = [hip0!.distanceTo(knee0!), knee0!.distanceTo(ankle0!)];
    const length = Math.min((a + b) * 0.997, Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(flex[side])));
    const flat = (hip.x - ankle.x) ** 2 + (hip.z - ankle.z) ** 2;
    return ankle.y + Math.sqrt(Math.max(1e-6, length * length - flat)) - hip.y;
  });
  // A smooth minimum: the hips pass from one leg to the other without a corner.
  const sharp = 60 / rig.leg;
  const low = Math.min(...heights);
  p.move[1] = low - Math.log(heights.reduce((sum, y) => sum + Math.exp(-sharp * (y - low)), 0)) / sharp;
}

/** Bends the trunk by `pitch` in total, spread over hips, waist and chest. */
export function lean(p: Pose, pitch: number): void {
  p.add("Hips", pitch * 0.34);
  p.add("Spine1", pitch * 0.33);
  p.add("Chest", pitch * 0.33);
}
