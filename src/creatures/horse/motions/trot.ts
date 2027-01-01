import { defineMotion } from "../../../lib/motion.ts";
import { Pose } from "../../../lib/pose.ts";
import { bump, swing } from "../../../lib/quadruped.ts";
import { ears, type Gait, steps, tail, travelOf } from "../common.ts";

// An eighth of a cycle from the walk, so the two mix in step and no foot lands at the loop point.
const LANDS = 0.875;

// Two beats: the diagonal pairs land together with a clear float in between.
const GAIT: Gait = {
  lands: { ThighL: LANDS, ArmR: LANDS, ThighR: LANDS + 0.5, ArmL: LANDS + 0.5 },
  planted: 0.35,
  reach: 0.37,
  hind: { lift: 0.22, push: 0.7, tuck: 1, curl: 1.1 },
  // High knee action: the fore leg is picked up and folded.
  fore: { lift: 0.36, push: 0.5, tuck: 1.5, curl: 1.4 },
};

const MID = LANDS + GAIT.planted / 2;
/** Half of the time between one pair leaving the ground and the other landing. */
const HALF_FLOAT = (0.5 - GAIT.planted) / 2;

export default defineMotion({
  name: { ja: "速歩", en: "Trot" },
  seconds: 0.72,
  loop: true,
  travel: travelOf(GAIT),
  pose(t, rig) {
    const p = new Pose();
    steps(p, t, GAIT);
    /** 1 in the middle of each float, 0 while a hoof is on the ground. */
    const middle = LANDS - HALF_FLOAT;
    const air = bump(t - Math.round(2 * (t - middle)) / 2, middle, HALF_FLOAT);
    for (const foot of Object.values(p.feet)) foot.high += 0.05 * rig.leg * air;
    const sink = swing(t, MID, 2);
    const twist = swing(t, LANDS + 0.03);
    p.move = [0, rig.leg * (-0.08 - 0.05 * sink + 0.03 * air), 0];
    p.add("Hips", 0.012 * swing(t, MID + 0.1, 2), -0.035 * twist);
    p.add("Spine2", -0.012 * sink, 0.025 * twist);
    p.add("Chest", 0.012 * sink);
    // Collected: the neck arches up high and the nose tucks in, hardly moving.
    p.add("Neck1", -0.14 + 0.025 * swing(t, MID + 0.06, 2));
    p.add("Neck2", 0.1 + 0.02 * swing(t, MID + 0.09, 2));
    p.add("Head", 0.16);
    // The tail is carried up and bounces behind the body.
    tail(
      p,
      (i) => [0.5, 0.25, -0.12, -0.18][i]! - 0.09 * swing(t, MID + 0.08 + 0.07 * i, 2),
      (i) => (0.02 + 0.02 * i) * swing(t, 0.2 + 0.09 * i),
    );
    ears(p, -0.05 - 0.05 * sink);
    return p;
  },
});
