import { defineMotion } from "../../../lib/motion.ts";
import { track } from "../../../lib/pose.ts";
import { lunge } from "../lunge.ts";
import { lay } from "../shared.ts";

export default defineMotion({
  name: { ja: "飛びかかる", en: "Pounce" },
  seconds: 3,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const now = t * 3;
    const mouth = track(now, [[0, 0], [0.9, 0.15], [1.35, 1], [1.52, 0.1], [1.9, 0.1], [2.4, 0]]);
    return lay(lunge(now, rig), rig, { mouth });
  },
});
