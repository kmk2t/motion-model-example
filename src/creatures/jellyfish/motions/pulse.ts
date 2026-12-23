import { defineMotion } from "../../../lib/motion.ts";
import { flow, Pose, wave } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { beat } from "../shape.ts";

const SIZE = createRig(creature.rig).length;
const LEAN = 1.05;

// One cycle: the bell snaps shut (to 0.2), the body shoots ahead and coasts
// while the bell eases open (to 0.85), then it rests open before the next one.
const squeeze = (t: number) => flow(t, [[0, 0], [0.2, 1], [0.3, 0.9], [0.72, 0.05], [0.85, 0]], true);
const surge = (t: number) => flow(t, [[0.06, -1], [0.42, 1]], true);

export default defineMotion({
  name: { ja: "進む", en: "Pulse" },
  seconds: 2.6,
  loop: true,
  travel: SIZE,
  pose(t) {
    const p = new Pose();
    const lean = LEAN + 0.05 * wave(t, 0.3);
    const ahead = 0.07 * surge(t);
    p.move[1] += ahead * Math.cos(LEAN);
    p.move[2] += ahead * Math.sin(LEAN);
    beat(p, {
      lean,
      upper: 0.26 * squeeze(t),
      lower: 0.5 * squeeze(t - 0.05),
      // What hangs is dragged straight behind by each push, part after part,
      // then sags and spreads again while the body coasts.
      tentacle: (i, part) => {
        const pull = squeeze(t - 0.08 - 0.14 * part);
        const slack = 1 - pull;
        return {
          back: lean - slack * (0.08 + 0.16 * part) + 0.06 * (part + 1) * wave(t, 0.22 * part + i / 8),
          inward: slack * (-0.2 + 0.17 * part) + (0.34 - 0.1 * part) * pull + 0.06 * (part + 1) * wave(t, 0.27 * part + (3 * i) / 8),
        };
      },
      oral: (i, part) => {
        const pull = squeeze(t - 0.06 - 0.14 * part);
        const slack = 1 - pull;
        return {
          back: lean - slack * (0.06 + 0.14 * part) + 0.07 * (part + 1) * wave(t, 0.25 * part + i / 4),
          inward: slack * (-0.3 + 0.38 * part) + 0.1 * pull + 0.1 * (part + 1) * wave(t, 0.3 * part + i / 4),
        };
      },
    });
    return p;
  },
});
