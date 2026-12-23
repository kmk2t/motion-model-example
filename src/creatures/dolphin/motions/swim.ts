import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { fins, PER_BEAT, strokeWave } from "../spine.ts";

/** Two beats make one cycle, so that the flippers and the roll can take twice as long. */
const BEATS = 2;

export default defineMotion({
  name: { ja: "泳ぐ", en: "Swim" },
  seconds: 2.2,
  loop: true,
  travel: BEATS * PER_BEAT * createRig(creature.rig).length,
  pose(t) {
    const p = new Pose();
    strokeWave(p, BEATS * t);
    p.add("Body", 0, 0, 0.035 * wave(t, 0.1));
    // The flippers and the back fin give way after the chest has moved.
    fins(p, 0.12 + 0.06 * wave(t, 0.3, BEATS), 0.14 * wave(t, 0.2, BEATS) + 0.05 * wave(t, 0.3));
    p.add("Dorsal", 0, 0, -0.06 * wave(t, 0.25));
    return p;
  },
});
