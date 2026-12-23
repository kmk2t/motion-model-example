import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, wave } from "../../../lib/pose.ts";
import { aimLeg, FORE, HIND, SIDES } from "../legs.ts";

const KEYS = [0, 0.35, 0.52, 0.66, 0.85] as const;
const cycle = (values: readonly number[]) => (t: number) => flow(t, KEYS.map((at, i) => [at, values[i]!] as const), true);

const thighOut = cycle([2.85, 0.7, 1.7, 2.65, 2.88]);
const shinOut = cycle([3.05, 2.9, 1.9, 2.95, 3.05]);
const footOut = cycle([3.05, 1.2, 1.5, 3, 3.1]);
const toesOut = cycle([3.05, 0.9, 1.4, 3, 3.1]);
const surge = cycle([0.2, -1, -0.1, 1, 0.8]);

export default defineMotion({
  name: { ja: "足でかいて泳ぐ", en: "Swim" },
  seconds: 1.8,
  loop: true,
  travel: 0.5,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    const high = 1.1 * leg;
    p.move = [0, high + 0.05 * leg * wave(t, 0.2), 0.12 * leg * surge(t)];
    p.add("Hips", 0.25 + 0.06 * wave(t, 0.45));
    p.add("Spine1", 0.04);
    p.add("Head", -0.12 - 0.05 * wave(t, 0.5));
    p.add("Throat", 0.15);
    for (const [side] of SIDES) {
      p.feet["Thigh" + side] = new Foot(0, high);
      p.feet["Arm" + side] = new Foot(0, high);
      p.loose["Thigh" + side] = 1;
      p.loose["Arm" + side] = 1;
      aimLeg(p, rig, HIND, side, [
        [thighOut(t), -0.12],
        [shinOut(t), -0.1],
        [footOut(t), -0.15],
        [toesOut(t), -0.1],
      ]);
      const paddle = wave(t, 0.15);
      aimLeg(p, rig, FORE, side, [
        [2.45 + 0.35 * paddle, -0.45],
        [1.75 + 0.4 * paddle, -0.4],
        [2.0 + 0.4 * paddle, -0.3],
      ]);
    }
    return p;
  },
});
