import { stride, strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, wave } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { feelers, TRIPODS } from "../legs.ts";

const REACH = 0.22;
const PLANTED = 0.58;
const LIFT = 0.2;
const LEG = createRig(creature.rig).leg;

export default defineMotion({
  name: { ja: "歩く", en: "Walk" },
  seconds: 0.8,
  loop: true,
  travel: strideLength(REACH * LEG, PLANTED),
  pose(t, rig) {
    const p = new Pose();
    for (const [name, lands] of TRIPODS) {
      const step = stride(t - lands - 0.2, REACH * rig.leg, PLANTED, LIFT * rig.leg, 0, 0, 0);
      p.feet[name] = new Foot(step.ahead, step.high);
    }
    p.move = [0.02 * rig.leg * wave(t, 0.04), 0.015 * rig.leg * wave(t, 0.1, 2), 0];
    p.add("Hips", 0.012 * wave(t, 0.2, 2), 0.03 * wave(t, 0.25), 0.025 * wave(t, 0.54));
    p.add("Chest", 0, -0.03 * wave(t, 0.3));
    p.add("Head", 0.05 * wave(t, 0.15, 2), -0.02 * wave(t, 0.35));
    feelers(p, t, 2);
    return p;
  },
});
