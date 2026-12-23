import { defineMotion } from "../../../lib/motion.ts";
import { track, wave } from "../../../lib/pose.ts";
import { bump, mouth, standing } from "../stand.ts";

export default defineMotion({
  name: { ja: "草を食べる", en: "Graze" },
  seconds: 6,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const now = t * 6;
    const lean = track(now, [[0, -1], [1.4, -1], [2.6, 1], [4.6, 1], [6, -1]]);
    const p = standing(t, rig.leg, lean, 0.016, wave(t, 0, 2));
    const tug = bump(now, 0.9, 0.16) + bump(now, 3.3, 0.16);
    const look = track(now, [[0, -0.6], [1, -0.6], [2.4, 0.7], [4.2, 0.7], [6, -0.6]]);
    p.add("Chest", 0.05);
    p.add("Neck1", 0.27 - 0.05 * tug, 0.1 * look);
    p.add("Neck2", 0.29 - 0.05 * tug, 0.12 * look);
    p.add("Head", 0.22 - 0.12 * tug, 0.12 * look, 0.12 * look + 0.1 * tug);
    mouth(p, 0.3 + 0.3 * wave(t, 0, 9));
    return p;
  },
});
