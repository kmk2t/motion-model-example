import { stride, strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Pose } from "../../../lib/pose.ts";
import { bump, swing } from "../../../lib/quadruped.ts";
import { ear, REST, SIDES } from "../common.ts";

/** How far one hop goes, as a ratio of the leg length. */
const HOP = 1.5;

// Bounding: the fore paws touch one just after the other, then both long hind
// feet come down together, past where the paws stood, and throw the body on.
const FORE = { lands: { L: 0.06, R: 0.13 }, planted: 0.2 };
const HIND = { lands: 0.52, planted: 0.22 };
const FLIGHT = 0.9;

/** `bump` around a moment of the cycle, across the loop point too. */
const around = (t: number, peak: number, width: number) => bump(t - Math.round(t - peak), peak, width);

export default defineMotion({
  name: { ja: "跳ねて進む", en: "Hop" },
  seconds: 0.56,
  loop: true,
  travel: HOP * REST.leg,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    const reach = (planted: number) => (strideLength(1, planted) ** -1) * HOP * leg;
    // Off the ground after the kick of the hind feet.
    const air = around(t, FLIGHT, 0.24);
    for (const [side] of SIDES) {
      const fore = stride(t - FORE.lands[side], reach(FORE.planted), FORE.planted, 0.22 * leg, 0.4, 0.9, 0.7, 0.2);
      fore.ahead += 0.04 * leg;
      fore.high += 0.16 * leg * air;
      p.feet["Arm" + side] = fore;
      const hind = stride(t - HIND.lands, reach(HIND.planted), HIND.planted, 0.2 * leg, 0.6, 0.15, 0.4, 0.2);
      hind.ahead += 0.09 * leg;
      hind.high += 0.16 * leg * air;
      p.feet["Thigh" + side] = hind;
    }
    // Nose up as the hind legs push, nose down onto the fore paws, rounded as the hind legs swing under.
    const push = around(t, 0.76, 0.22);
    const dive = around(t, 0.12, 0.24);
    const gather = around(t, 0.38, 0.28);
    p.move = [0, leg * (-0.12 + 0.34 * air - 0.05 * dive), 0];
    p.add("Hips", -0.24 * push + 0.14 * dive - 0.12 * gather);
    p.add("Spine1", 0.2 * gather - 0.08 * push);
    p.add("Spine2", 0.18 * gather - 0.06 * push);
    p.add("Chest", 0.1 * gather);
    p.add("Neck1", 0.16 * push - 0.14 * dive - 0.1 * gather);
    p.add("Head", 0.1 * push - 0.06 * dive - 0.08 * gather);
    for (const [side] of SIDES) ear(p, side, 0.35 + 0.35 * swing(t, FLIGHT + 0.1), 0.08, 0.3 + 0.5 * swing(t, FLIGHT + 0.22));
    p.add("Tail1", -0.3 * air);
    return p;
  },
});
