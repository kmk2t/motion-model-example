import { stride, strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { FOLDED, wings } from "../wings.ts";

/** Ratios of the leg length. */
const REACH = 0.36;
const LIFT = 0.2;
const PLANTED = 0.62;

export default defineMotion({
  name: { ja: "歩く", en: "Walk" },
  seconds: 0.66,
  loop: true,
  travel: strideLength(REACH * createRig(creature.rig).leg, PLANTED),
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    for (const [side, off] of [["L", 0.05], ["R", 0.55]] as const) {
      const step = stride(t - off, REACH * leg, PLANTED, LIFT * leg, 0.7, 0.8, 0.8);
      // A gull sets its feet close to the middle and turns them in a little.
      step.out = -0.06 * leg;
      step.yaw = -0.15;
      p.feet["Thigh" + side] = step;
    }
    // The weight rolls over whichever foot is down.
    const over = wave(t, 0.11);
    p.move = [0.07 * leg * over, leg * (-0.06 + 0.025 * wave(t, 0.24, 2)), 0];
    p.add("Hips", 0.03 * wave(t, 0.1, 2), 0.09 * wave(t, -0.2), 0.08 * over);
    p.add("Chest", 0, -0.08 * wave(t, -0.15), -0.04 * over);
    // The head goes forward with each step and waits for the body.
    const nod = wave(t, 0.2, 2);
    p.add("Neck1", 0.14 * nod, 0.04 * wave(t, -0.1));
    p.add("Neck2", -0.14 * nod);
    p.gaze = [0.05, 0, 0, 0.9];
    p.add("Tail1", -0.03 + 0.04 * wave(t, 0.3, 2), 0.1 * wave(t, 0.3));
    wings(p, FOLDED);
    return p;
  },
});
