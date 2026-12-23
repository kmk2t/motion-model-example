import { defineMotion } from "../../../lib/motion.ts";
import { Pose } from "../../../lib/pose.ts";
import { blades, ears, type Gait, steps, swing, tail, travelOf } from "../common.ts";

const LANDS = 0.14;

// The hind feet kick off almost together, the body flies stretched, the fore
// feet catch it one after the other, then the back bows and swings the hind
// feet past them.
const GAIT: Gait = {
  lands: { ThighL: LANDS, ThighR: LANDS + 0.05, ArmR: LANDS + 0.45, ArmL: LANDS + 0.54 },
  planted: 0.22,
  reach: 0.44,
  lift: 0.24,
  push: 0.7,
  tuck: 0.75,
  ahead: [0.08, 0.04],
};

const HIND_MID = LANDS + 0.025 + GAIT.planted / 2;
const FORE_MID = LANDS + 0.495 + GAIT.planted / 2;
/** The back is most bowed just before the hind feet land. */
const GATHERED = LANDS + 0.9;

export default defineMotion({
  name: { ja: "走る", en: "Run" },
  seconds: 0.36,
  loop: true,
  travel: travelOf(GAIT),
  pose(t, rig) {
    const p = new Pose();
    steps(p, rig, t, GAIT);
    const turn = swing(t, GATHERED);
    const gather = 0.72 * turn + 0.28 * turn * turn - 0.12;
    const rock = swing(t, FORE_MID);
    const sink = swing(t, HIND_MID);
    p.move = [0, rig.leg * (-0.1 - 0.08 * sink), 0];
    p.add("Hips", 0.14 * rock - 0.5 * gather);
    p.add("Spine1", 0.42 * gather);
    p.add("Spine2", 0.42 * gather);
    p.add("Chest", 0.26 * gather);
    blades(p, 0.25 * swing(t, FORE_MID + 0.05), 0.25 * swing(t, FORE_MID - 0.04));
    p.add("Neck1", 0.36 - 0.28 * gather - 0.04 * rock);
    p.add("Neck2", 0.16 - 0.08 * swing(t, GATHERED + 0.08));
    p.gaze = [0.1 + 0.04 * swing(t, FORE_MID + 0.1), 0, 0, 0.88];
    // The tail streams out and counters the back.
    tail(
      p,
      (i) => [0.05, 0, -0.15, -0.3, -0.35, -0.35][i]! + (0.03 + 0.025 * i) * swing(t, GATHERED + 0.45 + 0.06 * i),
      () => 0,
    );
    ears(p, 0.55 + 0.15 * swing(t, FORE_MID + 0.15), 0.2);
    return p;
  },
});
