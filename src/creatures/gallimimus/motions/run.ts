import { stride, strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { move, NECK, legScale, TAILS } from "../shared.ts";

const REACH = 1.6;
const PLANTED = 0.31;
/** Lands this late in the cycle, so mid-stance meets that of the walk and a mix of the two does not skate. */
const LATE = 0.145;
const LEAN = [0.12, 0.14, 0.12, 0.05, 0, -0.08];

export default defineMotion({
  name: { ja: "走る", en: "Run" },
  seconds: 0.56,
  loop: true,
  travel: strideLength(REACH * legScale(createRig(creature.rig)), PLANTED),
  pose(phase, rig) {
    const t = phase - LATE;
    const p = new Pose();
    const m = legScale(rig);
    for (const [side, off] of [["L", 0], ["R", 0.5]] as const) {
      const step = stride(t + off, REACH * m, PLANTED, 0.3 * m, 0.85, 0.3, 0.5, 1);
      step.out = -0.05 * m;
      p.feet["Thigh" + side] = step;
    }
    move(p, rig, 0, 0.03 * wave(t), -0.1 - 0.1 * Math.cos(4 * Math.PI * (t - 0.15)));
    p.add("Hips", 0.1 + 0.045 * wave(t, 0.08, 2), -0.1 * wave(t, -0.25), -0.03 * wave(t));
    p.add("Spine1", -0.03 - 0.03 * wave(t, 0.13, 2), 0.065 * wave(t, -0.22), 0.02 * wave(t, 0.03));
    p.add("Chest", -0.02 - 0.03 * wave(t, 0.18, 2), 0.055 * wave(t, -0.2));
    NECK.forEach((name, i) => p.add(name, LEAN[i]! + 0.045 * wave(t, 0.2 + 0.03 * i, 2) * (i < 3 ? 1 : -0.9)));
    p.gaze = [0.03 + 0.02 * wave(t, 0.36, 2), 0.02 * wave(t, 0.1), 0, 0.9];
    TAILS.forEach((name, i) => {
      p.add(name, 0.03 * wave(t, 0.12 + 0.06 * i, 2) - 0.012, (0.03 + 0.007 * i) * wave(t, 0.3 + 0.07 * i));
    });
    for (const side of ["L", "R"]) {
      p.add("Arm" + side, 0.3 + 0.1 * wave(t, 0.2, 2));
      p.add("Fore" + side, -0.35 + 0.12 * wave(t, 0.26, 2));
      p.add("Hand" + side, 0.3 + 0.12 * wave(t, 0.33, 2));
    }
    return p;
  },
});
