import { CylinderGeometry, IcosahedronGeometry, type Mesh, Vector3 } from "three";
import type { Aim } from "../../../lib/aim.ts";
import { solve } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { flow, track, wave } from "../../../lib/pose.ts";
import { carried, prop, solid } from "../../../lib/prop.ts";
import { between, facing, posed } from "../parts.ts";

const ABOVE_SAND: readonly Aim[] = [[-0.6, 0.15], [0.1, -0.1], [0.5, -0.2]];
const IN_SAND: readonly Aim[] = [[-0.6, 0.08], [0.5, -0.25], [0.95, -0.3]];
const AT_MOUTH: readonly Aim[] = [[-0.75, 0.05], [1.15, 0.25], [1.9, 0.0]];
const ASIDE: readonly Aim[] = [[1.2, 0.45], [1.5, 0.55], [1.55, 0.2]];

const SCOOPED = 0.16;
const IN_MOUTH = 0.44;
const SWALLOWED = 0.66;
const DROPPED = 0.78;

/** What it has worked through already, [left, ahead] of the crab (m). */
const PELLETS = [[0.052, 0.064], [0.03, 0.082], [0.06, 0.088], [0.012, 0.1], [0.042, 0.106], [0.075, 0.072]] as const;
const HEAP = new Vector3(-0.027, 0, 0.084);

const sand = (): Mesh[] => [
  solid(new CylinderGeometry(0.017, 0.032, 0.006, 10), "#d8bf8e"),
  solid(new IcosahedronGeometry(0.0095, 0), "#c9a468"),
  solid(new IcosahedronGeometry(0.0062, 0), "#a68656"),
  ...PELLETS.map((_, i) => solid(new IcosahedronGeometry(0.0055 + 0.0008 * (i % 3), 0), "#a68656")),
];

/** The aims that hold a claw where it is while the body tips by `pitch`, and the height it gains is worth `risen` (rad). */
const keptStill = (aims: readonly Aim[], pitch: number, risen: number): Aim[] =>
  aims.map(([azimuth, elevation]) => [azimuth, elevation + pitch * Math.cos(azimuth) - risen]);

export default defineMotion({
  name: { ja: "砂をすくって食べる", en: "Feed" },
  seconds: 1.8,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const dug = flow(t, [[0, 0.35], [0.1, 1], [SCOOPED, 1], [0.28, 0], [0.9, 0]], true);
    const lifted = flow(t, [[0, 0], [SCOOPED, 0], [IN_MOUTH, 1], [SWALLOWED, 1], [0.9, 0]], true);
    const eating = track(t, [[IN_MOUTH - 0.04, 0], [IN_MOUTH + 0.04, 1], [SWALLOWED - 0.04, 1], [SWALLOWED + 0.04, 0]]);
    const nibble = eating * wave(t, 0, 9);
    const pitch = 0.08 * (1 - lifted) + 0.05 * dug - 0.03 * lifted + 0.008 * nibble;
    const p = posed(rig, {
      big: { aims: keptStill(ASIDE, pitch, 0.13 * lifted), open: 0.06 },
      small: {
        aims: between(between(ABOVE_SAND, IN_SAND, dug), raisedBy(AT_MOUTH, 0.1 * nibble), lifted),
        open: flow(t, [[0, 0.6], [0.06, 0.6], [SCOOPED, 0.05], [IN_MOUTH, 0.05], [0.56, 0.3], [SWALLOWED, 0.3], [0.9, 0.6]], true),
      },
      up: rig.leg * (-0.06 + 0.07 * lifted - 0.03 * dug),
      pitch,
      eyes: (sign) => [0.1 * (1 - lifted), 0.06 * sign],
    });

    const thing = prop(rig, "sand", p, 1, sand);
    if (thing) {
      const solved = solve(rig, p);
      const [heap, scoop, spent, ...pellets] = thing.children;
      heap!.position.copy(facing(rig, HEAP)).setY(0.002);
      const tip = carried(rig, solved, "SmallTop", rig.bones.get("SmallTop")!.tail);
      scoop!.position.copy(tip);
      scoop!.visible = t > 0.11 && t < SWALLOWED;
      scoop!.scale.setScalar(Math.max(0.001, track(t, [[0.11, 0.3], [SCOOPED, 1], [IN_MOUTH + 0.04, 1], [SWALLOWED, 0]])));
      const mouth = carried(rig, solved, "Head", rig.bones.get("Head")!.tail).add(new Vector3(0.006, -0.014, 0));
      const fallen = Math.max(0, Math.min(1, (t - SWALLOWED) / (DROPPED - SWALLOWED)));
      spent!.position.copy(mouth).setY(mouth.y + (0.005 - mouth.y) * fallen ** 2);
      spent!.visible = t > IN_MOUTH + 0.1;
      spent!.scale.setScalar(Math.max(0.001, track(t, [[IN_MOUTH + 0.1, 0], [SWALLOWED, 1], [0.93, 1], [1, 0]])));
      pellets.forEach((ball, i) => {
        const [left, ahead] = PELLETS[i]!;
        ball.position.copy(facing(rig, new Vector3(left, 0.005, ahead)));
      });
    }
    return p;
  },
});

function raisedBy(aims: readonly Aim[], by: number): Aim[] {
  return aims.map(([azimuth, elevation], i) => [azimuth, elevation + (i === 2 ? by : 0)]);
}
