import { defineMotion } from "../../../lib/motion.ts";
import { Pose } from "../../../lib/pose.ts";
import { ears, type Gait, steps, swing, tail, travelOf } from "../common.ts";

// No foot lands at the loop point, and the feet are as near in step with the trot as a gallop gets.
const LANDS = 0.14;

// Rotary gallop: the hind feet land one after the other and kick, the body
// flies stretched out, the fore feet land and pull, then it flies gathered up.
const GAIT: Gait = {
  lands: { ThighL: LANDS, ThighR: LANDS + 0.07, ArmR: LANDS + 0.45, ArmL: LANDS + 0.53 },
  planted: 0.22,
  reach: 0.44,
  lift: 0.34,
  push: 0.7,
  tuck: 1.2,
  ahead: [0.14, 0.015],
};

const HIND_MID = LANDS + 0.035 + GAIT.planted / 2;
const FORE_MID = LANDS + 0.49 + GAIT.planted / 2;
/** The back is most rounded just before the hind feet land. */
const GATHERED = LANDS + 0.91;

export default defineMotion({
  name: { ja: "走る", en: "Run" },
  seconds: 0.38,
  loop: true,
  travel: travelOf(GAIT),
  pose(t, rig) {
    const p = new Pose();
    steps(p, rig, t, GAIT);
    // Positive when the back is rounded and the feet are gathered, negative when stretched.
    const turn = swing(t, GATHERED);
    // A back rounds further than it hollows.
    const gather = 0.72 * turn + 0.28 * turn * turn - 0.1;
    // 1 when the fore feet carry the weight and the nose is down.
    const rock = swing(t, FORE_MID);
    // The body drops onto the hind pair and onto the fore pair, and rises in both flights.
    const sink = swing(t, HIND_MID, 2);
    p.move = [0, rig.leg * (-0.1 - 0.075 * sink), 0];
    p.add("Hips", 0.06 * rock - 0.32 * gather);
    p.add("Spine1", 0.24 * gather);
    p.add("Spine2", 0.24 * gather);
    p.add("Chest", 0.16 * gather);
    // The neck reaches forward and works against the chest so the head runs level.
    p.add("Neck1", 0.3 - 0.2 * gather - 0.04 * rock);
    p.add("Neck2", 0.12 - 0.06 * swing(t, GATHERED + 0.08));
    p.gaze = [0.14 + 0.04 * swing(t, FORE_MID + 0.1), 0, 0, 0.85];
    p.add("Jaw", 0.22 + 0.05 * rock);
    // The tail streams out behind and whips a beat after the hips.
    tail(
      p,
      (i) => [-0.4, -0.45, -0.5, -0.35][i]! - (0.04 + 0.025 * i) * swing(t, GATHERED + 0.12 + 0.07 * i),
      (i) => 0.03 * i * swing(t, 0.25 + 0.08 * i),
    );
    const flap = swing(t, FORE_MID + 0.15);
    ears(p, 0.75 + 0.2 * flap, 0.5 + 0.2 * flap, 0.5 + 0.35 * swing(t, FORE_MID + 0.25), 0.2 * flap);
    return p;
  },
});
