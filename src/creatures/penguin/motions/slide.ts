import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, wave } from "../../../lib/pose.ts";
import { swing } from "../../../lib/quadruped.ts";

const BELLY_PITCH = 1.5;
/** The strokes of the flippers: a quick push back and down, a slow reach forward. */
const PUSH = [[0, 1], [0.3, -1]] as const;
/** Turns of the heel and the toes that lay the foot flat behind the body, sole up. */
const HEEL_BACK = 2.35;
const TOES_BACK = 2.45;

export default defineMotion({
  name: { ja: "腹ばいで滑る", en: "Belly slide" },
  seconds: 1.2,
  loop: true,
  travel: 1.3,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    const stroke = flow(t, PUSH, true);
    const strokeLate = flow(t - 0.06, PUSH, true);
    // Each push shoots the body forward and lifts the chest a little.
    const surge = swing(t, 0.36);
    p.move = [0.04 * leg * wave(t), leg * (-0.14 + 0.03 * surge), 0.22 * leg * surge];
    p.add("Hips", BELLY_PITCH - 0.03 * swing(t, 0.3), 0.05 * wave(t, 0.1), 0.07 * wave(t, 0.2));
    p.add("Spine1", -0.03 * swing(t, 0.34));
    p.add("Chest", -0.07 - 0.04 * swing(t, 0.36), 0, -0.04 * wave(t, 0.25));
    p.add("Neck1", -0.34 - 0.06 * swing(t, 0.4), -0.04 * wave(t, 0.15));
    p.gaze = [-0.04 + 0.05 * swing(t, 0.44), 0.05 * wave(t, 0.3), 0, 1];
    p.add("Tail1", -0.25 + 0.06 * swing(t, 0.45), 0.14 * wave(t, 0.4));
    for (const [side, sign] of [["L", 1], ["R", -1]] as const) {
      p.add("Arm" + side, -0.06 - 0.46 * stroke, 0, -sign * (0.46 + 0.16 * swing(t, 0.75)));
      p.add("Fore" + side, 0, 0, -sign * (0.1 * swing(t, 0.8) + 0.08 * strokeLate));
      // The legs trail flat behind with the soles up and paddle in turn.
      const kick = sign * wave(t, 0.05);
      const late = sign * wave(t, 0.12);
      const foot = new Foot(-1.46 * leg + p.move[2], (0.68 + 0.06 * kick) * leg, HEEL_BACK + 0.1 * kick, TOES_BACK + 0.2 * late, -0.05 * leg);
      foot.yaw = -0.1;
      p.feet["Thigh" + side] = foot;
    }
    return p;
  },
});
