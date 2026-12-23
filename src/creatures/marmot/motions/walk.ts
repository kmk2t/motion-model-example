import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { type Gait, steps, tail, travelOf } from "../parts.ts";

/** Each hind foot is followed by the front foot of the same side. */
const GAIT: Gait = {
  lands: { ThighL: 0.05, ArmL: 0.3, ThighR: 0.55, ArmR: 0.8 },
  planted: 0.62,
  reach: 0.27,
  lift: 0.16,
  push: 0.55,
  tuck: 0.35,
};

/** Starts the cycle where the paws clear the ground best while the walk mixes into the run. */
const PHASE = 0.15;

export default defineMotion({
  name: { ja: "歩く", en: "Walk" },
  seconds: 0.56,
  loop: true,
  travel: travelOf(GAIT),
  pose(cycle, rig) {
    const t = cycle + PHASE;
    const p = new Pose();
    steps(p, rig, t, GAIT);
    // A waddle: the heavy rump swings over the hind foot that carries it.
    const over = wave(t, 0.11);
    p.move = [0.08 * rig.leg * over, rig.leg * (-0.05 + 0.022 * wave(t, 0.24, 2)), 0];
    p.add("Hips", 0.02 * wave(t, 0.1, 2), 0.1 * wave(t, -0.2), 0.1 * over);
    p.add("Spine1", 0, -0.07 * wave(t, -0.17), -0.04 * over);
    p.add("Spine2", 0, -0.07 * wave(t, -0.13), -0.06 * over);
    p.add("Chest", -0.03 * wave(t, 0.15, 2), 0.02 * wave(t, -0.1), -0.04 * wave(t, 0.36));
    p.add("Neck1", 0.05 + 0.035 * wave(t, 0.2, 2), 0.03 * wave(t, 0.1));
    p.gaze = [0.06 + 0.02 * wave(t, 0.25, 2), 0, 0, 0.85];
    tail(p, -0.02 + 0.04 * wave(t, 0.25, 2), (i) => 0.1 * wave(t, 0.3 + 0.1 * i));
    return p;
  },
});
