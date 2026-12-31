import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, track, wave } from "../../../lib/pose.ts";
import { aimLeg, PAIRS, SIDES } from "../legs.ts";

export default defineMotion({
  name: { ja: "前脚を上げて威嚇する", en: "Threat display" },
  seconds: 2.6,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    const up = track(t, [[0.06, 0], [0.3, 1], [0.76, 1], [0.94, 0]]);
    const shake = up * wave(t, 0, 6);
    p.move = [0, leg * 0.1 * up, -leg * 0.14 * up];
    p.add("Hips", -0.42 * up, 0.05 * shake);
    p.add("Abdomen1", 0.3 * up + 0.06 * shake);
    for (const [side, sign] of SIDES) {
      for (const pair of PAIRS) p.feet[`Femur${pair}${side}`] = new Foot();
      p.add("Fang" + side, -0.7 * up, 0, -sign * 0.45 * up);
      p.add("Palp" + side, -0.9 * up + 0.3 * sign * shake);
    }
    for (const [side, sign] of SIDES) {
      const wobble = 0.12 * sign * shake;
      for (const [pair, lift, around] of [[1, 1.3, 0.3], [2, 0.85, 1.15]] as const) {
        const name = `Femur${pair}${side}`;
        const raised = pair === 1 ? up : up * track(t, [[0.12, 0], [0.34, 1]]);
        p.feet[name] = new Foot(0, leg * 0.3 * raised);
        p.loose[name] = raised;
        aimLeg(p, rig, pair, side, [[around, lift + wobble], [around * 0.8, lift - 0.35 + wobble], [around * 0.7, lift - 0.8]]);
      }
    }
    return p;
  },
});
