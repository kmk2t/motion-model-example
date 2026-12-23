import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { fins, swimWave } from "../spine.ts";

/** Fin strokes per cycle. */
const STROKES = 4;

export default defineMotion({
  name: { ja: "その場でゆれる", en: "Hover" },
  seconds: 3,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    swimWave(p, 2 * t, 0.3);
    p.move[1] += 0.025 * rig.length * wave(t);
    p.move[2] += 0.015 * rig.length * wave(t, 0.3);
    p.add("Body", 0.05 * wave(t, 0.4), 0, 0.05 * wave(t, 0.15));
    // The fins scull in turn: sweeping back flat against the water, forward on edge.
    const scull = (late: number) => 0.1 + 0.45 * wave(t, late / STROKES, STROKES);
    const dip = (late: number) => 0.3 * wave(t, (late + 0.25) / STROKES, STROKES);
    fins(p, scull(0), dip(0), scull(0.5), dip(0.5));
    p.add("FinL", 0.5 * wave(t, 0.25 / STROKES, STROKES));
    p.add("FinR", 0.5 * wave(t, 0.75 / STROKES, STROKES));
    p.add("Dorsal", 0, 0, 0.1 * wave(t, 0.4, 2));
    return p;
  },
});
