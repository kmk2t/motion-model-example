import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, wave } from "../../../lib/pose.ts";
import { aimLeg, FORE, HIND, SIDES } from "../legs.ts";

/** Stretched and gliding, legs drawn up, half way through the kick, stretched, gliding. */
const KEYS = [0, 0.35, 0.52, 0.66, 0.85] as const;
const cycle = (values: readonly number[]) => (t: number) => flow(t, KEYS.map((at, i) => [at, values[i]!] as const), true);
const aim = (out: readonly number[], up: readonly number[]) => {
  const [o, u] = [cycle(out), cycle(up)];
  return (t: number) => [o(t), u(t)] as const;
};

const thigh = aim([2.85, 0.7, 1.7, 2.65, 2.88], [-0.12, -0.5, -0.3, -0.08, -0.12]);
const shin = aim([3.05, 2.9, 1.9, 2.95, 3.05], [-0.1, 0.3, 0, -0.14, -0.1]);
const foot = aim([3.05, 1.2, 1.5, 3, 3.1], [-0.15, 0.1, -0.3, -0.22, -0.15]);
const toes = aim([3.05, 0.9, 1.4, 3, 3.1], [-0.1, 0.3, -0.35, -0.25, -0.1]);
const arm = aim([2.8, 1.5, 2.3, 2.75, 2.8], [-0.35, -0.55, -0.5, -0.38, -0.35]);
const fore = aim([2.35, 0.9, 1.8, 2.3, 2.35], [-0.3, -0.5, -0.55, -0.32, -0.3]);
const hand = aim([2.7, 0.6, 1.9, 2.6, 2.7], [-0.2, -0.3, -0.5, -0.22, -0.2]);
const surge = cycle([0.2, -1, -0.1, 1, 0.8]);
const nose = cycle([0, 0.6, 1, -0.3, 0]);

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
    p.add("Hips", 0.2 - 0.12 * nose(t));
    p.add("Spine1", 0.04 + 0.05 * nose(t));
    p.add("Head", -0.12 + 0.06 * nose(t));
    p.add("Throat", -0.08);
    for (const [side] of SIDES) {
      p.feet["Thigh" + side] = new Foot(0, high);
      p.feet["Arm" + side] = new Foot(0, high);
      p.loose["Thigh" + side] = 1;
      p.loose["Arm" + side] = 1;
      aimLeg(p, rig, HIND, side, [thigh(t), shin(t), foot(t), toes(t)]);
      aimLeg(p, rig, FORE, side, [arm(t), fore(t), hand(t)]);
    }
    return p;
  },
});
