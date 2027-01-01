import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { type Gait, steps, swing, travelOf } from "../../../lib/quadruped.ts";
import { NECK, REST, tail } from "../common.ts";

// Four slow beats with three feet on the ground nearly all the time: each fore
// foot lifts just before the hind foot behind it comes down.
const GAIT: Gait = {
  lands: { ThighL: 0.05, ArmL: 0.27, ThighR: 0.55, ArmR: 0.77 },
  planted: 0.76,
  reach: 0.23,
  lift: 0.09,
  push: 0.3,
  tuck: 0.35,
};

/** Dips twice a cycle, just after each heavy hind foot comes down. */
const thud = (t: number) => -Math.cos(4 * Math.PI * (t - 0.1)) - 0.3 * Math.cos(8 * Math.PI * (t - 0.1));

export default defineMotion({
  name: { ja: "歩く", en: "Walk" },
  seconds: 3.4,
  loop: true,
  travel: travelOf(GAIT, REST.leg),
  pose(t, rig) {
    const p = new Pose();
    steps(p, rig, t, GAIT);
    p.move = [0.045 * rig.leg * wave(t, 0.08), rig.leg * (-0.045 + 0.007 * thud(t)), 0];
    p.add("Hips", 0.012 * wave(t, 0.05, 2), -0.05 * swing(t, 0.07), -0.05 * wave(t, 0.08));
    p.add("Spine2", 0, 0.035 * swing(t, 0.07), 0.035 * wave(t, 0.2));
    p.add("Chest", 0.008 * wave(t, 0.2, 2), 0.02 * swing(t, 0.3), 0.035 * wave(t, 0.3));
    // The long neck is carried forward and sways behind the body, each joint a little later.
    NECK.forEach((name, i) => {
      p.add(name, 0.05 + 0.012 * wave(t, 0.2 + 0.07 * i, 2), 0.035 * wave(t, 0.3 + 0.07 * i), -0.008 * wave(t, 0.3));
    });
    p.add("Head", -0.2 - 0.04 * wave(t, 0.6, 2), -0.08 * wave(t, 0.6));
    // The heavy tail swings as a counterweight, further towards the tip.
    tail(
      p,
      (i) => 0.012 * wave(t, 0.1 + 0.08 * i, 2),
      (i) => (0.03 + 0.018 * i) * wave(t, 0.5 + 0.08 * i),
    );
    return p;
  },
});
