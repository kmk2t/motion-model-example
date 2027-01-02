import { Vector3 } from "three";
import { solve, stride, strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { carried } from "../../../lib/prop.ts";
import { createRig } from "../../../lib/rig.ts";
import { reachArm, SIDES } from "../arms.ts";
import creature from "../creature.ts";

const REACH = 0.3;
const PLANTED = 0.6;

export default defineMotion({
  name: { ja: "両腕を上げて歩く", en: "Walk with arms up" },
  seconds: 0.8,
  loop: true,
  travel: strideLength(REACH * createRig(creature.rig).leg, PLANTED),
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    for (const [side, off] of [["L", 0], ["R", 0.5]] as const) {
      const step = stride(t - off, REACH * leg, PLANTED, 0.22 * leg, 0.6, 0.7, 0.7);
      step.out = 0.07 * leg;
      step.yaw = 0.3;
      p.feet["Thigh" + side] = step;
    }
    // Bent knees, rocking far over each foot, shoulders going the other way.
    const over = wave(t, 0.05);
    p.move = [0.14 * leg * over, leg * (-0.1 + 0.035 * wave(t, 0.08, 2)), 0];
    p.add("Hips", 0.12, 0.14 * wave(t, -0.2), 0.1 * over);
    p.add("Chest", 0.04, -0.2 * wave(t, -0.2), -0.18 * over);
    p.add("Head", -0.14, 0.08 * wave(t, -0.2), 0.08 * over);
    // Arms held up and out to keep its balance, the hands dangling from the wrists.
    const solved = solve(rig, p);
    for (const [side, s] of SIDES) {
      const shoulder = carried(rig, solved, "Arm" + side, rig.bones.get("Arm" + side)!.head);
      const wrist = shoulder.add(
        new Vector3(s * (0.3 + 0.03 * wave(t, 0.1, 2)), 0.23 + 0.05 * s * wave(t, 0.3) + 0.025 * wave(t, 0.25, 2), 0.04 + 0.04 * s * wave(t, 0.2)),
      );
      reachArm(p, rig, side, wrist, new Vector3(s * 0.2, -1, -0.3), new Vector3(s, -0.25 + 0.3 * wave(t, 0.45, 2), 0.35));
    }
    return p;
  },
});
