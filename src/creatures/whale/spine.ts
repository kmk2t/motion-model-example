import { Pose, wave } from "../../lib/pose.ts";
import { alongCurve } from "../../lib/spine.ts";
import creature from "./creature.ts";

export const JOINTS = ["Head", "Chest", "Tail1", "Tail2", "Tail3", "Tail4", "Tail5"];

const SWING_IN_LENGTHS = 0.085;
const STILLEST_FROM_NOSE = 0.33;

/** An up-and-down wave from the nose to the flukes. `beat` is the time in beats, `size` scales it. */
export function strokeWave(p: Pose, beat: number, size = 1): void {
  const reach = (s: number) => 0.006 + SWING_IN_LENGTHS * ((s - STILLEST_FROM_NOSE) / (1 - STILLEST_FROM_NOSE)) ** 2;
  alongCurve(p, creature.rig, "up", (s) => size * reach(s) * wave(beat, 0.8 * s));
  const trail = 0.28 * size * wave(beat, 0.8 - 0.25);
  p.add("FlukeL", -trail, 0, 0.3 * trail);
  p.add("FlukeR", -trail, 0, -0.3 * trail);
}

/**
 * Moves one long flipper: `back` sweeps it towards the tail, `down` lowers it,
 * and `tip` bends its outer half further down.
 */
export function fin(p: Pose, side: "L" | "R", back: number, down: number, tip: number): void {
  const sign = side === "L" ? 1 : -1;
  p.add("Fin" + side, 0, sign * back, sign * down);
  p.add("FinTip" + side, 0, 0, sign * tip);
}
