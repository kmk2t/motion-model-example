import type { Aim } from "../../../lib/aim.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, smooth, track, wave } from "../../../lib/pose.ts";
import { aimLeg, PAIRS, SIDES } from "../legs.ts";

const SECONDS = 2.8;
// Seconds. Crouch, jump, catch the weight, bite, scuttle back to the start.
const CROUCHED = 0.4;
const PUSH = 0.55;
const LEAVE = 0.665;
const LAND = 0.935;
const SUNK = 1.055;
const BITTEN = 1.25;
const RETREAT = 1.55;
/** Ratios of the leg. */
const FAR = 1.1;
const HIGH = 0.62;
/** Every foot goes back in this many steps, the two groups of four in turn. */
const STEPS_BACK = 3;
const STEP = 0.115;

/** The front legs leave the ground before the jump and the hind legs push it off. */
const LEAVES: Record<number, number> = { 1: PUSH - 0.1, 2: LEAVE - 0.03, 3: LEAVE, 4: LEAVE };
const LANDS: Record<number, number> = { 1: LAND - 0.02, 2: LAND - 0.02, 3: LAND + 0.02, 4: LAND + 0.04 };

const IN_AIR: Record<number, readonly Aim[]> = {
  1: [[0.4, 0.85], [0.25, 0.25], [0.15, -0.25]],
  2: [[0.95, 0.75], [0.8, 0.05], [0.7, -0.4]],
  3: [[2.0, 0.35], [2.25, -0.35], [2.4, -0.6]],
  4: [[2.7, 0.15], [2.85, -0.3], [2.95, -0.35]],
};

/** How far a foot of `group` (0 or 1) has come back, 0 to 1, and how high it is, 0 to 1. */
function stepBack(time: number, group: number): [back: number, high: number] {
  let back = 0;
  let high = 0;
  for (let k = 0; k < STEPS_BACK; k++) {
    const u = (time - RETREAT - (2 * k + group) * STEP) / STEP;
    back += smooth(u) / STEPS_BACK;
    if (u > 0 && u < 1) high = Math.sin(Math.PI * u);
  }
  return [back, high];
}

export default defineMotion({
  name: { ja: "跳びかかる", en: "Pounce" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    const time = t * SECONDS;

    const home = RETREAT + 2 * STEPS_BACK * STEP;
    const way = flow(time, [[0.04, 0], [CROUCHED, -0.24], [PUSH, -0.26], [LEAVE, 0.16], [LAND, FAR - 0.06], [SUNK, FAR + 0.1], [BITTEN, FAR], [RETREAT, FAR], [RETREAT + 0.1, FAR * 0.86], [home - 0.1, FAR * 0.12], [home + 0.08, 0]]);
    const rise = flow(time, [[0.04, 0], [CROUCHED, -0.2], [PUSH, -0.21], [LEAVE, 0.2], [LAND, 0.02], [SUNK, -0.19], [BITTEN, 0.02], [RETREAT, 0], [RETREAT + 0.1, 0.05], [home - 0.1, 0.05], [home + 0.1, 0]]);
    const air = Math.max(0, Math.min(1, (time - LEAVE) / (LAND - LEAVE)));
    p.move = [0, leg * (rise + HIGH * 4 * air * (1 - air)), leg * way];

    // Nose up as the hind legs push, level over the prey, down with the bite.
    const pitch = flow(time, [[0.04, 0], [CROUCHED, 0.05], [PUSH, 0], [LEAVE, -0.36], [LAND, -0.12], [SUNK, 0.05], [BITTEN - 0.06, 0.09], [RETREAT, 0]]);
    p.add("Hips", pitch);
    const wiggle = track(time, [[0.16, 0], [0.28, 1], [PUSH - 0.06, 1], [PUSH, 0]]) * wave(time, 0, 6);
    p.add("Abdomen1", 0.22 * track(time, [[0.06, 0], [CROUCHED, 1], [PUSH, 1], [LEAVE + 0.06, -1.2], [LAND, 0.6], [SUNK, -0.8], [BITTEN, 0.2], [RETREAT, 0]]), 0.09 * wiggle);
    p.add("Head", 0, 0.03 * wiggle);

    const strike = track(time, [[PUSH, 0], [LEAVE + 0.05, 1], [LAND - 0.02, 1], [SUNK, -0.3], [BITTEN - 0.06, 0.25], [BITTEN + 0.04, -0.2], [RETREAT, 0]]);
    for (const [side, sign] of SIDES) {
      // Held up while the body is low, so that they do not dig in.
      const low = Math.max(0, -rise / 0.2);
      p.add("Palp" + side, -0.7 * Math.max(0, strike) - 0.55 * low);
      p.add("Fang" + side, -0.75 * strike - 0.8 * low, 0, -sign * 0.4 * Math.max(0, strike));
      for (const pair of PAIRS) {
        const name = `Femur${pair}${side}`;
        const [leaves, lands] = [LEAVES[pair]!, LANDS[pair]!];
        const u = Math.max(0, Math.min(1, (time - leaves) / (lands - leaves)));
        if (u < 1) {
          p.feet[name] = new Foot(FAR * leg * smooth(u), u > 0 ? leg * (HIGH * Math.sin(Math.PI * u) + 0.001) : 0);
          p.loose[name] = track(time, [[leaves, 0], [leaves + 0.1, 1], [lands - 0.09, 1], [lands, 0]]);
        } else {
          const [back, high] = stepBack(time, (pair + (sign > 0 ? 0 : 1)) % 2);
          p.feet[name] = new Foot(FAR * leg * (1 - back), 0.2 * leg * high);
        }
        aimLeg(p, rig, pair, side, IN_AIR[pair]!);
      }
    }
    return p;
  },
});
