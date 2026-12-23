import { defineMotion } from "../../../lib/motion.ts";
import { Pose, track } from "../../../lib/pose.ts";
import { arch, SIDES, tail } from "../parts.ts";

const SECONDS = 0.8;

export default defineMotion({
  name: { ja: "かむ", en: "Bite" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const s = t * SECONDS;
    // Load over the hind feet, strike, clamp and tug, then draw back.
    const load = track(s, [[0, 0], [0.2, 1], [0.24, 1], [0.32, 0]]);
    const strike = track(s, [[0.22, 0], [0.33, 1], [0.5, 0.9], [0.78, 0]]);
    const open = track(s, [[0.08, 0], [0.25, 1], [0.3, 1], [0.35, 0.1], [0.5, 0.1], [0.62, 0]]);
    const tug = track(s, [[0.36, 0], [0.41, 1], [0.46, -0.7], [0.52, 0.4], [0.6, 0]]);
    p.move = [0, rig.leg * (0.03 * strike - 0.12 * load), rig.leg * (0.4 * strike - 0.2 * load)];
    arch(p, 0.28 * load - 0.14 * strike);
    p.add("Hips", 0.02 * load + 0.05 * strike);
    p.add("Neck1", 0.2 * strike - 0.25 * load, 0.08 * tug);
    // The upper jaw lifts as well, so the mouth opens around the target.
    p.add("Head", 0.2 * load - 0.3 * open + 0.08 * strike, 0.12 * tug, 0.2 * tug);
    p.add("Jaw", 0.65 * open);
    tail(p, 0.14 * load + 0.1 * strike);
    for (const side of SIDES) p.add("Ear" + side, -0.4 * Math.max(load, strike));
    return p;
  },
});
