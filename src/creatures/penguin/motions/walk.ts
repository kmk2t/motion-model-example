import { stride, strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";

const REACH = 0.24;
const PLANTED = 0.66;
const LIFT = 0.16;

export default defineMotion({
  name: { ja: "よちよち歩く", en: "Waddle" },
  seconds: 0.76,
  loop: true,
  travel: strideLength(REACH * createRig(creature.rig).leg, PLANTED),
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    for (const [side, off] of [["L", 0], ["R", 0.5]] as const) {
      const step = stride(t - off, REACH * leg, PLANTED, LIFT * leg, 0.3, 0.3, 0.4);
      step.yaw = 0.3;
      p.feet["Thigh" + side] = step;
    }
    // The whole body rocks over the standing foot.
    const over = wave(t, 0.08);
    p.move = [0.14 * leg * over, leg * (-0.04 + 0.03 * wave(t, 0.2, 2)), 0];
    p.add("Hips", 0.06, 0.12 * wave(t, -0.17), 0.17 * over);
    p.add("Chest", 0, -0.08 * wave(t, -0.17));
    p.add("Head", -0.06, 0, -0.14 * over);
    p.add("Tail1", 0, 0.3 * wave(t, 0.18));
    for (const [side, sign] of [["L", 1], ["R", -1]] as const) {
      p.add("Arm" + side, 0, 0, -sign * (0.42 + 0.14 * sign * wave(t, 0.14)));
    }
    return p;
  },
});
