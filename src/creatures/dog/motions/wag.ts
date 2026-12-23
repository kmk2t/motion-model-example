import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { ears, stand, tail } from "../common.ts";

const WAGS = 3;

export default defineMotion({
  name: { ja: "尾を振る", en: "Wag" },
  seconds: 1,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    stand(p);
    // The hips are dragged along by the tail, a little behind it and the other way.
    const sway = wave(t, 0.14 / WAGS, WAGS);
    const pant = wave(t, 0, 2 * WAGS);
    p.move = [-0.045 * rig.leg * sway, rig.leg * (-0.045 + 0.006 * pant), 0];
    p.add("Hips", 0.02, 0.1 * sway, -0.05 * sway);
    p.add("Spine1", 0, -0.06 * sway, 0.02 * sway);
    p.add("Spine2", 0, -0.04 * sway, 0.02 * sway);
    p.add("Chest", -0.02 - 0.008 * pant, -0.02 * sway, 0.01 * sway);
    p.add("Neck1", -0.06, 0.02 * wave(t, 0.3 / WAGS, WAGS));
    p.gaze = [-0.1 + 0.02 * pant, 0.03 * wave(t, 0.4 / WAGS, WAGS), 0.06 * wave(t, 0.1), 0.85];
    p.add("Jaw", 0.26 + 0.05 * pant);
    tail(
      p,
      (i) => 0.08 - 0.03 * i,
      (i) => (0.3 + 0.1 * i) * wave(t, (0.08 * i) / WAGS, WAGS),
    );
    const bounce = wave(t, 0.25 / WAGS, WAGS);
    ears(p, -0.12, 0.12 + 0.04 * pant, -0.1 + 0.05 * bounce, 0.05 * bounce);
    return p;
  },
});
