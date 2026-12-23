import { defineMotion } from "../../../lib/motion.ts";
import { flow, track } from "../../../lib/pose.ts";
import { brace, rear, S_SHAPE, STRUCK } from "../body.ts";

const SECONDS = 2;
/** When the head is drawn right back, and when it reaches the end of the strike. */
const DRAWN = 0.6;
const HIT = 0.71;
const HELD = 0.82;

export default defineMotion({
  name: { ja: "飛びついて戻る", en: "Strike" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const time = t * SECONDS;
    // Below 0: coiled tighter than the raised S. From 0 to 1: from the S to thrown out.
    const out = flow(time, [[0.1, 0], [DRAWN, -0.32], [HIT, 1], [HELD, 0.97], [1.08, 0.12], [1.7, 0]]);
    const p = rear(rig, (behind) => S_SHAPE(behind) + (STRUCK(behind) - S_SHAPE(behind)) * out);
    const given = track(time, [[DRAWN, 0], [HIT, 1], [HELD, 1], [1.2, 0.2], [1.7, 0]]);
    brace(p, rig, 1 - 0.3 * given, 0.6 * given);
    p.move[2] += flow(time, [[0.1, 0], [DRAWN, -0.05], [HIT, 0.1], [HELD, 0.1], [1.1, 0.02], [1.7, 0]]);
    p.gaze = [track(time, [[DRAWN, -0.05], [HIT, 0.12], [1.1, 0.1], [1.5, 0]]), 0, 0, 0.9];
    p.add("Jaw", 0.7 * track(time, [[DRAWN - 0.05, 0], [HIT - 0.05, 1], [HIT + 0.02, 1], [HIT + 0.09, 0.1], [1, 0]]));
    return p;
  },
});
