// Coordinates: +Y up, +Z forward, +X left, metres. Angles are radians:
// positive pitch tips the front down, positive yaw turns left, positive roll
// leans to the left.
import { Quaternion, Vector3 } from "three";

const X = new Vector3(1, 0, 0);
const Y = new Vector3(0, 1, 0);
const Z = new Vector3(0, 0, 1);

export function smooth(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
}

/** Smoothly joins keys of [time, value]. */
export function track(t: number, keys: readonly (readonly [number, number])[]): number {
  let before = keys[0]!;
  for (const now of keys) {
    if (t <= now[0]) {
      const span = now[0] - before[0];
      return before[1] + (now[1] - before[1]) * (span ? smooth((t - before[0]) / span) : 1);
    }
    before = now;
  }
  return before[1];
}

/**
 * Joins keys of [time, value] like `track`, but keeps moving through a key that
 * lies between a lower and a higher one, and never overshoots. With `loop` the
 * keys (times from 0 up to, not including, 1) repeat every 1.
 */
export function flow(t: number, keys: readonly (readonly [number, number])[], loop = false): number {
  const n = keys.length;
  const key = (i: number): readonly [number, number] => {
    if (!loop) return keys[Math.max(0, Math.min(n - 1, i))]!;
    const turn = Math.floor(i / n);
    const [time, value] = keys[i - turn * n]!;
    return [time + turn, value];
  };
  const at = loop ? t - Math.floor(t) : Math.max(keys[0]![0], Math.min(keys[n - 1]![0], t));
  let i = loop ? -1 : 0;
  while (i + 1 < (loop ? n : n - 1) && key(i + 1)[0] <= at) i++;
  const slope = (k: number) => {
    const [a, b, c] = [key(k - 1), key(k), key(k + 1)];
    if (b[0] === a[0] || c[0] === b[0]) return 0;
    const [before, after] = [(b[1] - a[1]) / (b[0] - a[0]), (c[1] - b[1]) / (c[0] - b[0])];
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  };
  const [from, to] = [key(i), key(i + 1)];
  const span = to[0] - from[0];
  if (!span) return to[1];
  const u = (at - from[0]) / span;
  return (
    from[1] * (1 + 2 * u) * (1 - u) ** 2 +
    slope(i) * span * u * (1 - u) ** 2 +
    to[1] * u * u * (3 - 2 * u) -
    slope(i + 1) * span * u * u * (1 - u)
  );
}

/** A wave that swings `times` per cycle. `late` is the delay as a fraction of the cycle. */
export function wave(t: number, late = 0, times = 1): number {
  return Math.sin(2 * Math.PI * times * (t - late));
}

export function turned(pitch = 0, yaw = 0, roll = 0): Quaternion {
  return new Quaternion()
    .setFromAxisAngle(Y, yaw)
    .multiply(new Quaternion().setFromAxisAngle(X, pitch))
    .multiply(new Quaternion().setFromAxisAngle(Z, -roll));
}

/**
 * Where the tip of a foot goes (the root of the toes). `ahead`, `out` and `high`
 * are offsets from the standing pose in metres; `out` is positive away from the body.
 */
export class Foot {
  ahead: number;
  high: number;
  /** Pitch of the heel bone: positive lifts the heel. */
  heel: number;
  /** Pitch of the toes: positive points them down. */
  toes: number;
  out: number;
  /** Positive turns the toes outwards. */
  yaw: number;

  constructor(ahead = 0, high = 0, heel = 0, toes = 0, out = 0, yaw = 0) {
    this.ahead = ahead;
    this.high = high;
    this.heel = heel;
    this.toes = toes;
    this.out = out;
    this.yaw = yaw;
  }

  /** The foot `w` of the way from this one to `to`. */
  mix(to: Foot, w: number): Foot {
    const at = (from: number, end: number) => from + (end - from) * w;
    return new Foot(
      at(this.ahead, to.ahead),
      at(this.high, to.high),
      at(this.heel, to.heel),
      at(this.toes, to.toes),
      at(this.out, to.out),
      at(this.yaw, to.yaw),
    );
  }
}

export type Turn = [pitch: number, yaw: number, roll: number];

export class Pose {
  /** Rotation of a bone relative to its parent. */
  turn: Record<string, Turn> = {};
  /** Offset of the root bone: [left, up, forward] in metres. */
  move: [number, number, number] = [0, 0, 0];
  /** Feet keyed by the first bone of the limb (for example "ThighL"). */
  feet: Record<string, Foot> = {};
  /**
   * Keyed like `feet`: how far a stepping limb lets go of its foot, from 0 (the
   * foot is solved) to 1 (the bones follow `turn`), e.g. front paws off the ground.
   */
  loose: Record<string, number> = {};
  /** [pitch, yaw, roll, hold]: keeps the head aimed while the body sways. */
  gaze?: [number, number, number, number];

  add(name: string, pitch = 0, yaw = 0, roll = 0): void {
    const a = this.turn[name] ?? [0, 0, 0];
    this.turn[name] = [a[0] + pitch, a[1] + yaw, a[2] + roll];
  }
}
