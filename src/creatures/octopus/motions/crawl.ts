import { stride, strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { breathe, home, reachArm } from "../arms.ts";
import { HEIGHTS, isLeft } from "../shape.ts";

const REACH = 0.055;
const PLANTED = 0.66;
const LIFT = 0.06;
const PHASES = [0, 0.5, 0.25, 0.75, 0.625, 0.125, 0.875, 0.375];
const OUT = [0.19, 0.2, 0.2, 0.19];

export default defineMotion({
  name: { ja: "腕ではう", en: "Crawl" },
  seconds: 3.2,
  loop: true,
  travel: strideLength(REACH, PLANTED),
  pose(t, rig) {
    const p = new Pose();
    p.move = [0.012 * wave(t, 0.1), 0.01 + 0.008 * wave(t, 0, 2), 0.01 * wave(t, 0.3, 2)];
    p.add("Body", 0.05 * wave(t, 0.2, 2), 0.08 * wave(t, 0.35), 0.06 * wave(t));
    p.add("Head", 0.06 * wave(t, 0.3, 2), -0.05 * wave(t, 0.4));
    p.add("Mantle1", 0.08 * wave(t, 0.15, 2), -0.1 * wave(t, 0.5));
    p.add("Mantle2", 0.1 * wave(t, 0.28, 2), -0.12 * wave(t, 0.62));
    breathe(p, 0.5 + 0.5 * wave(t, 0, 2));
    PHASES.forEach((phase, i) => {
      const step = stride(t - phase, REACH, PLANTED, LIFT, 0, 0, 0);
      const [left, forward] = home(i, OUT[i % 4]!);
      const side = isLeft(i) ? 1 : -1;
      reachArm(p, rig, i, [left, HEIGHTS[4] + step.high, forward + step.ahead], side * (0.25 + 0.75 * (step.high / LIFT) + 0.15 * wave(t, phase)));
    });
    return p;
  },
});
