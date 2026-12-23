import { stride, strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { TAILS } from "../stand.ts";

const REACH_PER_LEG = 0.392;
const PLANTED = 0.7;

// Four beats: hind left, fore left, hind right, fore right.
const LANDS = [
  ["ThighL", 0],
  ["ArmL", 0.25],
  ["ThighR", 0.5],
  ["ArmR", 0.75],
] as const;

/** Sinks right after a foot lands and comes back slowly, twice per cycle. */
function settle(t: number, late: number): number {
  return -Math.cos(4 * Math.PI * (t - late)) - 0.3 * Math.cos(8 * Math.PI * (t - late));
}

export default defineMotion({
  name: { ja: "歩く", en: "Walk" },
  seconds: 1.6,
  loop: true,
  travel: strideLength(REACH_PER_LEG * createRig(creature.rig).leg, PLANTED),
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    for (const [name, lands] of LANDS) {
      const hind = name.startsWith("Thigh");
      const lift = (hind ? 0.128 : 0.144) * leg;
      const foot = stride(t - lands, REACH_PER_LEG * leg, PLANTED, lift, hind ? 0.5 : 0.42, hind ? 0.5 : 0.75, 0.5, 1);
      foot.out = -0.037 * leg;
      p.feet[name] = foot;
    }
    p.move = [0.04 * leg * wave(t, 0.09), (-0.04 + 0.018 * settle(t, 0.1)) * leg, 0.016 * leg * wave(t, 0.2, 2)];
    p.add("Hips", 0.012 * wave(t, 0.05, 2), -0.06 * wave(t, -0.2), -0.062 * wave(t, 0.07));
    p.add("Spine1", 0, 0.03 * wave(t, -0.15), 0.03 * wave(t, 0.1));
    p.add("Spine2", 0.008 * wave(t, 0.12, 2), 0.035 * wave(t, -0.05), 0.045 * wave(t, 0.2));
    p.add("Chest", 0.012 * wave(t, 0.2, 2), 0.035 * wave(t, 0.05), 0.05 * wave(t, 0.29));
    p.add("Neck1", 0.02 + 0.03 * wave(t, 0.28, 2), -0.03 * wave(t, 0.02), -0.02 * wave(t, 0.3));
    p.add("Neck2", 0.02 + 0.03 * wave(t, 0.32, 2), -0.03 * wave(t, 0.06));
    p.gaze = [0.045 * wave(t, 0.36, 2), 0.05 * wave(t, 0.1), 0.045 * wave(t, 0.32), 0.7];
    TAILS.forEach((name, i) => {
      p.add(name, 0.025 * wave(t, 0.12 + 0.05 * i, 2), (0.07 + 0.012 * i) * wave(t, 0.25 + 0.08 * i));
    });
    return p;
  },
});
