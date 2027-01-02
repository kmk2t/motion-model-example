import { stride, strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { claws, restAims, sideways } from "../parts.ts";

const REACH = 0.17;
const PLANTED = 0.6;
const LIFT = 0.2;

export default defineMotion({
  name: { ja: "横歩き", en: "Sidle" },
  seconds: 0.5,
  loop: true,
  travel: strideLength(REACH * createRig(creature.rig).leg, PLANTED),
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    // Both claws held up off the sand, the large one across the face.
    for (const claw of ["Big", "Small"] as const) {
      const lifted = 0.22 + 0.04 * wave(t, 0.2, 2);
      claws(p, rig, claw, restAims(rig, claw).map(([az, el]) => [az, el + lifted] as const), 0.08);
    }
    for (const [side, sign] of [["L", 1], ["R", -1]] as const) p.add("Eye" + side, 0.08 * wave(t, 0.1, 2), 0, 0.06 * sign * wave(t, 0.3));
    sideways(p, rig, (pair, side) => {
      // Neighbouring legs and opposite legs step by turns, with a small lag down each side.
      const tetrapod = (pair + (side === "L" ? 0 : 1)) % 2;
      return stride(t - 0.5 * tetrapod - 0.05 * pair, REACH * leg, PLANTED, LIFT * leg, 0, 0, 0);
    });
    p.move = [0, leg * (0.02 + 0.03 * wave(t, 0.05, 2)), 0];
    p.add("Hips", 0, 0, 0.03 * wave(t, 0.15, 2));
    return p;
  },
});
