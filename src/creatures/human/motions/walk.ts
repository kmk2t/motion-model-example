import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import { type Gait, lean, path, SIDES, stand, step } from "../body.ts";
import creature from "../creature.ts";

const GAIT: Gait = {
  planted: 0.62,
  travel: 1.65,
  ahead: 0.4,
  lift: 0.03,
  peak: 0.55,
  // Heel strike, flat foot, heel off, then the foot hangs and the toes come up for the next strike.
  heel: [[0, -0.38], [0.09, 0], [0.36, 0], [0.5, 0.42], [0.62, 0.95], [0.7, 1.1], [0.84, 0.15], [0.94, -0.38]],
  toes: [[0, -0.5], [0.09, 0], [0.57, 0], [0.66, 0.8], [0.72, 1], [0.84, 0.1], [0.94, -0.5]],
};
/** Least bend of the knee (rad) over the cycle of its foot: it gives on landing and is almost straight in mid stance. */
const KNEE = [[0, 0.16], [0.11, 0.36], [0.32, 0.14], [0.5, 0.1], [0.62, 0.05], [0.95, 0.05]] as const;

export default defineMotion({
  name: { ja: "歩く", en: "Walk" },
  seconds: 1.05,
  loop: true,
  travel: GAIT.travel * createRig(creature.rig).leg,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    for (const [side, sign] of SIDES) {
      const foot = step(t + (sign > 0 ? 0 : 0.5), GAIT, rig);
      foot.out = -0.035 * leg;
      foot.yaw = 0.1;
      p.feet["Thigh" + side] = foot;
    }
    // 1 when the left foot is in front, -1 when the right one is.
    const step1 = Math.cos(2 * Math.PI * t);
    // The hips move over the standing leg, drop on the side of the swinging one and turn with the stride.
    p.move = [0.026 * leg * wave(t, 0.05), 0, 0];
    lean(p, 0.05);
    p.add("Hips", 0, -0.09 * step1, -0.055 * wave(t, 0.03));
    p.add("Spine1", 0, 0.08 * step1, 0.035 * wave(t, 0.05));
    p.add("Chest", 0.012 * wave(t, 0.1, 2), 0.08 * step1, 0.025 * wave(t, 0.07));
    p.gaze = [0.02 * wave(t, 0.2, 2), 0, 0, 0.85];
    stand(p, rig, { L: path(t, KNEE, true), R: path(t + 0.5, KNEE, true) });
    for (const [side, sign] of SIDES) {
      // The arm swings against the leg of its side, a little late, and bends as it comes forward.
      const back = sign * Math.cos(2 * Math.PI * (t - 0.03));
      const front = (1 - back) / 2;
      p.add("Arm" + side, 0.1 + 0.34 * back, 0, -0.05 * sign);
      p.add("Fore" + side, -0.2 - 0.45 * front * front);
      p.add("Hand" + side, -0.15 - 0.15 * front);
    }
    return p;
  },
});
