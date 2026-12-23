import { stride, strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { move, NECK, legScale, TAILS } from "../shared.ts";

const REACH = 0.98;
const PLANTED = 0.6;

export default defineMotion({
  name: { ja: "歩く", en: "Walk" },
  seconds: 1.2,
  loop: true,
  travel: strideLength(REACH * legScale(createRig(creature.rig)), PLANTED),
  pose(t, rig) {
    const p = new Pose();
    const m = legScale(rig);
    for (const [side, off] of [["L", 0], ["R", 0.5]] as const) {
      const step = stride(t + off, REACH * m, PLANTED, 0.46 * m, 0.8, 0.7, 0.8, 1);
      step.out = -0.16 * m;
      p.feet["Thigh" + side] = step;
    }
    move(p, rig, 0.04 * wave(t, 0.2, 2), 0.075 * wave(t, 0.06), -0.13 - 0.05 * Math.cos(4 * Math.PI * (t - 0.07)));
    p.add("Hips", 0.015 + 0.02 * wave(t, 0.02, 2), -0.09 * wave(t, -0.25), -0.05 * wave(t, 0.03));
    p.add("Spine1", -0.01 * wave(t, 0.06, 2), 0.06 * wave(t, -0.22), 0.03 * wave(t, 0.06));
    p.add("Chest", -0.012 * wave(t, 0.1, 2), 0.05 * wave(t, -0.2), 0.02 * wave(t, 0.09));
    NECK.forEach((name, i) => p.add(name, 0.05 * wave(t, 0.16 + 0.03 * i, 2) * (i < 3 ? 1 : -0.8), -0.008 * wave(t, -0.2)));
    p.gaze = [0.02 * wave(t, 0.3, 2), 0.02 * wave(t, 0.1), 0, 0.92];
    TAILS.forEach((name, i) => {
      p.add(name, 0.014 * wave(t, 0.1 + 0.05 * i, 2) + 0.004, (0.028 + 0.005 * i) * wave(t, 0.3 + 0.07 * i));
    });
    for (const side of ["L", "R"]) {
      p.add("Arm" + side, 0.06 * wave(t, 0.14, 2));
      p.add("Fore" + side, 0.08 * wave(t, 0.2, 2));
      p.add("Hand" + side, 0.1 * wave(t, 0.28, 2));
    }
    return p;
  },
});
