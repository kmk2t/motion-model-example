import { defineMotion } from "../../../lib/motion.ts";
import { track } from "../../../lib/pose.ts";
import { bow, lay, move, legScale, stand } from "../shared.ts";

const SECONDS = 1.4;

export default defineMotion({
  name: { ja: "かむ", en: "Bite" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const now = t * SECONDS;
    const reach = track(now, [[0, 0], [0.35, -0.5], [0.55, 1], [0.95, 0.8], [SECONDS, 0]]);
    const mouth = track(now, [[0, 0], [0.35, 1], [0.5, 0.95], [0.6, 0], [0.8, 0.12], [0.95, 0], [SECONDS, 0]]);
    const p = stand(rig);
    move(p, rig, 0.35 * reach, 0, p.move[1] / legScale(rig));
    return lay(p, rig, {
      drop: 0.06 * Math.max(0, reach),
      pitch: 0.14 * reach,
      neck: bow(0.25 * reach, -0.2 * reach),
      mouth,
      twist: track(now, [[0, 0], [0.55, 0], [0.75, 0.25], [0.95, -0.15], [1.15, 0]]),
      tail: 0.07 * reach,
    });
  },
});
