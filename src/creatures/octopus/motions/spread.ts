import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { aimArm, breathe, home, reachArm } from "../arms.ts";
import { AZIMUTHS, HEIGHTS, LENGTHS } from "../shape.ts";

const RAISED = [0.55, 0.95, 1.15, 1.05, 0.55, -0.35];

export default defineMotion({
  name: { ja: "腕を広げて構える", en: "Spread the arms" },
  seconds: 3.6,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    p.move = [0.012 * wave(t), 0.045 + 0.008 * wave(t, 0, 2), -0.02];
    p.add("Body", -0.18 + 0.03 * wave(t, 0.1, 2), 0.1 * wave(t, 0.25), 0.05 * wave(t));
    p.add("Head", -0.05);
    p.add("Mantle1", 0.45 + 0.06 * wave(t, 0.1, 2));
    p.add("Mantle2", 0.25 + 0.08 * wave(t, 0.2, 2));
    breathe(p, 0.6 + 0.4 * wave(t, 0, 2));
    AZIMUTHS.forEach((around, i) => {
      if (Math.abs(around) > Math.PI / 2) {
        const [left, forward] = home(i, 0.22);
        reachArm(p, rig, i, [left, HEIGHTS[4], forward], Math.sign(around) * (0.35 + 0.1 * wave(t, i / 8)));
        return;
      }
      aimArm(
        p,
        rig,
        i,
        LENGTHS.map((_, k) => {
          const late = 0.09 * k + i * 0.13;
          return [around * 1.15 + 0.09 * k * wave(t, late), RAISED[k]! + (0.05 + 0.07 * k) * wave(t, late + 0.2)];
        }),
      );
    });
    return p;
  },
});
