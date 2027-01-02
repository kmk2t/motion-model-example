import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, track, wave } from "../../../lib/pose.ts";
import { ears, HANGING, trunk, type Trunk } from "../parts.ts";

const SECONDS = 4;
/** An S over the head with the tip turned forward. */
const CURLED: Trunk = [-0.9, -1.2, -1.3, -0.9, -0.3, 0.2];
const RAISED: Trunk = [0.25, 0.85, 1.45, 1.75, 1.35, 0.6];

export default defineMotion({
  name: { ja: "鼻を上げて鳴く", en: "Trumpet" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    const time = t * SECONDS;
    const up = HANGING.map((from, i) =>
      flow(time, [[0.2, from], [0.8, CURLED[i]!], [1.4 + 0.05 * i, RAISED[i]!], [2.6 + 0.05 * i, RAISED[i]!], [3.4 + 0.04 * i, from]]),
    );
    const call = track(time, [[1.35, 0], [1.6, 1], [2.5, 1], [2.75, 0]]);
    const head = flow(time, [[0.2, 0], [0.75, 0.12], [1.45, -0.26], [2.6, -0.24], [3.3, 0.04], [3.8, 0]]);
    p.add("Neck1", 0.35 * head);
    p.add("Head", 0.65 * head + 0.025 * call * wave(time, 0, 5), 0.08 * call * wave(time, 0.2, 1.5));
    trunk(p, rig, up, (i) => call * 0.04 * i * wave(time, 0.07 * i, 4));
    ears(p, track(time, [[0.4, 0.2], [1.3, 1], [2.7, 1], [3.5, 0.2]]) + 0.08 * call * wave(time, 0, 5));
    // It rocks back and stamps its right fore foot as the call ends.
    const raised = track(time, [[2.55, 0], [2.9, 1], [3.15, 0]]);
    p.feet["ThighL"] = new Foot();
    p.feet["ThighR"] = new Foot();
    p.feet["ArmL"] = new Foot();
    p.feet["ArmR"] = new Foot(0.08 * leg * raised, 0.16 * leg * raised, 0.6 * raised, 0.4 * raised);
    p.move = [0.035 * leg * raised, -0.02 * leg, flow(time, [[0.2, 0], [1.5, -0.08 * leg], [2.6, -0.07 * leg], [3.6, 0]])];
    p.add("Tail1", 0.5 * track(time, [[0.8, 0], [1.5, 1], [2.6, 1], [3.5, 0]]));
    return p;
  },
});
