import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose } from "../../../lib/pose.ts";
import { lean, path, SIDES, SINK_PER_LEG } from "../body.ts";

const SECONDS = 6;
/** How far the hips drop and move back to sit on the ground, per leg. */
const DROP = 0.92;
const BACK = 0.56;

/** Bends the knees, reaches back for the ground, sits leaning on the hands and stands up again. */
export default defineMotion({
  name: { ja: "座る", en: "Sit" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const s = t * SECONDS;
    const leg = rig.leg;
    const down = path(s, [[0.3, 0], [1, 0.45], [1.9, 1], [3.9, 1], [4.8, 0.45], [5.5, 0]]);
    // Leaning forward keeps the balance on the way down and up.
    const fold = path(s, [[0.3, 0], [1.1, 0.75], [2.4, -0.3], [3.8, -0.3], [4.6, 0.75], [5.6, 0]]);
    const hands = path(s, [[0.7, 0], [1.7, 1], [4, 1], [4.9, 0]]);
    const reach = path(s, [[0.4, 0], [0.9, 1], [1.6, 0], [4.2, 0], [4.8, 1], [5.5, 0]]);

    for (const [side] of SIDES) p.feet["Thigh" + side] = new Foot();
    p.move = [0, (-SINK_PER_LEG - DROP * down) * leg, -BACK * leg * down];
    lean(p, 0.75 * fold);
    p.gaze = [0.1 * Math.max(0, fold), path(s, [[2.4, 0], [2.8, 0.7], [3.2, -0.5], [3.7, 0]]), 0, 0.85];
    for (const [side, sign] of SIDES) {
      p.add("Arm" + side, 0.72 * hands - 0.9 * reach, 0, -0.18 * hands * sign);
      p.add("Fore" + side, -0.12 - 0.25 * reach);
      p.add("Hand" + side, -0.5 * hands);
    }
    return p;
  },
});
