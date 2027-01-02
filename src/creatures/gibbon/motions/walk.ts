import { Vector3 } from "three";
import { stride, strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { type Pose, wave } from "../../../lib/pose.ts";
import { swing } from "../../../lib/quadruped.ts";
import { createRig, type Rig } from "../../../lib/rig.ts";
import { type At, posed, type Reach, shoulderOf, type Side, SIDES } from "../arms.ts";
import creature from "../creature.ts";

const REACH = 0.42;
const PLANTED = 0.58;

function body(p: Pose, rig: Rig, t: number): void {
  const leg = rig.leg;
  for (const [side, off] of [["L", 0], ["R", 0.5]] as const) {
    const step = stride(t - off, REACH * leg, PLANTED, 0.3 * leg, 0.7, 0.8, 0.7);
    step.out = 0.08 * leg;
    step.yaw = 0.3;
    p.feet["Thigh" + side] = step;
  }
  const overLeft = swing(t, 0.3);
  const sunk = swing(t, 0.1, 2);
  p.move = [0.15 * leg * overLeft, leg * (-0.17 - 0.05 * sunk), 0];
  p.add("Hips", 0.16 + 0.03 * sunk, -0.2 * swing(t, 0), 0.1 * overLeft);
  p.add("Spine1", 0.02, 0.1 * swing(t, 0), -0.06 * overLeft);
  p.add("Chest", 0.02, 0.28 * swing(t, 0), -0.12 * overLeft);
  p.add("Head", -0.18 - 0.03 * sunk, -0.18 * swing(t, 0), 0.06 * overLeft);
}

function arm(at: At, rig: Rig, side: Side, sign: number, t: number): Reach {
  const ahead = -sign * swing(t, 0.03);
  const late = -sign * swing(t, 0.13);
  const bob = swing(t, 0.17, 2);
  return {
    wrist: at("Arm" + side, shoulderOf(rig, side)).add(
      new Vector3(sign * (0.21 - 0.03 * ahead), 0.27 + 0.05 * ahead - 0.02 * bob, 0.02 + 0.17 * ahead),
    ),
    elbow: new Vector3(sign * 0.5, -1, -0.25),
    fingers: new Vector3(sign * 0.35, -0.9 - 0.25 * bob, 0.45 - 0.6 * late),
  };
}

export default defineMotion({
  name: { ja: "両腕を上げて歩く", en: "Walk with arms up" },
  seconds: 0.9,
  loop: true,
  travel: strideLength(REACH * createRig(creature.rig).leg, PLANTED),
  pose(t, rig) {
    const p = posed(rig, {
      body: (p) => body(p, rig, t),
      arms: (at) => ({ L: arm(at, rig, "L", 1, t), R: arm(at, rig, "R", -1, t) }),
    });
    for (const [side, sign] of SIDES) p.add("Thumb" + side, 0, 0, 0.1 * sign * wave(t, 0.2, 2));
    return p;
  },
});
