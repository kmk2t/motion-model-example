import { stride, strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose } from "../../../lib/pose.ts";
import { bump, swing } from "../../../lib/quadruped.ts";
import { ear, REST, SIDES } from "../common.ts";

/** How far one hop goes, as a ratio of the leg length. */
const HOP = 1.8;

// Bounding: the fore paws touch one just after the other, then both long hind
// feet swing past them on the outside, come down together ahead of where the
// paws stood, and throw the body on.
const FORE = { lands: { L: 0.06, R: 0.13 }, planted: 0.2 };
const HIND = { lands: 0.5, planted: 0.28 };
/** Middle and half of the time between the hind feet leaving the ground and the first paw landing. */
const FLIGHT = 0.93;
const HALF_FLIGHT = 0.15;
/** When the hind feet begin to lift the front of the body. */
const RISES = 0.64;

const loopingBump = (t: number, peak: number, width: number) => bump(t - Math.round(t - peak), peak, width);

export default defineMotion({
  name: { ja: "跳ねて進む", en: "Hop" },
  seconds: 0.6,
  loop: true,
  travel: HOP * REST.leg,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    const reach = (planted: number) => (strideLength(1, planted) ** -1) * HOP * leg;
    const air = loopingBump(t, FLIGHT, HALF_FLIGHT);
    /** The body goes up while the hind feet still push, and comes down onto the paws. */
    const rise = loopingBump(t, FLIGHT - 0.04, 0.25);
    // Wide apart while the hind feet pass the fore paws.
    const pass = loopingBump(t, 0.25, 0.27);
    const trail = loopingBump(t, 0.91, 0.14);
    for (const [side] of SIDES) {
      const fore = stride(t - FORE.lands[side], reach(FORE.planted), FORE.planted, 0.24 * leg, 0.4, 0.9, 0.7, 0.2);
      fore.ahead += 0.06 * leg;
      // Goes up with the body, and is down again just when this paw lands.
      fore.high += 0.34 * leg * loopingBump(t, (RISES + 1 + FORE.lands[side]) / 2, (1 + FORE.lands[side] - RISES) / 2);
      p.feet["Arm" + side] = fore;
      const hind = stride(t - HIND.lands, reach(HIND.planted), HIND.planted, 0.1 * leg, 1.3, 0.05, 0.5, 0.5);
      hind.ahead -= 0.02 * leg;
      hind.high += 0.12 * leg * air;
      hind.out = 0.14 * leg * pass;
      hind.yaw = 0.3 * pass;
      // The legs follow the kick through: soles up, trailing behind the body.
      p.feet["Thigh" + side] = hind.mix(new Foot(-1.25 * leg, 0.42 * leg, 2.45, 2.2, 0.05 * leg, 0), trail);
    }
    // Nose up as the hind legs push, nose down onto the fore paws, and the back
    // rounds high to let the hind legs swing under.
    const push = loopingBump(t, 0.76, 0.22);
    const dive = loopingBump(t, 0.12, 0.24);
    const gather = loopingBump(t, 0.34, 0.3);
    p.move = [0, leg * (-0.1 + 0.385 * rise + 0.03 * dive + 0.06 * gather), 0];
    p.add("Hips", -0.2 * push + 0.2 * dive - 0.3 * gather);
    p.add("Spine1", 0.3 * gather - 0.12 * push - 0.06 * rise);
    p.add("Spine2", 0.3 * gather - 0.1 * push - 0.06 * rise);
    p.add("Chest", 0.12 * gather);
    p.add("Neck1", 0.18 * push - 0.18 * dive - 0.2 * gather);
    p.add("Head", 0.12 * push - 0.08 * dive - 0.16 * gather);
    for (const [side] of SIDES) ear(p, side, 0.35 + 0.35 * swing(t, FLIGHT + 0.1), 0.08, 0.3 + 0.5 * swing(t, FLIGHT + 0.22));
    p.add("Tail1", -0.3 * air);
    return p;
  },
});
