import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, track } from "../../../lib/pose.ts";
import { FOLDED, wings } from "../wings.ts";

const SECONDS = 4.6;
/** When each sip begins. */
const SIPS = [0.3, 2.3];

/** Tips forward, scoops with the bill, then lifts the head and lets the water run down. Twice. */
export default defineMotion({
  name: { ja: "飲む", en: "Drink" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const s = t * SECONDS;
    let down = 0;
    let up = 0;
    let scoop = 0;
    let gulp = 0;
    for (const at of SIPS) {
      down += track(s - at, [[0, 0], [0.45, 1], [0.75, 1], [1.15, 0]]);
      up += track(s - at, [[0.75, 0], [1.2, 1], [1.65, 1], [2, 0]]);
      scoop += track(s - at, [[0.45, 0], [0.6, 1], [0.8, 0]]);
      gulp += track(s - at, [[1.2, 0], [1.35, 1], [1.5, 0.2], [1.62, 0.8], [1.75, 0]]);
    }
    for (const side of ["L", "R"]) p.feet["Thigh" + side] = new Foot();
    p.move = [0, rig.leg * (-0.06 - 0.12 * down), rig.leg * (-0.12 * down)];
    p.add("Hips", 0.58 * down - 0.1 * up);
    p.add("Neck1", 0.54 * down - 0.2 * up);
    p.add("Neck2", 0.42 * down - 0.25 * up);
    p.add("Head", -0.05 * down + 0.12 * scoop - 0.65 * up + 0.08 * gulp);
    p.add("Jaw", 0.3 * scoop + 0.2 * gulp);
    p.add("Tail1", 0.12 * down - 0.1 * up);
    wings(p, FOLDED);
    return p;
  },
});
