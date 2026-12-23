import { stride, strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { NECK, NECK_REACH, TAIL_ARCH, TAILS } from "../shared.ts";

const REACH_PER_LEG = 0.408;
const PLANTED = 0.615;
const LIFT_PER_LEG = 0.21;
const OUT_PER_LEG = -0.038;

export default defineMotion({
  name: { ja: "歩く", en: "Walk" },
  seconds: 1.5,
  loop: true,
  travel: strideLength(REACH_PER_LEG * createRig(creature.rig).leg, PLANTED),
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    for (const [side, off] of [["L", 0], ["R", 0.5]] as const) {
      const foot = stride(t + off, REACH_PER_LEG * leg, PLANTED, LIFT_PER_LEG * leg, 0.85, 0.8, 0.8, 1);
      foot.out = OUT_PER_LEG * leg;
      p.feet["Thigh" + side] = foot;
    }
    const late = 0.07;
    const dip = -Math.cos(4 * Math.PI * (t - late)) - 0.22 * Math.cos(8 * Math.PI * (t - late));
    p.move = [0.086 * leg * wave(t, 0.06), (-0.064 + 0.041 * dip) * leg, 0.025 * leg * wave(t, 0.2, 2)];
    p.add("Hips", -0.01 + 0.035 * wave(t, 0.02, 2), -0.13 * wave(t, -0.25), -0.1 * wave(t, 0.03));
    p.add("Spine1", -0.02 * wave(t, 0.06, 2), 0.075 * wave(t, -0.22), 0.045 * wave(t, 0.06));
    p.add("Chest", -0.02 * wave(t, 0.1, 2), 0.075 * wave(t, -0.2), 0.045 * wave(t, 0.09));
    NECK.forEach((name, i) => {
      p.add(name, NECK_REACH[i]! + 0.05 * wave(t, 0.13 + 0.025 * i, 2), -0.014 * wave(t, 0.06 + 0.03 * i));
    });
    p.gaze = [-0.06 + 0.075 * wave(t, 0.3, 2), 0.04 * wave(t, 0.12), 0.04 * wave(t, 0.1), 0.85];
    TAILS.forEach((name, i) => {
      p.add(
        name,
        TAIL_ARCH[i]! + 0.02 * wave(t, 0.1 + 0.05 * i, 2),
        (0.035 + 0.006 * i) * wave(t, 0.3 + 0.07 * i),
        0.02 * wave(t, 0.1),
      );
    });
    for (const side of ["L", "R"]) {
      p.add("Arm" + side, 0.1 * wave(t, 0.14, 2));
      p.add("Fore" + side, -0.05 + 0.13 * wave(t, 0.2, 2));
    }
    return p;
  },
});
