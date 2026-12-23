import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import { type Gait, lean, path, SIDES, step } from "../body.ts";
import creature from "../creature.ts";

const GAIT: Gait = {
  planted: 0.36,
  travel: 2.6,
  ahead: 0.26,
  lift: 0.2,
  peak: 0.4,
  // Lands almost flat, pushes off the toes, then the heel kicks up behind.
  heel: [[0, -0.12], [0.05, 0], [0.14, 0], [0.36, 1], [0.5, 1.55], [0.76, 0.45], [0.92, -0.12]],
  toes: [[0, -0.2], [0.05, 0], [0.3, 0], [0.38, 0.85], [0.5, 1.5], [0.76, 0.45], [0.92, -0.2]],
};
/**
 * Height of the hips per leg over one step (half a cycle): they sink while the
 * leg carries the weight and rise only a little while both feet are in the air.
 */
const HEIGHT = [[0, -0.05], [0.36, -0.1], [0.72, -0.05], [0.86, -0.038]] as const;

export default defineMotion({
  name: { ja: "走る", en: "Run" },
  seconds: 0.7,
  loop: true,
  travel: GAIT.travel * createRig(creature.rig).leg,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    for (const [side, sign] of SIDES) {
      const foot = step(t + (sign > 0 ? 0 : 0.5), GAIT, rig);
      foot.out = -0.06 * leg;
      foot.yaw = 0.06;
      p.feet["Thigh" + side] = foot;
    }
    // 1 when the left foot is in front, -1 when the right one is.
    const step1 = Math.cos(2 * Math.PI * (t - 0.02));
    p.move = [0.015 * leg * wave(t, 0.05), path(t * 2, HEIGHT, true) * leg, 0];
    lean(p, 0.17);
    p.add("Hips", 0, -0.14 * step1, -0.04 * wave(t, 0.03));
    p.add("Spine1", 0, 0.12 * step1, 0.03 * wave(t, 0.05));
    p.add("Chest", 0.02 * wave(t, 0.1, 2), 0.12 * step1, 0.01 * wave(t, 0.05));
    p.gaze = [0.05, 0, 0, 0.85];
    for (const [side, sign] of SIDES) {
      // The bent arm swings from the shoulder; the elbow opens behind and closes in front.
      const back = sign * Math.cos(2 * Math.PI * (t - 0.04));
      p.add("Arm" + side, 0.25 + 0.55 * back, 0, -0.12 * sign);
      p.add("Fore" + side, -1.55 + 0.2 * back, -0.3 * sign);
      p.add("Hand" + side, -0.5);
    }
    return p;
  },
});
