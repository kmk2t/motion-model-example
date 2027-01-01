import { defineMotion } from "../../../lib/motion.ts";
import { Pose } from "../../../lib/pose.ts";
import { swing } from "../../../lib/quadruped.ts";
import { ears, type Gait, steps, tail, travelOf } from "../common.ts";

const LANDS = 0.1;

// Transverse gallop: hind left, hind right, fore left, fore right, then one
// float with the legs gathered under the belly.
const GAIT: Gait = {
  lands: { ThighL: LANDS, ThighR: LANDS + 0.12, ArmL: LANDS + 0.24, ArmR: LANDS + 0.37 },
  planted: 0.24,
  reach: 0.34,
  hind: { lift: 0.3, push: 0.8, tuck: 1.2, curl: 1.2 },
  fore: { lift: 0.38, push: 0.6, tuck: 1.7, curl: 1.4 },
};

const HIND_MID = LANDS + 0.06 + GAIT.planted / 2;
const FORE_MID = LANDS + 0.3 + GAIT.planted / 2;
const FLOAT = LANDS + 0.8;

export default defineMotion({
  name: { ja: "駆ける", en: "Gallop" },
  seconds: 0.56,
  loop: true,
  travel: travelOf(GAIT),
  pose(t, rig) {
    const p = new Pose();
    steps(p, t, GAIT);
    // 1 when the fore legs carry the weight and the body tips forward.
    const rock = swing(t, FORE_MID);
    // The back of a horse stays nearly stiff; it only curls a little in the float.
    const curl = swing(t, FLOAT);
    p.move = [0, rig.leg * (-0.14 + 0.045 * curl), 0];
    p.add("Hips", 0.06 * rock - 0.04 * curl);
    p.add("Spine1", 0.06 * curl);
    p.add("Spine2", 0.05 * curl);
    // The neck pumps: it stretches out as the fore legs take the weight and comes back in the float.
    const pump = swing(t, FORE_MID - 0.04);
    p.add("Neck1", 0.4 + 0.2 * pump - 0.09 * rock);
    p.add("Neck2", 0.08 + 0.08 * pump);
    p.add("Head", -0.34 - 0.14 * pump);
    // The tail streams out behind.
    tail(
      p,
      (i) => [0.85, 0.65, 0.3, 0.15][i]! + 0.07 * swing(t, HIND_MID + 0.1 * i),
      (i) => 0.02 * i * swing(t, 0.25 + 0.08 * i),
    );
    ears(p, 0.6 + 0.1 * rock);
    return p;
  },
});
