// Parts shared by the motions of this creature.
import { Foot, Pose, wave } from "../../lib/pose.ts";

export const TAILS = ["Tail1", "Tail2", "Tail3", "Tail4", "Tail5"];

/** Turn of the jaw when the mouth is wide open. */
const OPEN = 0.13;

export function mouth(p: Pose, open: number): void {
  p.add("Jaw", OPEN * Math.max(0, open));
}

/** A soft bump around `mid`, for a short jerk. */
export function bump(x: number, mid: number, wide: number): number {
  return Math.exp(-(((x - mid) / wide) ** 2));
}

/** [first bone, ahead, high, heel] of each foot when standing, lengths per leg length. */
export const STANCE = [
  ["ThighL", 0.085, 0, 0, -0.011],
  ["ThighR", -0.107, 0, 0.05, -0.011],
  ["ArmL", -0.075, 0, 0.03, 0],
  ["ArmR", 0.064, 0, 0, 0],
] as const;

/**
 * The standing pose. `lean` shifts the weight to the left (-1 to 1), `sink`
 * lowers the hips (per leg length) and `breath` lifts the chest.
 */
export function standing(t: number, leg: number, lean = 0, sink = 0, breath = 0): Pose {
  const p = new Pose();
  for (const [name, ahead, high, heel, out] of STANCE) {
    p.feet[name] = new Foot(ahead * leg, high * leg, heel, 0, out * leg);
  }
  p.move = [0.037 * leg * lean, (-0.032 - sink + 0.0064 * breath) * leg, 0];
  p.add("Hips", 0.004 * breath, 0, -0.03 * lean);
  p.add("Chest", -0.008 * breath);
  TAILS.forEach((name, i) => {
    p.add(name, 0.01 * wave(t, 0.05 * i, 2), (0.05 + 0.015 * i) * wave(t, 0.09 * i) - 0.02 * lean);
  });
  return p;
}
