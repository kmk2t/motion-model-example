import { stride, strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { ears, HANGING, trunk } from "../parts.ts";

const REACH_PER_LEG = 0.27;
const PLANTED = 0.72;

// One foot at a time, each hind foot followed by the fore foot of the same side.
const LANDS = [
  ["ThighL", 0],
  ["ArmL", 0.25],
  ["ThighR", 0.5],
  ["ArmR", 0.75],
] as const;

export default defineMotion({
  name: { ja: "歩く", en: "Walk" },
  seconds: 2,
  loop: true,
  travel: strideLength(REACH_PER_LEG * createRig(creature.rig).leg, PLANTED),
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    for (const [name, lands] of LANDS) {
      // Columns of legs: they barely fold, and the round feet roll little.
      p.feet[name] = stride(t - lands, REACH_PER_LEG * leg, PLANTED, 0.08 * leg, 0.35, 0.45, 0.7, 1);
    }
    p.move = [0.04 * leg * wave(t, 0.1), (-0.048 + 0.012 * wave(t, 0.05, 2)) * leg, 0];
    p.add("Hips", 0.01 * wave(t, 0.05, 2), -0.05 * wave(t, -0.2), -0.05 * wave(t, 0.07));
    p.add("Chest", 0.012 * wave(t, 0.2, 2), 0.04 * wave(t, 0.05), 0.04 * wave(t, 0.29));
    p.add("Head", 0.05 * wave(t, 0.3, 2), 0.06 * wave(t, 0.15));
    // The trunk swings like a weight, each part later than the one above.
    trunk(
      p,
      rig,
      HANGING.map((up, i) => up + (0.03 + 0.04 * i) * wave(t, 0.1 * i, 2)),
      (i) => (0.05 + 0.07 * i) * wave(t, 0.3 + 0.07 * i),
    );
    ears(p, 0.2 + 0.18 * wave(t, 0.4, 2));
    ["Tail1", "Tail2", "Tail3"].forEach((name, i) => p.add(name, -0.05, 0, (0.08 + 0.06 * i) * wave(t, 0.2 + 0.1 * i)));
    return p;
  },
});
