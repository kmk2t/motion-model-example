import { IcosahedronGeometry, type Mesh } from "three";
import type { Aim } from "../../../lib/aim.ts";
import { solve } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { flow, Pose, wave } from "../../../lib/pose.ts";
import { carried, prop, solid } from "../../../lib/prop.ts";
import { claws, restAims, sideways } from "../parts.ts";

/** The small claw down in the sand, and up at the mouth. */
const SAND: readonly Aim[] = [[-0.5, -0.25], [0.1, -0.45], [0.5, -0.43]];
const MOUTH: readonly Aim[] = [[-0.5, 0.2], [0.9, 0.25], [1.2, 0.05]];
const PELLETS = 7;

/** Balls of sifted sand, and the one in the claw. */
const sand = (): Mesh[] =>
  Array.from({ length: PELLETS + 1 }, (_, i) => solid(new IcosahedronGeometry(0.0055 + 0.001 * (i % 3), 0), "#b89e74"));

export default defineMotion({
  name: { ja: "砂をすくって食べる", en: "Feed" },
  seconds: 1.2,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const up = flow(t, [[0, 0], [0.12, 0], [0.45, 1], [0.62, 1], [0.9, 0]], true);
    const mix = SAND.map(([az, el], i) => [az + (MOUTH[i]![0] - az) * up, el + (MOUTH[i]![1] - el) * up] as const);
    claws(p, rig, "Small", mix, flow(t, [[0, 0.5], [0.12, 0.05], [0.5, 0.05], [0.62, 0.35], [0.85, 0.5]], true));
    claws(p, rig, "Big", restAims(rig, "Big").map(([az, el]) => [az, el + 0.08] as const), 0.06);
    for (const [side, sign] of [["L", 1], ["R", -1]] as const) p.add("Eye" + side, 0.05 * wave(t, 0.1 * sign), 0, 0.05 * sign);
    sideways(p, rig);
    p.move = [0, rig.leg * (-0.05 + 0.03 * up), 0];
    p.add("Hips", 0.07 * (1 - up));

    const thing = prop(rig, "sand", p, 1, sand);
    if (thing) {
      const solved = solve(rig, p);
      const held = thing.children[PELLETS]!;
      held.position.copy(carried(rig, solved, "SmallTop", rig.bones.get("SmallTop")!.tail));
      held.visible = t > 0.14 && t < 0.52;
      // They lie in a row in front of it.
      const mouth = carried(rig, solved, "Head", rig.bones.get("Head")!.tail);
      thing.children.slice(0, PELLETS).forEach((ball, i) => {
        ball.position.set(mouth.x + 0.035 + 0.014 * (i % 3), 0.005, -0.03 + 0.014 * i);
      });
    }
    return p;
  },
});
