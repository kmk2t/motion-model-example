import { defineMotion } from "../../../lib/motion.ts";
import { flow, Pose, wave } from "../../../lib/pose.ts";
import { aimArm, breathe } from "../arms.ts";
import { AZIMUTHS, LENGTHS } from "../shape.ts";

const open = (t: number) => flow(t, [[0, 1], [0.22, 0], [0.5, 0.08], [0.85, 0.85]], true);
const full = (t: number) => flow(t, [[0, 1], [0.24, 0], [0.45, 0.05], [0.9, 0.95]], true);
/** Each arm trails a little behind or ahead of the others, and opens wider or less. */
const LATE = [0, 0.05, 0.02, 0.07, 0.04, 0.01, 0.06, 0.03];
const SPREAD = [1.1, 0.85, 1.15, 0.9, 0.95, 1.2, 0.8, 1.05];
const surge = (t: number) => flow(t, [[0.05, -1], [0.5, 1]], true);

export default defineMotion({
  name: { ja: "水を噴いて泳ぐ", en: "Jet" },
  seconds: 2.2,
  loop: true,
  travel: 0.8,
  pose(t, rig) {
    const p = new Pose();
    p.move = [0, 0.26 + 0.02 * wave(t, 0.2), 0.05 * surge(t)];
    p.add("Body", -0.3 + 0.08 * wave(t, 0.3), Math.PI);
    p.add("Head", 0.15);
    p.add("Mantle1", -0.05 * full(t));
    p.add("Mantle2", -0.08 * full(t - 0.06));
    p.add("Siphon", 0, 0.5);
    breathe(p, 1.4 * full(t) - 0.2);
    AZIMUTHS.forEach((around, i) => {
      aimArm(
        p,
        rig,
        i,
        LENGTHS.map((_, k) => {
          const wide = (0.1 + 0.75 * open(t - 0.035 * k - LATE[i]!)) * SPREAD[i]! * [1.3, 1, 0.75, 0.5, 0.3, 0.2][k]!;
          const ripple = 0.05 * k * wave(t, 0.1 * k + LATE[i]! * 8);
          return [Math.PI + Math.atan(Math.sin(around) * wide) + ripple, Math.atan(Math.cos(around) * wide * 0.7) + ripple - 0.04];
        }),
      );
    });
    return p;
  },
});
