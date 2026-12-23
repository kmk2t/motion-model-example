import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { fin, strokeWave } from "../spine.ts";

const BEATS_PER_SWEEP = 2;
const LENGTHS_PER_BEAT = 0.5;

export default defineMotion({
  name: { ja: "泳ぐ", en: "Swim" },
  seconds: 10,
  loop: true,
  travel: BEATS_PER_SWEEP * LENGTHS_PER_BEAT * createRig(creature.rig).length,
  pose(t, rig) {
    const p = new Pose();
    strokeWave(p, BEATS_PER_SWEEP * t);
    p.move[1] += 0.012 * rig.length * wave(t, 0.2, BEATS_PER_SWEEP);
    p.add("Body", 0, 0, 0.04 * wave(t, 0.1));
    for (const side of ["L", "R"] as const) {
      fin(p, side, 0.1 + 0.15 * wave(t, 0.3), 0.22 * wave(t), 0.18 * wave(t, 0.14));
    }
    return p;
  },
});
