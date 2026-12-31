import { stride, strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { swing } from "../../../lib/quadruped.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";

const REACH = 0.3;
const PLANTED = 0.64;
const LIFT = 0.2;
/** The left foot lands at 0 and stands until `PLANTED`: the body is furthest over it halfway. */
const OVER_LEFT = PLANTED / 2;

export default defineMotion({
  name: { ja: "よちよち歩く", en: "Waddle" },
  seconds: 0.8,
  loop: true,
  travel: strideLength(REACH * createRig(creature.rig).leg, PLANTED),
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    for (const [side, off] of [["L", 0], ["R", 0.5]] as const) {
      const step = stride(t - off, REACH * leg, PLANTED, LIFT * leg, 0.35, 0.2, 0.35);
      step.yaw = 0.28;
      p.feet["Thigh" + side] = step;
    }
    const over = swing(t, OVER_LEFT);
    /** The swinging side comes round with its foot: the left one is furthest ahead at 0. */
    const turn = swing(t, 0.98);
    // An upside-down pendulum: highest over the standing foot, lowest between the steps.
    p.move = [0.24 * leg * over, leg * (-0.05 + 0.05 * swing(t, OVER_LEFT, 2)), 0.05 * leg * wave(t, 0.1, 2)];
    p.add("Hips", 0.07, -0.2 * turn, 0.19 * over);
    p.add("Spine1", 0.02 * swing(t, 0.05, 2), 0.08 * turn, 0.03 * swing(t, OVER_LEFT + 0.05));
    p.add("Chest", 0, 0.1 * turn, -0.05 * swing(t, OVER_LEFT + 0.05));
    p.add("Neck1", 0.05 + 0.04 * swing(t, 0.08, 2), 0, -0.05 * over);
    p.gaze = [0.03 + 0.03 * swing(t, 0.12, 2), 0, 0.05 * over, 0.85];
    p.add("Tail1", 0.05 * swing(t, 0.1, 2), 0.32 * swing(t, OVER_LEFT + 0.1));
    for (const [side, sign] of [["L", 1], ["R", -1]] as const) {
      // Held out for balance; the one on the high side rises.
      const out = 0.34 - 0.16 * sign * swing(t, OVER_LEFT + 0.06) + 0.05 * swing(t, 0.1, 2);
      p.add("Arm" + side, 0.12 + 0.12 * sign * turn, 0, -sign * out);
      p.add("Fore" + side, 0, 0, -sign * (0.1 - 0.08 * sign * swing(t, OVER_LEFT + 0.14)));
    }
    return p;
  },
});
