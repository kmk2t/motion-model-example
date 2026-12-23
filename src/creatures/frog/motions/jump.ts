import type { Aim } from "../../../lib/aim.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, track } from "../../../lib/pose.ts";
import { aimLeg, FORE, HIND, SIDES } from "../legs.ts";

const SECONDS = 2;
const CROUCHED = 0.36;
const TOES_LEAVE = 0.62;
const HANDS_LAND = 1;
const FEET_LAND = 1.12;
const HANDS_LEAVE = TOES_LEAVE - 0.18;
const AIR = HANDS_LAND - TOES_LEAVE;
const JUMP_IN_LEGS = 2.6;
const HANDS_REACH_AHEAD = 0.2;

/** Body height in legs: a throw from the push-off to the hands coming down. */
const TAKE_OFF_HEIGHT = 0.35;
const LANDING_HEIGHT = 0.14;
const ARC = 0.7;
const thrown = (u: number) => TAKE_OFF_HEIGHT + (LANDING_HEIGHT - TAKE_OFF_HEIGHT) * u + 4 * ARC * u * (1 - u);

const height = (time: number) =>
  flow(time, [
    [0, 0],
    [CROUCHED, -0.1],
    [TOES_LEAVE - 0.1, 0.05],
    ...[0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => [TOES_LEAVE + AIR * u, thrown(u)] as const),
    [FEET_LAND + 0.08, -0.07],
    [FEET_LAND + 0.3, 0.02],
    [FEET_LAND + 0.5, 0],
  ]);

/** How far the body has got, in legs. */
const way = (time: number) =>
  flow(time, [
    [0, 0],
    [CROUCHED, -0.1],
    [TOES_LEAVE - 0.1, 0.03],
    [TOES_LEAVE, 0.22],
    [HANDS_LAND, JUMP_IN_LEGS - HANDS_REACH_AHEAD],
    [FEET_LAND + 0.12, JUMP_IN_LEGS + 0.04],
    [FEET_LAND + 0.45, JUMP_IN_LEGS],
  ]);

type Shape = readonly Aim[];

function shapes(time: number, keys: readonly (readonly [number, Shape])[]): Aim[] {
  return keys[0]![1].map((_, bone) => [0, 1].map((part) => flow(time, keys.map(([at, shape]) => [at, shape[bone]![part]!]))) as unknown as Aim);
}

const HIND_SITTING: Shape = [[0.64, 0.1], [3.43, -0.5], [0.57, -0.24], [0.39, 0]];
const HIND_STRETCHED: Shape = [[2.5, -0.65], [3.0, -0.25], [3.0, -0.6], [3.05, -0.35]];
const HIND_FOLDING: Shape = [[1.9, -0.25], [3.3, -0.2], [2.2, -0.35], [2.6, -0.2]];
const HIND_TUCKED: Shape = [[0.8, 0.1], [3.4, -0.38], [0.7, -0.2], [0.45, 0]];
const FORE_TUCKED: Shape = [[2.8, -0.3], [1.9, -0.5], [2.2, -0.35]];
const FORE_REACHING: Shape = [[0.5, -0.6], [0.2, -0.9], [0.1, -0.3]];

export default defineMotion({
  name: { ja: "跳んで着地する", en: "Jump and land" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    const time = t * SECONDS;
    const far = JUMP_IN_LEGS * leg;
    const gone = way(time) * leg;
    p.move = [0, height(time) * leg, gone];

    const tip = flow(time, [
      [0.15, 0],
      [CROUCHED + 0.02, 0.1],
      [TOES_LEAVE, -0.5],
      [TOES_LEAVE + 0.5 * AIR, -0.1],
      [HANDS_LAND, 0.26],
      [FEET_LAND + 0.1, 0.12],
      [FEET_LAND + 0.35, -0.03],
      [FEET_LAND + 0.55, 0],
    ]);
    const caught = track(time, [[HANDS_LAND, 0], [HANDS_LAND + 0.12, 1], [FEET_LAND + 0.3, -0.15], [FEET_LAND + 0.5, 0]]);
    p.add("Hips", tip);
    p.add("Spine1", -0.15 * tip);
    p.add("Chest", 0.14 * caught);
    p.add("Head", -0.3 * tip - 0.3 * caught);
    p.add("Throat", -0.1);

    const hindAims = shapes(time, [
      [TOES_LEAVE, HIND_SITTING],
      [TOES_LEAVE + 0.06, HIND_STRETCHED],
      [TOES_LEAVE + 0.14, HIND_STRETCHED],
      [TOES_LEAVE + 0.24, HIND_FOLDING],
      [HANDS_LAND - 0.03, HIND_TUCKED],
    ]);
    const foreAims = shapes(time, [
      [TOES_LEAVE + 0.16, FORE_TUCKED],
      [HANDS_LAND - 0.1, FORE_REACHING],
    ]);
    const hindLoose = track(time, [[TOES_LEAVE, 0], [TOES_LEAVE + 0.06, 1], [FEET_LAND - 0.1, 1], [FEET_LAND, 0]]);
    const foreLoose = track(time, [[HANDS_LEAVE, 0], [HANDS_LEAVE + 0.12, 1], [HANDS_LAND - 0.1, 1], [HANDS_LAND, 0]]);
    const heel = track(time, [[CROUCHED, 0], [TOES_LEAVE, 0.9], [TOES_LEAVE + 0.12, 0]]);

    const inAir = (from: number, to: number, lift: number) => {
      const u = Math.max(0, Math.min(1, (time - from) / (to - from)));
      if (u === 0) return new Foot();
      if (u === 1) return new Foot(far);
      return new Foot(gone + (far - way(to) * leg) * u, leg * (lift * Math.sin(Math.PI * u) + 0.001));
    };

    for (const [side] of SIDES) {
      const hind = inAir(TOES_LEAVE, FEET_LAND, 0.55);
      hind.heel = heel;
      p.feet["Thigh" + side] = hind;
      p.loose["Thigh" + side] = hindLoose;
      aimLeg(p, rig, HIND, side, hindAims);

      p.feet["Arm" + side] = inAir(HANDS_LEAVE, HANDS_LAND, 0.45);
      p.loose["Arm" + side] = foreLoose;
      aimLeg(p, rig, FORE, side, foreAims);
    }
    return p;
  },
});
