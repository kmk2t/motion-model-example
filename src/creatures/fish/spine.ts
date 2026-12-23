import { Pose, wave } from "../../lib/pose.ts";
import { alongCurve } from "../../lib/spine.ts";
import creature from "./creature.ts";

/** How far the tail tip swings to each side, in body lengths. */
const SWING = 0.1;
/** The part of the body that swings least, from the nose. */
const STILL = 0.3;
/** Body lengths swum per tail beat. */
export const PER_BEAT = 0.7;

/**
 * A side-to-side wave running from the nose to the tail, where it is widest.
 * `beat` is the time in tail beats, `size` scales the swing.
 */
export function swimWave(p: Pose, beat: number, size = 1): void {
  const reach = (s: number) => 0.008 + SWING * ((s - STILL) / (1 - STILL)) ** 2;
  alongCurve(p, creature.rig, "side", (s) => size * reach(s) * wave(beat, s));
  // The soft fin trails behind the tail's own movement.
  const trail = 0.08 * size * wave(beat, 0.75);
  p.add("TailFinUp", 0, trail);
  p.add("TailFinLow", 0, trail);
}

/** Share of the bend at each joint, so that the body forms an even C. */
const CURL: [string, number][] = [
  ["Head", 0.7],
  ["Chest", 0.8],
  ["Tail1", -0.9],
  ["Tail2", -1],
  ["Tail3", -1],
  ["Tail4", -0.9],
  ["Tail5", -0.7],
];

/**
 * Bends the body into a C; positive `front` and `back` (rad per joint) curl the
 * head and the tail to the left. The middle moves the other way to keep the balance.
 */
export function curl(p: Pose, front: number, back = front): void {
  for (const [name, share] of CURL) p.add(name, 0, share * (share > 0 ? front : back));
  p.move[0] -= 0.035 * (front + back);
}

/** Moves the pectoral fins: `back` sweeps one towards the tail, `down` lowers it. */
export function fins(p: Pose, backL: number, downL: number, backR = backL, downR = downL): void {
  p.add("FinL", 0, backL, downL);
  p.add("FinR", 0, -backR, -downR);
}
