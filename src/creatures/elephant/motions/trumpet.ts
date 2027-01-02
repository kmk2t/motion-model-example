import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, track, wave } from "../../../lib/pose.ts";
import { ears, HANGING, trunk, type Trunk } from "../parts.ts";

const SECONDS = 4;
const CURLED: Trunk = [-0.9, -1.2, -1.3, -0.9, -0.3, 0.2];
const RAISED: Trunk = [0.25, 0.85, 1.45, 1.75, 1.35, 0.6];
const STAMP_S = 2.95;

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
    const call = track(time, [[1.3, 0], [1.55, 1], [2.5, 1], [2.75, 0]]);
    const back = flow(time, [[0.2, 0], [0.75, -0.3], [1.5, 1], [2.55, 0.9], [STAMP_S, -0.35], [3.7, 0]]);
    const raised = flow(time, [[1.0, 0], [1.6, 0.85], [2.1, 1], [2.6, 0.95], [STAMP_S, 0]]);
    const jolt = track(time, [[STAMP_S - 0.05, 0], [STAMP_S + 0.1, 1], [3.6, 0]]);

    p.move = [0.06 * leg * raised, (-0.04 - 0.02 * jolt) * leg, -0.05 * leg * back];
    p.add("Hips", -0.035 * raised + 0.02 * jolt, 0, 0.02 * raised);
    p.add("Chest", -0.03 * raised, 0.03 * call * wave(time, 0, 1.5), 0);
    const head = flow(time, [[0.2, 0], [0.75, 0.16], [1.45, -0.3], [2.6, -0.26], [3.1, 0.1], [3.8, 0]]);
    p.add("Neck1", 0.35 * head);
    p.add("Head", 0.65 * head + 0.025 * call * wave(time, 0, 5), 0.08 * call * wave(time, 0.2, 1.5));
    p.add("Jaw", 0.5 * track(time, [[1.2, 0], [1.5, 1], [2.5, 1], [2.8, 0]]) + 0.04 * call * wave(time, 0, 5));
    trunk(p, rig, up, (i) => call * 0.04 * i * wave(time, 0.07 * i, 4));
    const spread = (late: number) =>
      track(time - late, [[0.4, 0.2], [1.3, 1], [2.7, 1], [3.5, 0.2]]) + 0.1 * call * wave(time, late, 3);
    ears(p, spread(0), spread(0.08));

    p.feet["ThighL"] = new Foot();
    p.feet["ThighR"] = new Foot();
    p.feet["ArmL"] = new Foot();
    p.feet["ArmR"] = new Foot(0.2 * leg * raised, 0.24 * leg * raised, 0.75 * raised, 0.5 * raised);
    const tail = track(time, [[0.8, 0], [1.5, 1], [2.6, 1], [3.5, 0]]);
    ["Tail1", "Tail2", "Tail3"].forEach((name, i) => p.add(name, (0.55 - 0.1 * i) * tail, 0, 0.1 * i * call * wave(time, 0.1 * i, 2)));
    return p;
  },
});
