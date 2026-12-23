import { defineMotion } from "../../../lib/motion.ts";
import { Pose, smooth, track } from "../../../lib/pose.ts";
import { arch, letGo, SIDES, tail } from "../parts.ts";

const SECONDS = 0.6;

export default defineMotion({
  name: { ja: "ひるむ", en: "Flinch" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const s = t * SECONDS;
    // The blow lands at once; settling down takes most of the time.
    const shock = track(s, [[0, 0], [0.09, 1], [0.17, 0.85], [0.42, 0.1], [0.58, 0]]);
    // The head is thrown a moment later and swings past the middle on its way back.
    const whip = track(s, [[0.02, 0], [0.12, 1], [0.28, -0.25], [0.42, 0.08], [0.55, 0]]);
    // It comes down heavily on the front feet.
    const land = track(s, [[0.24, 0], [0.32, 1], [0.52, 0]]);
    p.move = [-0.08 * rig.leg * shock, rig.leg * (-0.06 * shock - 0.1 * land), -0.3 * rig.leg * shock];
    arch(p, 0.22 * shock + 0.1 * land);
    p.add("Hips", -0.2 * shock, 0.05 * whip, -0.06 * shock);
    p.add("Chest", -0.1 * shock, 0.1 * whip);
    p.add("Neck1", -0.3 * whip + 0.12 * land, 0.25 * whip);
    p.add("Head", 0.15 * shock, 0.35 * whip, 0.2 * whip);
    p.add("Jaw", 0.4 * shock);
    tail(p, 0.24 * shock + 0.12 * land + 0.05 * whip);
    SIDES.forEach((side, i) => {
      p.add("Ear" + side, -0.5 * shock);
      p.add("Arm" + side, (i ? -0.35 : -0.15) * shock);
      p.add("Fore" + side, -0.2 * shock);
      p.add("Hand" + side, 0.6 * shock);
      letGo(p, "Arm" + side, smooth((i ? 2.2 : 1.8) * (shock - 0.1)));
    });
    return p;
  },
});
