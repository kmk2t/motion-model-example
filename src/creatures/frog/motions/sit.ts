import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, track, wave } from "../../../lib/pose.ts";
import { SIDES } from "../legs.ts";

const BEATS_PER_BREATH = 6;

export default defineMotion({
  name: { ja: "座って息をする", en: "Sit and breathe" },
  seconds: 3.6,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    for (const [side] of SIDES) {
      p.feet["Thigh" + side] = new Foot();
      p.feet["Arm" + side] = new Foot();
    }
    const breath = wave(t);
    const beat = 0.5 + 0.5 * wave(t, 0, BEATS_PER_BREATH);
    const look = track(t, [[0.3, 0], [0.38, 1], [0.58, 1], [0.68, 0]]);
    p.move = [0, leg * 0.03 * breath, -leg * 0.012 * breath];
    p.add("Hips", -0.035 * breath);
    p.add("Spine1", 0.05 * breath);
    p.add("Chest", -0.03 * breath);
    p.add("Head", -0.03 * breath - 0.05 * look, 0.22 * look, 0.05 * look);
    p.add("Throat", -0.06 - 0.26 * beat);
    const blink = flow(t, [[0, 0], [0.74, 0], [0.78, 1], [0.84, 0]], true);
    for (const [side] of SIDES) p.add("Eye" + side, 0.34 * blink);
    return p;
  },
});
