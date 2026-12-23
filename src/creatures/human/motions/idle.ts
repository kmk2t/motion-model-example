import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { SIDES, SINK_PER_LEG } from "../body.ts";

export default defineMotion({
  name: { ja: "待つ", en: "Idle" },
  seconds: 8,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    const sway = wave(t);
    const breath = wave(t, 0, 2);
    p.move = [0.04 * leg * sway, (-SINK_PER_LEG - 0.004 * (1 - sway * sway)) * leg, 0];
    p.add("Hips", 0, 0, -0.035 * sway);
    p.add("Spine1", -0.012 * breath, 0, 0.025 * sway);
    p.add("Chest", -0.028 * breath, 0, 0.015 * sway);
    p.add("Neck1", 0.015 * breath);
    p.add("Head", 0.04 * wave(t, 0.2, 2), 0.22 * wave(t, 0.15), 0.03 * wave(t, 0.4));
    for (const [side, sign] of SIDES) {
      p.add("Arm" + side, 0.03 * wave(t, 0.1), 0, -0.02 * sign * (1 + breath));
      p.add("Fore" + side, -0.12 - 0.03 * wave(t, 0.15, 2));
    }
    return p;
  },
});
