import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { fins, PER_BEAT, swimWave } from "../spine.ts";

export default defineMotion({
  name: { ja: "泳ぐ", en: "Swim" },
  seconds: 0.6,
  loop: true,
  travel: PER_BEAT * createRig(creature.rig).length,
  pose(t) {
    const p = new Pose();
    swimWave(p, t);
    p.add("Body", 0, 0, 0.05 * wave(t, 0.4));
    fins(p, 0.55 + 0.08 * wave(t, 0.2), 0.1 * wave(t, 0.35), 0.55 - 0.08 * wave(t, 0.2), -0.1 * wave(t, 0.35));
    p.add("Dorsal", 0, 0, -0.08 * wave(t, 0.6));
    return p;
  },
});
