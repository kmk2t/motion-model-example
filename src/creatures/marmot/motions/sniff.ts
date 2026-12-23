import { defineMotion } from "../../../lib/motion.ts";
import { Pose, track, wave } from "../../../lib/pose.ts";
import { breathe, tail, twitch } from "../parts.ts";

const SECONDS = 3;
const TWITCHES = 21;

export default defineMotion({
  name: { ja: "かぐ", en: "Sniff" },
  seconds: SECONDS,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const s = t * SECONDS;
    // The nose hops from spot to spot and works at each one.
    const spot = track(s, [[0.55, 0.5], [0.72, -0.1], [1.35, -0.1], [1.55, -0.7], [2.3, -0.7], [2.55, 0.5]]);
    const hop = track(s, [
      [0.5, 0], [0.62, 1], [0.78, 0], [1.3, 0], [1.44, 1], [1.62, 0], [2.25, 0], [2.42, 1], [2.62, 0],
    ]);
    const busy = 1 - 0.7 * hop;
    p.move = [0, -0.06 * rig.leg, 0.06 * rig.leg];
    breathe(p, t, 4);
    p.add("Hips", 0.08);
    p.add("Spine2", 0.06);
    p.add("Chest", 0.12, 0.1 * spot);
    p.add("Neck1", 0.46 - 0.12 * hop, 0.3 * spot);
    p.add("Head", 0.14 - 0.05 * hop + 0.025 * busy * wave(t, 0, TWITCHES), 0.35 * spot);
    twitch(p, t, TWITCHES, 1.3 * busy);
    tail(p, 0.05 * hop);
    return p;
  },
});
