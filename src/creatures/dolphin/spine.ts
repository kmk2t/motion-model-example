import { Pose, wave } from "../../lib/pose.ts";
import { alongCurve } from "../../lib/spine.ts";
import creature from "./creature.ts";

/** Joints from the head to the flukes. */
export const JOINTS = ["Head", "Chest", "Tail1", "Tail2", "Tail3", "Tail4", "Tail5"];

/** How far the flukes swing up and down from the middle, in body lengths. */
const SWING = 0.1;
/** The part of the body that swings least, from the nose. */
const STILL = 0.35;
/** Body lengths swum per beat of the flukes. */
export const PER_BEAT = 0.8;

/**
 * An up-and-down wave running from the nose to the flukes, where it is widest.
 * `beat` is the time in beats, `size` scales the swing.
 */
export function strokeWave(p: Pose, beat: number, size = 1): void {
  const reach = (s: number) => 0.008 + SWING * ((s - STILL) / (1 - STILL)) ** 2;
  alongCurve(p, creature.rig, "up", (s) => size * reach(s) * wave(beat, 0.85 * s));
  // The flukes trail behind the stroke, and their tips flex a little more than the root.
  const trail = 0.25 * size * wave(beat, 0.85 - 0.25);
  p.add("FlukeL", -trail, 0, 0.5 * trail);
  p.add("FlukeR", -trail, 0, -0.5 * trail);
}

/** Moves both flippers: `back` sweeps them towards the tail, `down` lowers them. */
export function fins(p: Pose, back: number, down: number): void {
  p.add("FinL", 0, back, down);
  p.add("FinR", 0, -back, -down);
}
