import type { Aim } from "../../../lib/aim.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { flow, Pose, wave } from "../../../lib/pose.ts";
import { claws, restAims, sideways } from "../parts.ts";

/** Times in the cycle: held low, swung out to the side, raised high, held there, drawn back in front. */
const AT = [0, 0.25, 0.48, 0.62, 0.82] as const;
const OUT: readonly Aim[] = [[1.5, 0.4], [1.3, 0.5], [0.9, 0.3]];
const HIGH: readonly Aim[] = [[1.25, 0.85], [0.5, 1.25], [0.0, 1.4]];

export default defineMotion({
  name: { ja: "大きなはさみを振る", en: "Claw wave" },
  seconds: 1.5,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const rest = restAims(rig, "Big");
    const front = rest.map(([az, el]) => [az, el + 0.45] as const);
    const shapes = [rest, OUT, HIGH, HIGH, front];
    const big = rest.map(
      (_, i) => [0, 1].map((k) => flow(t, AT.map((at, n) => [at, shapes[n]![i]![k]!] as const), true)) as unknown as Aim,
    );
    const raised = flow(t, [[0, 0], [0.25, 0.6], [0.48, 1], [0.62, 1], [0.82, 0.25]], true);
    claws(p, rig, "Big", big, 0.1 + 0.45 * raised);
    claws(p, rig, "Small", restAims(rig, "Small").map(([az, el]) => [az, el + 0.1 * wave(t, 0.2)] as const), 0.1);
    for (const [side, sign] of [["L", 1], ["R", -1]] as const) p.add("Eye" + side, -0.15 * raised, 0, 0.1 * sign * raised);
    sideways(p, rig);
    // It stands up on its toes with the claw, and leans away from its weight.
    p.move = [0, rig.leg * (-0.02 + 0.16 * raised), 0];
    p.add("Hips", -0.1 * raised, 0, -0.18 * raised);
    return p;
  },
});
