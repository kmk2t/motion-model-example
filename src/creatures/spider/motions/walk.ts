import { stride, strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, wave } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { PAIRS, SIDES } from "../legs.ts";

const REACH = 0.25;
const PLANTED = 0.6;
const LIFT = 0.24;
/** The legs of a side step one after the other from the back, as a share of the cycle. */
const WAVE_DELAY_PER_PAIR = 0.06;

export default defineMotion({
  name: { ja: "8 本脚で歩く", en: "Eight-legged walk" },
  seconds: 0.72,
  loop: true,
  travel: strideLength(REACH * createRig(creature.rig).leg, PLANTED),
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    for (const pair of PAIRS) {
      for (const [side, sign] of SIDES) {
        const tetrapod = (pair + (sign > 0 ? 0 : 1)) % 2;
        // The front pair feels its way: it lifts higher than the others.
        const lift = (pair === 1 ? 1.5 : 1) * LIFT * leg;
        const step = stride(t - 0.5 * tetrapod + WAVE_DELAY_PER_PAIR * pair, REACH * leg, PLANTED, lift, 0, 0, 0);
        const swing = step.high / lift;
        p.feet[`Femur${pair}${side}`] = new Foot(step.ahead, step.high, 0, 0, 0.06 * leg * swing);
      }
    }
    p.move = [0.05 * leg * wave(t, 0.1), leg * (-0.03 + 0.035 * wave(t, 0.05, 2)), 0];
    p.add("Hips", 0.03 * wave(t, 0.2, 2), 0.07 * wave(t, 0.15), 0.04 * wave(t, 0.1));
    p.add("Abdomen1", 0.05 + 0.07 * wave(t, 0.3, 2), 0.12 * wave(t, 0.42));
    for (const [side, sign] of SIDES) p.add("Palp" + side, 0.12 + 0.22 * wave(t, sign > 0 ? 0.1 : 0.35, 2), 0.1 * sign);
    return p;
  },
});
