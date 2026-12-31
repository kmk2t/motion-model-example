import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, wave } from "../../../lib/pose.ts";

/** How far the body tips forward to lie on the belly (rad). */
const FLAT = 1.5;

export default defineMotion({
  name: { ja: "腹ばいで滑る", en: "Belly slide" },
  seconds: 1.1,
  loop: true,
  travel: 1.1,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    p.move = [0, -0.25 * leg + 0.04 * leg * wave(t, 0, 2), 0];
    p.add("Hips", FLAT + 0.035 * wave(t, 0.1, 2), 0.05 * wave(t), 0.08 * wave(t, 0.25));
    p.add("Neck1", -0.2);
    p.gaze = [-0.05 + 0.04 * wave(t, 0.2, 2), 0, 0, 1];
    p.add("Tail1", -0.1);
    for (const [side, sign] of [["L", 1], ["R", -1]] as const) {
      // Both flippers paddle back together.
      p.add("Arm" + side, 0.25 + 0.55 * wave(t), 0, -sign * (0.75 + 0.3 * wave(t, 0.25)));
      // The feet trail behind, soles up, and kick in turn.
      const kick = sign * wave(t);
      p.feet["Thigh" + side] = new Foot((-0.85 + 0.08 * kick) * leg, (0.95 + 0.05 * kick) * leg, 1.2, 2.5);
    }
    return p;
  },
});
