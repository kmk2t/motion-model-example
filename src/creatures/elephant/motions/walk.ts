import { stride, strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { swing } from "../../../lib/quadruped.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { ears, HANGING, trunk } from "../parts.ts";

const REACH_PER_LEG = 0.3;
const PLANTED = 0.7;

/** [limb, when it lands, how far the foot folds back while it swings (rad)]: one foot after the other. */
const LANDS = [
  ["ThighL", 0, 0.5],
  ["ArmL", 0.25, 0.95],
  ["ThighR", 0.5, 0.5],
  ["ArmR", 0.75, 0.95],
] as const;

const LEFT_HIND_UPRIGHT = PLANTED / 2;
const LEFT_FORE_UPRIGHT = 0.25 + PLANTED / 2;

const SWAY_PER_LEG = 0.08;
const RISE_PER_LEG = 0.022;

export default defineMotion({
  name: { ja: "歩く", en: "Walk" },
  seconds: 1.9,
  loop: true,
  travel: strideLength(REACH_PER_LEG * createRig(creature.rig).leg, PLANTED),
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    for (const [name, lands, fold] of LANDS) {
      p.feet[name] = stride(t - lands, REACH_PER_LEG * leg, PLANTED, 0.13 * leg, 0.4, fold, 0.7, 1);
    }

    const [hips, chest] = [rig.bones.get("Hips")!.head, rig.bones.get("Chest")!.head];
    const between = chest.z - hips.z;
    const hipsLeft = SWAY_PER_LEG * leg * swing(t, LEFT_HIND_UPRIGHT);
    const chestLeft = SWAY_PER_LEG * leg * swing(t, LEFT_FORE_UPRIGHT);
    const hipsUp = RISE_PER_LEG * leg * swing(t, LEFT_HIND_UPRIGHT, 2);
    const chestUp = RISE_PER_LEG * leg * swing(t, LEFT_FORE_UPRIGHT, 2);
    p.move = [hipsLeft, -0.055 * leg + hipsUp, 0];
    p.add("Hips", (hipsUp - chestUp) / between, (chestLeft - hipsLeft) / between, -0.075 * swing(t, LEFT_HIND_UPRIGHT));
    p.add("Chest", 0, 0, 0.075 * swing(t, LEFT_HIND_UPRIGHT) - 0.075 * swing(t, LEFT_FORE_UPRIGHT));
    p.add("Neck1", 0.05 * swing(t, 0.34, 2), 0, 0.05 * swing(t, LEFT_FORE_UPRIGHT));
    p.add("Head", 0.085 * swing(t, 0.37, 2), 0.06 * wave(t, 0.15));
    trunk(
      p,
      rig,
      HANGING.map((up, i) => up + (0.03 + 0.045 * i) * wave(t, 0.1 * i, 2)),
      (i) => (0.08 + 0.11 * i) * wave(t, 0.3 + 0.07 * i),
    );
    ears(p, 0.2 + 0.2 * wave(t, 0.4, 2), 0.2 + 0.25 * wave(t, 0.48, 2));
    ["Tail1", "Tail2", "Tail3"].forEach((name, i) => p.add(name, -0.05, 0, (0.08 + 0.06 * i) * wave(t, 0.2 + 0.1 * i)));
    return p;
  },
});
