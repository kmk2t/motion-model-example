import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, track } from "../../../lib/pose.ts";
import { FOLDED, type Wing, wings } from "../wings.ts";

const SECONDS = 7.5;
/** Each sip: when it begins, how much slower than the keys it goes, and how often it swallows. */
const SIPS = [
  { at: 0.35, pace: 1.2, gulps: 3 },
  { at: 4.25, pace: 1.05, gulps: 2 },
] as const;

/** The first swallow, and the time between two (s). */
const GULP = 1.95;
const AGAIN = 0.3;

/**
 * The neck goes down first and the body tips after it; the bill skims forward
 * through the water, and the head comes up and back to let it run down.
 */
export default defineMotion({
  name: { ja: "飲む", en: "Drink" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const s = t * SECONDS;
    const sum = (of: (now: number, gulps: number) => number) =>
      SIPS.reduce((all, { at, pace, gulps }) => all + of((s - at) / pace, gulps), 0);
    const neck = sum((now) => flow(now, [[0, 0], [0.48, 1], [1.02, 1], [1.42, 0]]));
    const body = sum((now) => flow(now, [[0.05, 0], [0.7, 1], [1.06, 1.05], [1.8, -0.12], [2.2, 0], [2.4, 0]]));
    const skim = sum((now) => flow(now, [[0.55, 0], [1.02, 1], [1.5, 0]]));
    const up = sum((now, gulps) => flow(now, [[1.08, 0], [1.58, 1.08], [1.8, 1], [GULP + AGAIN * gulps, 0.94], [GULP + AGAIN * gulps + 0.42, 0]]));
    const open = sum((now) => track(now, [[0.42, 0], [0.62, 1], [0.95, 0.8], [1.1, 0]]));
    const gulp = sum((now, gulps) => {
      let all = 0;
      for (let i = 0; i < gulps; i++) all += track(now - GULP - AGAIN * i, [[-0.1, 0], [0, 1], [0.16, 0]]);
      return all;
    });
    const shake = track(s, [[6.75, 0], [6.85, 1], [7.1, 0.7], [7.3, 0]]) * Math.sin(2 * Math.PI * 6 * (s - 6.75));
    const glance = track(s, [[0, 0], [0.18, 1], [0.5, 0]]);

    for (const side of ["L", "R"]) p.feet["Thigh" + side] = new Foot();
    p.move = [0, rig.leg * (-0.06 - 0.29 * body - 0.05 * gulp), rig.leg * (-0.16 * body + 0.26 * skim)];
    p.add("Hips", 0.36 * body - 0.07 * up, 0, 0.03 * shake);
    p.add("Chest", 0.1 * neck - 0.05 * up);
    p.add("Neck1", 0.92 * neck - 0.16 * skim - 0.3 * up + 0.16 * gulp);
    p.add("Neck2", 0.32 * neck - 0.1 * skim - 0.12 * up - 0.14 * gulp, 0.1 * shake);
    p.add("Head", -0.95 * neck + 0.16 * skim - 0.42 * up - 0.16 * gulp + 0.1 * glance, 0.25 * shake, 0.3 * glance + 0.3 * shake);
    p.add("Jaw", 0.26 * open + 0.22 * gulp);
    // The tail balances the body a moment later, and flicks when it stands up again.
    const late = sum((now) => flow(now - 0.14, [[0.1, 0], [0.64, 1], [1.08, 1], [1.6, -1], [2, 0.3], [2.4, 0]]));
    p.add("Tail1", 0.16 * late, 0.12 * shake);
    const ruffle = 0.05 * late;
    const wing: Wing = { ...FOLDED, arm: [FOLDED.arm[0] + ruffle, FOLDED.arm[1], FOLDED.arm[2] + 0.04 * body + 0.05 * shake] };
    wings(p, wing);
    return p;
  },
});
