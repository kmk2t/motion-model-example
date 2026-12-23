import { defineMotion } from "../../../lib/motion.ts";
import { Pose } from "../../../lib/pose.ts";
import { blades, ears, type Gait, steps, swing, tail, travelOf } from "../common.ts";

// Four beats: hind left, fore left, hind right, fore right.
const GAIT: Gait = {
  lands: { ThighL: 0, ArmL: 0.25, ThighR: 0.5, ArmR: 0.75 },
  planted: 0.66,
  reach: 0.38,
  lift: 0.12,
  push: 0.5,
  tuck: 0.6,
};

const HIND_MID = GAIT.planted / 2;
const FORE_MID = GAIT.lands.ArmL + GAIT.planted / 2;
/** How far in from under the hips and shoulders the paws are set, as a ratio of the leg. */
const IN = 0.16;

export default defineMotion({
  name: { ja: "歩く", en: "Walk" },
  seconds: 0.95,
  loop: true,
  travel: travelOf(GAIT),
  pose(t, rig) {
    const p = new Pose();
    steps(p, rig, t, GAIT);
    for (const foot of Object.values(p.feet)) foot.out = -IN * rig.leg;
    const hipsUp = swing(t, HIND_MID, 2);
    const onHindL = swing(t, HIND_MID);
    const onForeL = swing(t, FORE_MID);
    const hipAhead = swing(t, 0.02);
    const shoulderAhead = swing(t, GAIT.lands.ArmL + 0.02);

    p.move = [0.02 * rig.leg * swing(t, 0.4), rig.leg * (-0.09 + 0.012 * hipsUp), 0];
    p.add("Hips", 0.02 * hipsUp, -0.16 * hipAhead, -0.09 * onHindL);
    p.add("Spine1", 0, 0.1 * hipAhead, 0.045 * onHindL);
    p.add("Spine2", 0, 0.07 * hipAhead - 0.07 * shoulderAhead, 0.045 * onHindL);
    p.add("Chest", 0, -0.09 * shoulderAhead, -0.05 * onForeL);
    blades(p, 0.2 + 0.45 * onForeL, 0.2 - 0.45 * onForeL);
    // The head is carried low and level while the body winds under it.
    p.add("Neck1", 0.44 + 0.03 * swing(t, FORE_MID, 2), 0.04 * shoulderAhead);
    p.add("Neck2", 0.14);
    p.gaze = [0.08, 0, 0, 0.92];
    // Up like a hook, the tip swinging a beat behind.
    tail(
      p,
      (i) => [0.4, 0.3, 0.1, -0.05, -0.1, -0.2][i]!,
      (i) => 0.07 * (1 + 0.3 * i) * swing(t, 0.3 + 0.08 * i),
    );
    ears(p, 0.03 * swing(t, FORE_MID, 2));
    return p;
  },
});
