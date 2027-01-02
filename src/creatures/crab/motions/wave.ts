import type { Aim } from "../../../lib/aim.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { flow, wave } from "../../../lib/pose.ts";
import { posed, raised, restAims } from "../parts.ts";

/** When the large claw is at rest, out to the side, up, still up, and coming down in front. */
const AT = [0, 0.27, 0.48, 0.6, 0.8] as const;
const OUT: readonly Aim[] = [[1.5, 0.35], [1.35, 0.45], [1.0, 0.3]];
const HIGH: readonly Aim[] = [[1.25, 0.85], [0.6, 1.2], [0.1, 1.35]];

export default defineMotion({
  name: { ja: "大きなはさみを振る", en: "Claw wave" },
  seconds: 1.8,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const rest = restAims(rig, "Big");
    const front = raised(rest, 0.2);
    const shapes = [rest, OUT, HIGH, raised(HIGH, 0.06), front];
    const aim = (i: number, k: 0 | 1, late: number) => flow(t - late, AT.map((at, n) => [at, shapes[n]![i]![k]] as const), true);
    const aims = rest.map((_, i): Aim => [aim(i, 0, 0.02 * i), aim(i, 1, 0.02 * i)]);
    const lifted = flow(t, [[0, 0], [0.08, -0.12], [0.27, 0.5], [0.48, 1], [0.6, 1], [0.8, 0.2]], true);
    return posed(rig, {
      big: { aims, open: 0.1 + 0.45 * flow(t, [[0, 0], [0.27, 0.6], [0.5, 1], [0.62, 1], [0.8, 0.1]], true) },
      small: { aims: raised(restAims(rig, "Small"), 0.1 + 0.25 * lifted + 0.06 * wave(t, 0.2, 2)), open: 0.1 },
      up: rig.leg * (-0.03 + 0.2 * lifted),
      pitch: -0.12 * lifted,
      roll: -0.16 * lifted,
      eyes: (sign) => [-0.15 * lifted, 0.1 * sign * lifted],
    });
  },
});
