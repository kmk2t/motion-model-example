import type { Aim } from "../../../lib/aim.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, track, wave } from "../../../lib/pose.ts";
import { bump } from "../../../lib/quadruped.ts";
import { aimLeg, PAIRS, SIDES } from "../legs.ts";

/** The raised legs bend at every joint: up, on, and over to the front. */
const RAISED: Record<number, readonly Aim[]> = {
  1: [[0.55, 1.05], [0.35, 0.8], [0.2, 0.1]],
  2: [[1.15, 0.8], [0.95, 0.5], [0.8, -0.15]],
};

export default defineMotion({
  name: { ja: "前脚を上げて威嚇する", en: "Threat display" },
  seconds: 2.8,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    // Sinks first, throws the legs up at once, holds them swaying and feints a strike.
    const dip = track(t, [[0, 0], [0.1, 1], [0.13, 1], [0.2, 0]]);
    const up = track(t, [[0.13, 0], [0.24, 1.12], [0.31, 1], [0.8, 1], [0.94, 0]]);
    const feint = bump(t, 0.6, 0.07);
    const held = track(t, [[0.26, 0], [0.36, 1], [0.76, 1], [0.84, 0]]);
    /** The legs stop swaying and strike together. */
    const calm = held * (1 - Math.min(1, feint));
    const sway = calm * wave(t, 0, 4);
    const tremble = held * wave(t, 0, 20);

    p.move = [0.05 * leg * sway, leg * (0.16 * up - 0.12 * dip - 0.03 * feint), leg * (-0.2 * up + 0.05 * dip + 0.26 * feint)];
    p.add("Hips", -0.55 * up + 0.05 * dip + 0.16 * feint, 0.07 * sway);
    p.add("Abdomen1", 0.42 * up - 0.12 * feint, -0.06 * sway);
    p.add("Head", -0.08 * up);
    for (const [side, sign] of SIDES) {
      p.add("Fang" + side, -0.95 * up + 0.5 * feint, 0, -sign * 0.75 * up);
      p.add("Palp" + side, -0.75 * up + 0.12 * sign * tremble + 0.3 * feint, 0, -sign * 0.2 * up);
      for (const pair of PAIRS) {
        const name = `Femur${pair}${side}`;
        const aims = RAISED[pair];
        if (!aims) {
          p.feet[name] = new Foot();
          continue;
        }
        // The second pair follows the first; both come down one after the other.
        const late = pair === 1 ? 0 : 0.02;
        const raised = track(t, [[0.12 + late, 0], [0.23 + late, 1], [0.79 + 2 * late, 1], [0.92 + 2 * late, 0]]);
        p.feet[name] = new Foot(0, leg * 0.35 * raised);
        p.loose[name] = raised;
        const wag = 0.12 * sign * calm * wave(t, 0.03 * pair, 4) + 0.02 * tremble - 0.4 * feint;
        aimLeg(p, rig, pair, side, aims.map(([out, high], i): Aim => [out - 0.2 * feint, high + wag * (1 + 0.35 * i)]));
      }
    }
    return p;
  },
});
