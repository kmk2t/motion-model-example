import type { Pose } from "../../lib/pose.ts";

/**
 * Both front flippers as wings: `down` lowers them at the shoulder, `bend` and
 * `tip` lower the two outer joints, `back` sweeps them towards the tail and
 * `edge` turns the leading edge down.
 */
export function front(p: Pose, down: number, bend: number, tip: number, back: number, edge: number): void {
  for (const [side, sign] of [["L", 1], ["R", -1]] as const) {
    p.add("Arm" + side, edge, sign * back, sign * down);
    p.add("Fore" + side, 0, 0, sign * bend);
    p.add("Hand" + side, 0, 0, sign * tip);
  }
}

/**
 * The hind flippers steer: `turn` swings both to the same side, `spread` apart,
 * `lift` raises them and `twist` banks the two paddles the same way.
 */
export function hind(p: Pose, turn: number, spread: number, lift: number, twist = 0): void {
  for (const [side, sign] of [["L", 1], ["R", -1]] as const) {
    p.add("Thigh" + side, lift, turn - sign * spread);
    p.add("Shin" + side, 0, 0, twist);
    p.add("Foot" + side, 0.6 * lift, 0.6 * turn, 0.5 * twist);
  }
}
