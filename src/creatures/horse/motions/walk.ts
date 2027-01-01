import { defineMotion } from "../../../lib/motion.ts";
import { Pose } from "../../../lib/pose.ts";
import { bump, swing } from "../../../lib/quadruped.ts";
import { ears, type Gait, steps, tail, travelOf } from "../common.ts";

// Four even beats: hind left, fore left, hind right, fore right.
const GAIT: Gait = {
  lands: { ThighL: 0, ArmL: 0.25, ThighR: 0.5, ArmR: 0.75 },
  planted: 0.62,
  reach: 0.36,
  hind: { lift: 0.1, push: 0.6, tuck: 0.5, curl: 0.9 },
  fore: { lift: 0.14, push: 0.5, tuck: 1, curl: 1.2 },
};

const HIND_MID = GAIT.planted / 2;
const FORE_MID = GAIT.lands.ArmL + GAIT.planted / 2;

export default defineMotion({
  name: { ja: "歩く", en: "Walk" },
  seconds: 1.15,
  loop: true,
  travel: travelOf(GAIT),
  pose(t, rig) {
    const p = new Pose();
    steps(p, t, GAIT);
    const hipsUp = swing(t, HIND_MID, 2);
    const hipAhead = swing(t, 0.02);
    const shoulderAhead = swing(t, GAIT.lands.ArmL + 0.02);

    p.move = [0.012 * rig.leg * swing(t, 0.4), rig.leg * (-0.05 + 0.012 * hipsUp), 0];
    p.add("Hips", 0.025 * hipsUp, -0.06 * hipAhead, -0.04 * swing(t, HIND_MID));
    p.add("Spine1", 0, 0.035 * hipAhead);
    p.add("Spine2", 0, 0.025 * hipAhead - 0.03 * shoulderAhead);
    p.add("Chest", 0, -0.03 * shoulderAhead, -0.025 * swing(t, FORE_MID));
    // The whole heavy neck nods down with every fore step and swings up again.
    const nod = swing(t, GAIT.lands.ArmL + 0.1, 2);
    p.add("Neck1", 0.16 + 0.11 * nod, 0.03 * shoulderAhead);
    p.add("Neck2", 0.04 + 0.05 * swing(t, GAIT.lands.ArmL + 0.15, 2));
    p.add("Head", -0.06 - 0.08 * swing(t, GAIT.lands.ArmL + 0.19, 2));
    tail(
      p,
      (i) => 0.03 * swing(t, HIND_MID + 0.06 * i, 2),
      (i) => (0.04 + 0.035 * i) * swing(t, 0.3 + 0.1 * i),
    );
    // One ear flicks back now and then.
    ears(p, 0.5 * bump(t, 0.35, 0.08), 0.5 * bump(t, 0.72, 0.08));
    return p;
  },
});
