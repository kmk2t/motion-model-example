import { defineMotion } from "../../../lib/motion.ts";
import { flow, Pose, track, wave } from "../../../lib/pose.ts";
import { stand } from "../../../lib/quadruped.ts";
import { NECK, tail } from "../common.ts";

const SECONDS = 8;

export default defineMotion({
  name: { ja: "高い木の葉を食べる", en: "Browse the treetops" },
  seconds: SECONDS,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    stand(p);
    const now = t * SECONDS;
    // Reaches up to a branch on the left, chews, then swings over to one higher on the right.
    const side = flow(now, [[0, 0], [1.2, 1], [3.2, 1], [4.8, -1], [6.8, -1], [SECONDS, 0]]);
    const up = track(now, [[0, 0], [1.4, 0.75], [2.9, 0.65], [4.0, -0.8], [5.4, 1], [6.6, 0.95], [SECONDS, 0]]);
    const chewing = track(now, [[1.3, 0], [1.7, 1], [2.9, 1], [3.3, 0], [5.3, 0], [5.7, 1], [6.6, 1], [7, 0]]);
    const tug = Math.exp(-(((now - 2.2) / 0.18) ** 2)) + Math.exp(-(((now - 6) / 0.18) ** 2));

    p.move = [0.012 * rig.leg * side, -0.035 * rig.leg + 0.003 * rig.leg * wave(t, 0, 3), 0];
    p.add("Chest", -0.04 * up);
    NECK.forEach((name, i) => {
      p.add(name, -0.075 * up + 0.03 * tug * (i / 4), 0.1 * side, 0.012 * side);
    });
    p.add("Head", -0.05 * up + 0.3 * tug, 0.12 * side, 0.15 * side + 0.15 * tug);
    p.add("Jaw", 0.16 * chewing * (0.5 + 0.5 * wave(t, 0, 20)));
    tail(
      p,
      (i) => 0.02 * up + 0.008 * wave(t, 0.07 * i, 2),
      (i) => (0.025 + 0.012 * i) * wave(t, 0.1 * i, 2) - 0.012 * side * i,
    );
    return p;
  },
});
