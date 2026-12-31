import { stride, strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, wave } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { PAIRS, SIDES } from "../legs.ts";

const REACH = 0.17;
const PLANTED = 0.6;
const LIFT = 0.22;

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
        // Four and four: a leg moves against the one beside it and the one across.
        const set = (pair + (sign > 0 ? 0 : 1)) % 2;
        // A wave runs from the back legs to the front within each four.
        const step = stride(t - 0.5 * set + 0.05 * pair, REACH * leg, PLANTED, LIFT * leg, 0, 0, 0);
        p.feet[`Femur${pair}${side}`] = new Foot(step.ahead, step.high);
      }
    }
    p.move = [0.03 * leg * wave(t, 0.1), 0.025 * leg * wave(t, 0.05, 2), 0];
    p.add("Hips", 0.02 * wave(t, 0.2, 2), 0.06 * wave(t, 0.15));
    p.add("Abdomen1", 0.08 * wave(t, 0.3, 2), 0.08 * wave(t, 0.4));
    for (const [side, sign] of SIDES) p.add("Palp" + side, 0.25 * sign * wave(t, 0.1, 2));
    return p;
  },
});
