import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { front, hind } from "../flippers.ts";

export default defineMotion({
  name: { ja: "滑る", en: "Glide" },
  seconds: 5,
  loop: true,
  travel: 0.8 * createRig(creature.rig).length,
  pose(t, rig) {
    const p = new Pose();
    // The wings are held out and a little back, and only trim.
    front(p, 0.12 + 0.05 * wave(t, 0.05), 0.05 + 0.04 * wave(t, 0.15), 0.08 + 0.06 * wave(t, 0.25), 0.32 + 0.05 * wave(t, 0.3), 0.04 * wave(t, 0.4));
    // The rudders lead: they swing and bank first, the shell rolls after them, the head last.
    hind(p, 0.3 * wave(t), -0.1, 0.05 * wave(t, 0.3, 2), 0.35 * wave(t, 0.02));
    p.add("Body", 0.05, 0.05 * wave(t, 0.2), 0.16 * wave(t, 0.12));
    p.add("Neck1", -0.03, 0.08 * wave(t, 0.26));
    p.add("Head", -0.02, 0.06 * wave(t, 0.32), -0.1 * wave(t, 0.2));
    p.move[1] += 0.025 * rig.length * wave(t, 0.3);
    p.move[0] += 0.03 * rig.length * wave(t, 0.37);
    return p;
  },
});
