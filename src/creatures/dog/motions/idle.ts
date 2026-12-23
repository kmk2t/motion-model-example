import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { bump, ears, stand, tail } from "../common.ts";

export default defineMotion({
  name: { ja: "待つ", en: "Idle" },
  seconds: 6,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    stand(p);
    const breath = wave(t, 0, 3);
    // The weight drifts from one side to the other.
    const lean = wave(t, 0.1);
    p.move = [0.02 * rig.leg * lean, rig.leg * (-0.03 + 0.005 * breath), 0];
    p.add("Hips", 0, 0, 0.02 * lean);
    p.add("Spine1", 0.01 * breath);
    p.add("Spine2", -0.012 * breath, 0, -0.01 * lean);
    p.add("Chest", -0.012 * breath, 0, -0.01 * lean);
    p.add("Neck1", 0.03 * wave(t, 0.1, 3));
    // It looks to one side, then to the other, and cocks its head at something.
    const tilt = bump(t, 0.36, 0.12);
    p.gaze = [0.04 + 0.06 * wave(t, 0.3) - 0.08 * tilt, 0.38 * wave(t, 0.05), 0.3 * tilt, 0.85];
    p.add("Jaw", 0.05 + 0.03 * breath);
    tail(
      p,
      (i) => -0.12 + 0.03 * wave(t, 0.1 * i, 2),
      (i) => (0.12 + 0.05 * i) * wave(t, 0.03 * i, 4),
    );
    // One ear flicks, and both lift when the head is cocked.
    const flick = bump(t, 0.72, 0.02) - 0.6 * bump(t, 0.75, 0.02);
    ears(p, -0.1 * tilt, 0.25 * tilt, -0.1 * tilt, 0.1 * tilt);
    p.add("EarL", 0.3 * flick, 0, -0.35 * flick);
    return p;
  },
});
