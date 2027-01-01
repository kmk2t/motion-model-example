import { defineMotion } from "../../../lib/motion.ts";
import { Pose } from "../../../lib/pose.ts";
import { bump, swing } from "../../../lib/quadruped.ts";
import { ears, type Gait, steps, tail, travelOf } from "../common.ts";

const LANDS = 0.1;

// Transverse gallop: hind left, hind right, fore left, fore right, then one
// long float with the legs gathered under the belly.
const GAIT: Gait = {
  lands: { ThighL: LANDS, ThighR: LANDS + 0.1, ArmL: LANDS + 0.24, ArmR: LANDS + 0.36 },
  planted: 0.23,
  reach: 0.4,
  hind: { lift: 0.3, push: 0.8, tuck: 1.25, curl: 1.2 },
  fore: { lift: 0.42, push: 0.6, tuck: 1.75, curl: 1.4 },
};

const HIND_MID = LANDS + 0.05 + GAIT.planted / 2;
const FORE_MID = LANDS + 0.3 + GAIT.planted / 2;
/** The float lasts from the last fore hoof leaving the ground to the first hind hoof landing. */
const LEAVES = GAIT.lands.ArmR + GAIT.planted;
const FLOAT = (LEAVES + LANDS + 1) / 2;
const HALF_FLOAT = (LANDS + 1 - LEAVES) / 2;

export default defineMotion({
  name: { ja: "駆ける", en: "Gallop" },
  seconds: 0.6,
  loop: true,
  travel: travelOf(GAIT),
  pose(t, rig) {
    const p = new Pose();
    steps(p, t, GAIT);
    /** 1 in the middle of the float, 0 while any hoof is on the ground. */
    const air = bump(t - Math.round(t - FLOAT), FLOAT, HALF_FLOAT);
    for (const foot of Object.values(p.feet)) foot.high += 0.12 * rig.leg * air;
    // 1 when the fore legs carry the weight and the body tips forward.
    const rock = swing(t, FORE_MID);
    // The back of a horse stays nearly stiff; it only curls a little in the float.
    const curl = swing(t, FLOAT);
    p.move = [0, rig.leg * (-0.19 + 0.03 * curl + 0.14 * air), 0];
    p.add("Hips", 0.075 * rock - 0.05 * curl);
    p.add("Spine1", 0.07 * curl);
    p.add("Spine2", 0.06 * curl);
    // The neck pumps: it stretches out as the fore legs take the weight and comes back in the float.
    const pump = swing(t, FORE_MID - 0.04);
    p.add("Neck1", 0.34 + 0.17 * pump - 0.1 * rock);
    p.add("Neck2", 0.08 + 0.08 * pump);
    p.add("Head", -0.32 - 0.15 * pump);
    // The tail streams out behind and rides up and down after the rump.
    tail(
      p,
      (i) => [0.5, 0.45, 0.3, 0.05][i]! + (0.09 + 0.05 * i) * swing(t, HIND_MID + 0.08 + 0.12 * i),
      (i) => 0.04 * i * swing(t, 0.25 + 0.1 * i),
    );
    ears(p, 0.6 + 0.1 * rock);
    return p;
  },
});
