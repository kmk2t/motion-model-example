import { defineMotion } from "../../../lib/motion.ts";
import { Pose, track, wave } from "../../../lib/pose.ts";
import { SINK_PER_LEG } from "../body.ts";

const START = 0.24;
const END = 0.82;

export default defineMotion({
  name: { ja: "手を振る", en: "Wave" },
  seconds: 2.4,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    const up = track(t, [[0, 0], [START, 1], [END, 1], [1, 0]]);
    // Three swings of the forearm while the arm is up.
    const shake = t > START && t < END ? wave((t - START) / (END - START), 0, 3) : 0;
    p.move = [0.02 * leg * up, -SINK_PER_LEG * leg, 0];
    p.add("Spine1", 0, 0, -0.02 * up);
    p.add("Chest", -0.03 * up, -0.06 * up, -0.05 * up);
    p.add("Head", -0.04 * up, -0.08 * up, 0.1 * up);
    // Positive roll lifts the right arm out to the side.
    p.add("ArmR", -0.25 * up, 0, 1.45 * up);
    p.add("ForeR", -0.12 - 0.1 * up, 0, 1.4 * up + 0.45 * shake);
    p.add("HandR", 0, 0, 0.25 * shake);
    p.add("ArmL", 0, 0, -0.04 * up);
    p.add("ForeL", -0.12);
    return p;
  },
});
