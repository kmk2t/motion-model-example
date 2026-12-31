import { stride, strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, wave } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";

// Diagonal pairs land together.
const LANDS = [["ThighL", 0], ["ArmR", 0], ["ThighR", 0.5], ["ArmL", 0.5]] as const;
const REACH = 0.24;
const PLANTED = 0.6;
const LIFT = 0.16;

export default defineMotion({
  name: { ja: "くねって歩く", en: "Sprawling walk" },
  seconds: 0.9,
  loop: true,
  travel: strideLength(REACH * createRig(creature.rig).leg, PLANTED),
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    for (const [name, lands] of LANDS) {
      const step = stride(t - lands, REACH * leg, PLANTED, LIFT * leg, 0, 0, 0);
      p.feet[name] = new Foot(step.ahead, step.high);
    }
    // 1 while the left hip is forward: the hips and shoulders turn against each other.
    const bend = Math.cos(2 * Math.PI * t);
    p.move = [0.05 * leg * wave(t, 0.1), 0, 0];
    p.add("Hips", 0, -0.26 * bend);
    p.add("Spine1", 0, 0.24 * bend);
    p.add("Chest", 0, 0.28 * bend);
    p.add("Neck1", 0, -0.14 * bend);
    p.gaze = [0, 0.05 * wave(t, 0.1), 0, 0.85];
    for (let i = 1; i <= 5; i++) p.add("Tail" + i, 0, 0.26 * wave(t, 0.12 * i - 0.1));
    return p;
  },
});
