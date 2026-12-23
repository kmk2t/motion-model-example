import { type Pose, smooth, type Turn } from "../../lib/pose.ts";

/**
 * The turns of one wing, written for the left one; the right one is mirrored.
 * A positive yaw sweeps a bone back, a positive roll lowers it and a positive
 * pitch turns the front edge down.
 */
export interface Wing {
  arm: Turn;
  fore: Turn;
  hand: Turn;
}

const SPREAD: Wing = { arm: [0, 0, 0], fore: [0, 0, 0], hand: [0, 0, 0] };
/**
 * Against the side: the upper arm back over the back, the forearm forward
 * again with its feathers hanging down the flank, and the hand turned over
 * and laid back under them, its tip over the tail.
 */
export const FOLDED: Wing = { arm: [0.46, 1.09, 0.13], fore: [-1.22, -1.49, 1.08], hand: [3.08, 2.9, -0.05] };
const CLOSED: Wing = { arm: [0.74, 0.81, 0.09], fore: [-1.14, -2.26, -0.07], hand: [0.04, 2.09, -0.06] };
const CLOSING = 0.7;

export function mixWing(a: Wing, b: Wing, w: number): Wing {
  const mix = (x: Turn, y: Turn): Turn => [x[0] + (y[0] - x[0]) * w, x[1] + (y[1] - x[1]) * w, x[2] + (y[2] - x[2]) * w];
  return { arm: mix(a.arm, b.arm), fore: mix(a.fore, b.fore), hand: mix(a.hand, b.hand) };
}

export function fold(from: Wing, w: number): Wing {
  if (w < CLOSING) return mixWing(from, CLOSED, smooth(w / CLOSING));
  return mixWing(CLOSED, FOLDED, smooth((w - CLOSING) / (1 - CLOSING)));
}

export function wings(pose: Pose, wing: Wing = SPREAD): void {
  for (const [side, sign] of [["L", 1], ["R", -1]] as const) {
    for (const [name, [pitch, yaw, roll]] of [["Arm", wing.arm], ["Fore", wing.fore], ["Hand", wing.hand]] as const) {
      pose.add(name + side, pitch, yaw * sign, roll * sign);
    }
  }
}
