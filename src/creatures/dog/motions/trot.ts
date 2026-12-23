import { defineMotion } from "../../../lib/motion.ts";
import { Pose } from "../../../lib/pose.ts";
import { ears, type Gait, steps, swing, tail, travelOf } from "../common.ts";

// Each foot lands an eighth of a cycle from where it lands in the walk, so the two
// mix in step, and no foot lands at the loop point.
const LANDS = 0.875;

// Two beats: the diagonal pairs land together, with a short float in between.
const GAIT: Gait = {
  lands: { ThighL: LANDS, ArmR: LANDS, ThighR: LANDS + 0.5, ArmL: LANDS + 0.5 },
  planted: 0.42,
  reach: 0.46,
  lift: 0.2,
  push: 0.6,
  tuck: 0.9,
  ahead: [0.04, 0],
};

const MID = LANDS + GAIT.planted / 2;

export default defineMotion({
  name: { ja: "速歩", en: "Trot" },
  seconds: 0.46,
  loop: true,
  travel: travelOf(GAIT),
  pose(t, rig) {
    const p = new Pose();
    steps(p, rig, t, GAIT);
    // The body sinks onto each diagonal pair and floats between them.
    const sink = swing(t, MID, 2);
    // Positive when the left hip and the right shoulder are ahead.
    const twist = swing(t, LANDS + 0.03);
    p.move = [0, rig.leg * (-0.085 - 0.03 * sink), 0];
    p.add("Hips", 0.012 * swing(t, MID + 0.1, 2), -0.05 * twist, -0.025 * swing(t, MID));
    p.add("Spine1", -0.01 * sink, 0.04 * twist, 0.012 * swing(t, MID));
    p.add("Spine2", -0.012 * sink, 0.04 * twist);
    p.add("Chest", 0.01 * sink, -0.01 * twist, 0.02 * swing(t, MID));
    // The neck gives a little after each landing; the head stays level.
    p.add("Neck1", 0.14 + 0.035 * swing(t, MID + 0.05, 2), -0.02 * twist);
    p.add("Neck2", 0.06 + 0.03 * swing(t, MID + 0.08, 2));
    p.gaze = [0.1 + 0.025 * swing(t, MID + 0.1, 2), 0, 0, 0.85];
    p.add("Jaw", 0.14 + 0.03 * sink);
    tail(
      p,
      (i) => -0.05 - 0.05 * swing(t, MID + 0.07 + 0.05 * i, 2),
      (i) => (0.06 + 0.03 * i) * swing(t, 0.2 + 0.08 * i),
    );
    // The ears are thrown up when the body drops under them, a beat behind.
    const flop = swing(t, MID + 0.14, 2);
    ears(p, 0.15 + 0.1 * flop, 0.18 + 0.16 * flop, 0.2 * swing(t, MID + 0.2, 2), 0.1 * flop);
    return p;
  },
});
