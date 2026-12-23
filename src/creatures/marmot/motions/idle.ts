import { defineMotion } from "../../../lib/motion.ts";
import { Pose, track } from "../../../lib/pose.ts";
import { breathe, tail, twitch } from "../parts.ts";

const SECONDS = 6;

export default defineMotion({
  name: { ja: "待つ", en: "Idle" },
  seconds: SECONDS,
  loop: true,
  travel: 0,
  pose(t) {
    const p = new Pose();
    const s = t * SECONDS;
    // The head darts to a new direction in about a tenth of a second, then holds still.
    const look = track(s, [[1.4, 0], [1.54, 0.55], [2.7, 0.55], [2.86, -0.45], [4.1, -0.45], [4.24, 0]]);
    const raise = track(s, [[1.38, 0], [1.54, 1], [4.1, 1], [4.3, 0]]);
    const sniffing = track(s, [[0.2, 0], [0.35, 1], [0.9, 1], [1.1, 0], [4.6, 0], [4.75, 1], [5.4, 1], [5.6, 0]]);
    const flick = track(s, [[3.2, 0], [3.32, 1], [3.5, -0.4], [3.75, 0]]);
    breathe(p, t, 7);
    p.add("Neck1", -0.14 * raise, 0.4 * look);
    p.add("Head", 0.08 * raise, 0.6 * look, 0.1 * look);
    twitch(p, t, 6 * SECONDS, sniffing);
    tail(p, 0.08 * flick, () => 0.12 * flick);
    return p;
  },
});
