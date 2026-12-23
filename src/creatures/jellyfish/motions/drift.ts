import { defineMotion } from "../../../lib/motion.ts";
import { flow, Pose, wave } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { beat } from "../shape.ts";

const SIZE = createRig(creature.rig).length;
const BREATHS = 2;

/** A lazy pulse: shut in a third of the time, open in the rest. */
const breathe = (t: number) => flow(BREATHS * t, [[0, 0], [0.32, 1], [0.45, 0.85], [0.9, 0]], true);
/** Each breath lifts the body a little; it sinks back between them. */
const bob = (t: number) => flow(BREATHS * t, [[0.1, -1], [0.55, 1]], true);

export default defineMotion({
  name: { ja: "ただよう", en: "Drift" },
  seconds: 6,
  loop: true,
  travel: 0,
  pose(t) {
    const p = new Pose();
    p.move[1] += 0.05 * SIZE * bob(t);
    p.move[0] += 0.05 * SIZE * wave(t, 0.45);
    beat(p, {
      lean: 0.1 * wave(t),
      upper: 0.1 * breathe(t),
      lower: 0.2 * breathe(t - 0.03),
      tentacle: (i, part) => {
        const pull = breathe(t - 0.05 - 0.05 * part);
        return {
          back: 0.07 * (part + 1) * wave(t, 0.14 * part + i / 8),
          inward: 0.16 * pull - 0.12 + 0.13 * part + 0.07 * (part + 1) * wave(t, 0.16 * part + (3 * i) / 8, 2),
        };
      },
      oral: (i, part) => ({
        back: 0.09 * (part + 1) * wave(t, 0.2 * part + i / 4),
        inward: -0.2 + 0.36 * part + 0.12 * (part + 1) * wave(t, 0.2 * part + i / 4, 2),
      }),
    });
    return p;
  },
});
