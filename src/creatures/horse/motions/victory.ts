import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, track } from "../../../lib/pose.ts";
import { liftedFeet } from "../../../lib/prop.ts";
import { bump } from "../../../lib/quadruped.ts";
import { ears, tail } from "../common.ts";

const SECONDS = 5;

/** Gathers itself, rears up pawing the air with a toss of the head, comes down and tosses its head again. */
export default defineMotion({
  name: { ja: "勝ちのしぐさ（棒立ち）", en: "Victory rear" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const s = t * SECONDS;
    const leg = rig.leg;
    const gather = track(s, [[0.2, 0], [0.75, 1], [1.05, 0]]);
    const up = track(s, [[0.85, 0], [1.55, 1.05], [1.8, 1], [2.9, 1], [3.5, 0]]);
    const free = track(s, [[0.9, 0], [1.2, 1], [3.15, 1], [3.5, 0]]);
    const land = bump(s, 3.65, 0.3);
    // Two paws at the air, one leg after the other.
    const pawing = track(s, [[1.4, 0], [1.7, 1], [2.7, 1], [2.95, 0]]);
    const neigh = bump(s, 2.05, 0.4) + bump(s, 2.65, 0.3);
    const toss = bump(s, 4.05, 0.28) + 0.75 * bump(s, 4.5, 0.25);

    p.move = [0, leg * (-0.05 - 0.13 * gather - 0.16 * up - 0.08 * land), leg * (-0.08 * gather + 0.05 * up)];
    p.add("Hips", 0.08 * gather - 0.82 * up + 0.04 * land);
    p.add("Spine1", -0.06 * up);
    p.add("Spine2", -0.05 * up);
    p.add("Chest", -0.04 * up);
    p.add("Neck1", 0.16 + 0.4 * gather + 0.22 * up - 0.2 * neigh + 0.25 * land - 0.45 * toss);
    p.add("Neck2", 0.04 + 0.2 * gather + 0.12 * up - 0.15 * neigh - 0.2 * toss);
    p.add("Head", -0.06 + 0.15 * gather + 0.3 * up - 0.4 * neigh - 0.35 * toss);
    tail(
      p,
      (i) => [0.85, 0.15, 0.05, 0][i]! * up + 0.5 * toss * (i ? 0.4 : 1),
      (i) => 0.12 * (1 + i) * (bump(s, 4.15 + 0.08 * i, 0.3) - bump(s, 4.45 + 0.08 * i, 0.3)),
    );
    ears(p, 0.35 * gather - 0.1 * up);

    for (const name of ["ThighL", "ThighR"]) p.feet[name] = new Foot();
    for (const [side, late] of [["L", 0], ["R", 0.5]] as const) {
      const beat = pawing * Math.sin(2 * Math.PI * (1.5 * (s - 1.4) + late));
      // Forearm up, cannon folded under it.
      p.add("Arm" + side, free * (-0.15 - 0.25 * beat));
      p.add("Fore" + side, free * (-0.75 - 0.3 * beat));
      p.add("Hand" + side, free * (1.75 + 0.45 * beat));
      p.add("Fingers" + side, free * 0.5);
    }
    liftedFeet(rig, p, ["ArmL", "ArmR"], free);
    return p;
  },
});
