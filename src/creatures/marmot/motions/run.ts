import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { arch, type Gait, SIDES, steps, tail, travelOf } from "../parts.ts";

/** A bound: both hind feet, a flight, then both front feet. */
const GAIT: Gait = {
  lands: { ThighL: 0.03, ThighR: 0.08, ArmL: 0.47, ArmR: 0.54 },
  planted: 0.24,
  reach: 0.35,
  lift: 0.2,
  push: 0.7,
  tuck: 0.8,
};

export default defineMotion({
  name: { ja: "走る", en: "Run" },
  seconds: 0.34,
  loop: true,
  travel: travelOf(GAIT),
  pose(t, rig) {
    const p = new Pose();
    steps(p, rig, t, GAIT);
    // 1 when the back is rounded and the hind feet reach under the belly, -1 when stretched out.
    const gather = Math.cos(2 * Math.PI * (t - 0.95));
    // 1 when the front is high, just after the hind feet kick off.
    const rock = Math.cos(2 * Math.PI * (t - 0.32));
    const bounce = Math.cos(4 * Math.PI * (t - 0.4));
    p.move = [0, rig.leg * (0.05 * bounce - 0.085), 0.12 * rig.leg * gather];
    arch(p, 0.04 + 0.3 * gather);
    p.add("Hips", -0.09 * rock);
    p.add("Neck1", 0.12 + 0.08 * rock);
    p.gaze = [0.05 + 0.05 * wave(t, 0.4), 0, 0, 0.85];
    // The tail streams behind and whips as the rump rises.
    tail(p, 0.14 + 0.2 * gather + 0.12 * wave(t, 0.2));
    p.add("Tail3", 0.12 * wave(t, 0.32));
    for (const side of SIDES) p.add("Ear" + side, -0.35);
    return p;
  },
});
