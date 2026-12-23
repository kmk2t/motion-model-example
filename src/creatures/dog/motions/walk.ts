import { defineMotion } from "../../../lib/motion.ts";
import { Pose } from "../../../lib/pose.ts";
import { ears, type Gait, steps, swing, tail, travelOf } from "../common.ts";

// Four beats: hind left, fore left, hind right, fore right.
const GAIT: Gait = {
  lands: { ThighL: 0, ArmL: 0.25, ThighR: 0.5, ArmR: 0.75 },
  planted: 0.64,
  reach: 0.4,
  lift: 0.12,
  push: 0.45,
  tuck: 0.5,
};

const HIND_MID = GAIT.planted / 2;
const FORE_MID = GAIT.lands.ArmL + GAIT.planted / 2;

export default defineMotion({
  name: { ja: "歩く", en: "Walk" },
  seconds: 0.84,
  loop: true,
  travel: travelOf(GAIT),
  pose(t, rig) {
    const p = new Pose();
    steps(p, rig, t, GAIT);
    // The hips are highest over a standing hind leg, the withers over a standing
    // fore leg a quarter of a cycle later, so the back see-saws twice a cycle.
    const hipsUp = swing(t, HIND_MID, 2);
    // Positive while the left hind (or fore) leg carries the weight.
    const onHindL = swing(t, HIND_MID);
    const onForeL = swing(t, FORE_MID);
    // Positive when the left hip (or shoulder) is ahead of the right one.
    const hipAhead = swing(t, 0.02);
    const shoulderAhead = swing(t, GAIT.lands.ArmL + 0.02);

    p.move = [0.022 * rig.leg * swing(t, 0.4), rig.leg * (-0.065 + 0.014 * hipsUp), 0];
    p.add("Hips", 0.032 * hipsUp, -0.075 * hipAhead, -0.045 * onHindL);
    p.add("Spine1", 0, 0.04 * hipAhead, 0.02 * onHindL);
    p.add("Spine2", 0, 0.035 * hipAhead - 0.03 * shoulderAhead, 0.025 * onHindL);
    p.add("Chest", 0, -0.035 * shoulderAhead, -0.035 * onForeL);
    // The head dips as each fore paw takes the weight and comes up over it.
    const nod = swing(t, GAIT.lands.ArmL + 0.07, 2);
    p.add("Neck1", 0.2 + 0.05 * nod, 0.04 * shoulderAhead, 0.02 * onForeL);
    p.add("Neck2", 0.1 + 0.04 * swing(t, GAIT.lands.ArmL + 0.11, 2), 0.02 * shoulderAhead);
    p.gaze = [0.16 + 0.05 * swing(t, GAIT.lands.ArmL + 0.14, 2), 0, 0, 0.75];
    p.add("Jaw", 0.06);
    tail(
      p,
      (i) => -0.2 + 0.03 * swing(t, HIND_MID + 0.06 * i, 2),
      (i) => (0.1 + 0.05 * i) * swing(t, 0.3 + 0.09 * i),
    );
    const flop = swing(t, GAIT.lands.ArmL + 0.2, 2);
    ears(p, 0.08 * flop, 0.05 + 0.05 * flop, 0.14 * swing(t, GAIT.lands.ArmL + 0.28, 2), 0.06 * flop);
    return p;
  },
});
