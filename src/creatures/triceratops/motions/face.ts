import { defineMotion } from "../../../lib/motion.ts";
import { wave } from "../../../lib/pose.ts";
import { bump, mouth, standing } from "../stand.ts";

export default defineMotion({
  name: { ja: "向き直る", en: "Face" },
  seconds: 4,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const now = t * 4;
    const p = standing(t, rig.leg, 0.8 * wave(t), 0.011, 1.6 * wave(t, 0, 3));
    p.move[2] = 0.037 * rig.leg;
    p.add("Chest", 0.03);
    const toss = bump(now, 1.2, 0.18) - 0.8 * bump(now, 1.55, 0.2);
    p.add("Neck1", 0.08 + 0.02 * wave(t, 0.1, 3), 0.03 * wave(t, 0.1));
    p.add("Neck2", 0.08 + 0.02 * wave(t, 0.15, 3), 0.03 * wave(t, 0.15));
    p.add("Head", 0.16 - 0.16 * toss + 0.03 * wave(t, 0.2, 3), 0.04 * wave(t, 0.2), 0.05 * wave(t, 0.3));
    mouth(p, 0.25 * wave(t, 0.1, 3));
    return p;
  },
});
