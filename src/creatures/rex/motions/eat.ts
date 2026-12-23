import { defineMotion } from "../../../lib/motion.ts";
import { track } from "../../../lib/pose.ts";
import { lunge } from "../lunge.ts";
import { bow, lay } from "../shared.ts";

const SECONDS = 4.5;

export default defineMotion({
  name: { ja: "食べる", en: "Eat" },
  seconds: SECONDS,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const now = t * SECONDS;
    const under = track(now, [[0, 1.5], [0.7, 1.72], [2.6, 1.8], [3.2, 2.5], [3.7, 2.5], [SECONDS, 1.5]]);
    const drop = track(now, [[0, 0.06], [0.6, 0.18], [2.7, 0.18], [3.3, 0.1], [3.9, 0.06], [SECONDS, 0.06]]);
    const pitch = track(now, [[0, 0.02], [0.6, 0.12], [1.3, 0.14], [1.65, 0.08], [2.15, 0.15], [2.55, 0.06], [3.15, 0], [3.9, 0], [SECONDS, 0.02]]);
    const down = track(now, [[0, -0.1], [0.6, 0.12], [1.05, -0.06], [1.3, 0.14], [1.65, -0.04], [1.95, -0.1], [2.2, 0.15], [2.55, -0.08], [3.1, -0.4], [3.4, -0.5], [3.9, -0.2], [SECONDS, -0.1]]);
    const head = track(now, [[0, -0.3], [0.6, -0.36], [1.05, -0.4], [1.3, -0.32], [1.95, -0.4], [2.2, -0.32], [2.6, -0.3], [3.1, -0.3], [3.3, -0.15], [3.45, -0.35], [3.9, 0], [SECONDS, -0.3]]);
    const mouth = track(now, [[0, 1], [0.14, 0.45], [0.85, 0.4], [1.1, 0.95], [1.3, 0.35], [1.75, 0.35], [2, 0.95], [2.2, 0.35], [2.75, 0.35], [2.95, 0.75], [3.08, 0.25], [3.24, 0.65], [3.38, 0.08], [3.6, 0], [4.2, 0], [SECONDS, 1]]);
    const twist = track(now, [[0, 0], [0.35, 0.3], [0.75, 0.05], [1.3, 0], [1.5, 0.2], [1.75, -0.12], [2.2, 0], [2.42, -0.24], [2.7, 0]]);
    return lay(lunge(under, rig), rig, { drop, pitch, neck: bow(down, head), mouth, twist, tail: pitch * 0.5 });
  },
});
