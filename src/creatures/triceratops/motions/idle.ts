import { defineMotion } from "../../../lib/motion.ts";
import { track, wave } from "../../../lib/pose.ts";
import { standing } from "../stand.ts";

const SECONDS = 8;

export default defineMotion({
  name: { ja: "待つ", en: "Idle" },
  seconds: SECONDS,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const now = t * SECONDS;
    const lean = track(now, [[0, -0.7], [1.6, -0.7], [3.4, 0.8], [5.4, 0.8], [7.2, -0.7], [SECONDS, -0.7]]);
    // The neck starts a turn and the head finishes it.
    const look = (late: number) => track(now - late, [[0, 0], [0.9, 0], [2.3, 0.8], [3.9, 0.7], [5.6, -0.6], [6.4, -0.5], [7.7, 0]]);
    const p = standing(t, rig.leg, lean, 0.006 * (1 - lean * lean), 1.3 * wave(t, 0, 2));
    p.add("Chest", 0, 0.02 * look(0), 0.012 * lean);
    p.add("Neck1", 0.02 + 0.016 * wave(t, 0.06, 2), 0.1 * look(0));
    p.add("Neck2", 0.02 + 0.014 * wave(t, 0.09, 2), 0.12 * look(0.1));
    p.add("Head", 0.03 + 0.022 * wave(t, 0.13, 2), 0.14 * look(0.2), 0.05 * look(0.25));
    return p;
  },
});
