import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, smooth, track } from "../../../lib/pose.ts";
import { feelers } from "../legs.ts";

const SECONDS = 2.8;
const STEP = 0.1;
const STEP_LIFT = 0.16;
const TREMBLES_PER_SECOND = 13;

const MIDDLE = { outInLegs: 0.12, aheadInLegs: 0.08 };
const HIND = { outInLegs: 0.08, aheadInLegs: -0.08 };
const BRACING_STEPS = [
  { limb: "FemurML", ...MIDDLE, stepsOutAt: 0.04, stepsBackAt: 0.8 },
  { limb: "FemurHR", ...HIND, stepsOutAt: 0.04, stepsBackAt: 0.8 },
  { limb: "FemurMR", ...MIDDLE, stepsOutAt: 0.13, stepsBackAt: 0.88 },
  { limb: "FemurHL", ...HIND, stepsOutAt: 0.13, stepsBackAt: 0.88 },
];
const FRONT_LIFTS = 0.39;
const FRONT_LANDS = 0.53;

const arc = (u: number) => (u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0);

export default defineMotion({
  name: { ja: "角を持ち上げる", en: "Heave the horn" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;

    for (const { limb, outInLegs, aheadInLegs, stepsOutAt, stepsBackAt } of BRACING_STEPS) {
      const going = (t - stepsOutAt) / STEP;
      const coming = (t - stepsBackAt) / STEP;
      const wide = smooth(going) - smooth(coming);
      p.feet[limb] = new Foot(aheadInLegs * leg * wide, STEP_LIFT * leg * (arc(going) + arc(coming)), 0, 0, outInLegs * leg * wide);
    }
    const pawing = (t - FRONT_LIFTS) / (FRONT_LANDS - FRONT_LIFTS);
    for (const [side, late] of [["L", 0], ["R", 0.12]] as const) {
      const u = pawing - late;
      p.feet["FemurF" + side] = new Foot(0.12 * leg * arc(u), 0.24 * leg * arc(u));
    }

    const lift = flow(t, [[0, 0], [0.1, -0.3], [0.26, -0.6], [0.33, -0.6], [0.43, 1.15], [0.5, 0.9], [0.58, 1.05], [0.66, 0.97], [0.74, 1], [0.96, 0]]);
    const up = Math.max(0, lift);
    const down = Math.max(0, -lift);
    const strain = track(t, [[0.46, 0], [0.52, 1], [0.72, 1], [0.78, 0]]) * Math.sin(2 * Math.PI * TREMBLES_PER_SECOND * SECONDS * t);
    p.move = [0.006 * leg * strain, leg * (0.13 * up - 0.1 * down), leg * (-0.12 * up + 0.1 * down)];
    p.add("Hips", -0.24 * up + 0.06 * down, 0, 0.012 * strain);
    p.add("Chest", -0.16 * up + 0.06 * down);
    p.add("Head", -0.55 * up + 0.2 * down + 0.025 * strain);
    const toss = track(t, [[0.58, 0], [0.62, 1], [0.68, -0.8], [0.74, 0]]);
    p.add("Head", 0, 0.14 * toss, 0.1 * toss);
    feelers(p, t, 3);
    return p;
  },
});
