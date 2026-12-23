import { strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { runningStep, move, NECK, NECK_REACH, legScale, TAIL_ARCH, TAILS } from "../shared.ts";

const REACH = 1.19;
const PLANTED = 0.38;
/** Lands this late in the cycle, so mid-stance meets that of the walk and a mix of the two does not skate. */
const LATE = 0.1175;

export default defineMotion({
  name: { ja: "走る", en: "Run" },
  seconds: 0.85,
  loop: true,
  travel: strideLength(REACH * legScale(createRig(creature.rig)), PLANTED),
  pose(phase, rig) {
    const t = phase - LATE;
    const p = new Pose();
    for (const [side, off] of [["L", 0], ["R", 0.5]] as const) {
      const foot = runningStep(rig, t + off, REACH, PLANTED, 0.36);
      foot.out = -0.18 * legScale(rig);
      p.feet["Thigh" + side] = foot;
    }
    move(p, rig, 0, 0.09 * wave(t), -0.31 - 0.18 * Math.cos(4 * Math.PI * (t - 0.2)));
    p.add("Hips", 0.2 + 0.075 * wave(t, 0.1, 2), -0.13 * wave(t, -0.25), -0.06 * wave(t));
    p.add("Spine1", -0.03 - 0.035 * wave(t, 0.15, 2), 0.075 * wave(t, -0.22), 0.035 * wave(t, 0.03));
    p.add("Chest", -0.03 - 0.035 * wave(t, 0.2, 2), 0.07 * wave(t, -0.2), 0.025 * wave(t, 0.05));
    NECK.forEach((name, i) => p.add(name, NECK_REACH[i]! + 0.036 * wave(t, 0.22 + 0.02 * i, 2), -0.006 * wave(t, -0.2)));
    p.gaze = [-0.03 + 0.06 * wave(t, 0.38, 2), 0.04 * wave(t, 0.1), 0.03 * wave(t, 0.05), 0.8];
    TAILS.forEach((name, i) => {
      p.add(name, TAIL_ARCH[i]! * 0.5 + 0.03 * wave(t, 0.15 + 0.05 * i, 2), (0.035 + 0.006 * i) * wave(t, 0.3 + 0.06 * i));
    });
    for (const side of ["L", "R"]) {
      p.add("Arm" + side, 0.12 + 0.14 * wave(t, 0.2, 2));
      p.add("Fore" + side, -0.2 + 0.16 * wave(t, 0.26, 2));
    }
    return p;
  },
});
