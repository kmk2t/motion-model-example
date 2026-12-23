import { defineMotion } from "../../../lib/motion.ts";
import { smooth, track } from "../../../lib/pose.ts";
import { brace, rear, S_SHAPE } from "../body.ts";

const LAG = 0.35;

export default defineMotion({
  name: { ja: "かま首を上げる", en: "Raise the head" },
  seconds: 2.4,
  loop: false,
  travel: 0,
  pose(t, rig) {
    // The neck comes up first and the S follows from the front.
    const p = rear(rig, (behind) => S_SHAPE(behind) * track(t, [[0.05 + LAG * behind, 0], [0.5 + LAG * behind, 1.05], [0.8, 1]]));
    brace(p, rig, smooth(t / 0.45));
    const look = track(t, [[0.6, 0], [0.73, 0.5], [0.87, -0.45], [1, 0]]);
    p.add("Tail1", 0, 0.25 * look);
    p.gaze = [0, look, 0, 0.9 * smooth((t - 0.5) / 0.15)];
    p.add("Jaw", 0.25 * track(t, [[0.5, 0], [0.62, 1], [0.8, 1], [0.92, 0]]));
    return p;
  },
});
