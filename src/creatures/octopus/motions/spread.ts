import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { aimArm, breathe, home, reachArm } from "../arms.ts";
import { AZIMUTHS, HEIGHTS, LENGTHS } from "../shape.ts";

const RAISED = [0.5, 0.85, 1.05, 1.0, 0.8, 0.5];
/** The arms on the ground shift their grip one after another. */
const SHIFT = 0.035;
const SHIFT_LIFT = 0.03;
const SHIFT_PHASES: Record<number, number> = { 2: 0, 3: 0.5, 6: 0.25, 7: 0.75 };

export default defineMotion({
  name: { ja: "腕を広げて構える", en: "Spread the arms" },
  seconds: 3.6,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    p.move = [0.02 * wave(t), 0.045 + 0.012 * wave(t, 0, 2), -0.02 + 0.008 * wave(t, 0.2)];
    p.add("Body", -0.18 + 0.04 * wave(t, 0.1, 2), 0.12 * wave(t, 0.25), 0.07 * wave(t));
    p.add("Head", -0.05);
    p.add("Mantle1", 0.45 + 0.06 * wave(t, 0.1, 2));
    p.add("Mantle2", 0.25 + 0.08 * wave(t, 0.2, 2));
    p.add("Siphon", 0.1 * wave(t, 0.1, 2), 0.25 * wave(t, 0.05, 2));
    breathe(p, 0.6 + 0.4 * wave(t, 0, 2));
    AZIMUTHS.forEach((around, i) => {
      const phase = SHIFT_PHASES[i];
      if (phase !== undefined) {
        const [left, forward] = home(i, 0.22);
        const along = SHIFT * wave(t, phase);
        const lifted = Math.max(0, wave(t, phase - 0.25)) ** 2;
        reachArm(
          p,
          rig,
          i,
          [left + along * Math.cos(around), HEIGHTS[4] + SHIFT_LIFT * lifted, forward - along * Math.sin(around)],
          Math.sign(around) * (0.3 + 0.5 * lifted + 0.1 * wave(t, i / 8)),
        );
        return;
      }
      aimArm(
        p,
        rig,
        i,
        LENGTHS.map((_, k) => {
          const late = 0.09 * k + i * 0.13;
          return [around * 1.15 + 0.09 * k * wave(t, late), RAISED[k]! + (0.05 + 0.06 * k) * wave(t, late + 0.2)];
        }),
      );
    });
    return p;
  },
});
