import { stride, strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { mouth, TAILS } from "../stand.ts";

const REACH_PER_LEG = 0.417;
const PLANTED = 0.34;

// A charge: the hind pair pushes, then the fore pair catches.
const LANDS = [
  ["ThighL", 0],
  ["ThighR", 0.13],
  ["ArmL", 0.47],
  ["ArmR", 0.61],
] as const;

/** Shifts the whole cycle so that the feet skate the least while the walk and the run mix. */
const LATE = 0.35;

export default defineMotion({
  name: { ja: "走る", en: "Run" },
  seconds: 0.6,
  loop: true,
  travel: strideLength(REACH_PER_LEG * createRig(creature.rig).leg, PLANTED),
  pose(phase, rig) {
    const t = phase - LATE;
    const p = new Pose();
    const leg = rig.leg;
    for (const [name, lands] of LANDS) {
      const hind = name.startsWith("Thigh");
      const lift = (hind ? 0.224 : 0.213) * leg;
      const foot = stride(t - lands, REACH_PER_LEG * leg, PLANTED, lift, 0.7, hind ? 0.8 : 1.1, 0.7, 1);
      foot.out = -0.053 * leg;
      p.feet[name] = foot;
    }
    p.move = [
      0,
      (-0.069 + 0.04 * wave(t, 0.62) + 0.016 * wave(t, 0.1, 2)) * leg,
      0.027 * leg * wave(t, 0.3),
    ];
    const rock = wave(t, 0.36);
    p.add("Hips", 0.03 + 0.085 * rock, 0.02 * wave(t, 0.1), 0.03 * wave(t));
    p.add("Spine1", -0.035 * wave(t, 0.3));
    p.add("Spine2", -0.035 * wave(t, 0.34));
    p.add("Chest", -0.02 * wave(t, 0.4), 0, -0.02 * wave(t, 0.05));
    p.add("Neck1", 0.13 - 0.04 * wave(t, 0.4));
    p.add("Neck2", 0.12 - 0.03 * wave(t, 0.45));
    p.gaze = [0.36 + 0.06 * wave(t, 0.5), 0.03 * wave(t, 0.2), 0.03 * wave(t, 0.1), 0.8];
    TAILS.forEach((name, i) => {
      p.add(name, -0.07 - 0.075 * wave(t, 0.36 + 0.07 * i), 0.04 * wave(t, 0.2 + 0.08 * i));
    });
    mouth(p, 0.35);
    return p;
  },
});
