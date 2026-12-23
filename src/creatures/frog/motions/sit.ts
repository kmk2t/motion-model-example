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
    const beat = wave(t, 0, BEATS_PER_BREATH);
    p.move = [0, leg * 0.012 * breath, 0];
    p.add("Hips", -0.02 * breath);
    p.add("Spine1", 0.03 * breath);
    p.add("Head", -0.02 * breath + 0.025 * track(t, [[0.55, 0], [0.62, -1], [0.72, 0]]));
    p.add("Throat", 0.2 + 0.28 * beat);
    const blink = flow(t, [[0, 0], [0.74, 0], [0.78, 1], [0.84, 0]], true);
    for (const [side, sign] of SIDES) p.add("Eye" + side, 0.2 * blink, 0, sign * 0.6 * blink);
    return p;
  },
});
