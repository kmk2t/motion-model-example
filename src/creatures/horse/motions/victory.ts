import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, track } from "../../../lib/pose.ts";
import { liftedFeet } from "../../../lib/prop.ts";
import { bump } from "../../../lib/quadruped.ts";
import { ears, tail } from "../common.ts";

const SECONDS = 5.2;
/** When each fore hoof comes back to the ground (s): one catches the weight, then the other. */
const DOWN = { L: 3.5, R: 3.64 } as const;

/**
 * Sinks onto its haunches, drives itself up and balances on springing hocks,
 * pawing the air. One fore hoof and then the other catch the fall, the chest
 * drops between the shoulders and comes back up with a toss of the head.
 */
export default defineMotion({
  name: { ja: "勝ちのしぐさ（棒立ち）", en: "Victory rear" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const s = t * SECONDS;
    const leg = rig.leg;
    const gather = flow(s, [[0.15, 0], [0.5, 0.35], [0.88, 1], [1.02, 0.95], [1.45, 0]]);
    const dip = flow(s, [[0.2, 0], [0.72, 1], [1.02, 0]]);
    const up = flow(s, [[0.85, 0], [1.02, 0.12], [1.62, 1.06], [1.9, 0.98], [2.25, 1.04], [2.65, 0.97], [2.95, 0.95], [3.5, 0.02], [3.6, 0]]);
    const spring = flow(s, [[1.45, 0], [1.78, 1], [2.1, -0.15], [2.45, 0.9], [2.8, 0], [3.1, 0.25], [3.4, 0]]);
    const land = flow(s, [[3.42, 0], [3.74, 1], [4.08, -0.2], [4.34, 0.06], [4.55, 0]]);
    const pawing = track(s, [[1.35, 0], [1.65, 1], [2.75, 1], [3, 0]]);
    const neigh = bump(s, 2.05, 0.4) + bump(s, 2.65, 0.3);
    const toss = bump(s, 4.3, 0.28) + 0.75 * bump(s, 4.72, 0.25);

    p.move = [
      0.03 * leg * up * bump(s, 2.3, 0.5),
      leg * (-0.05 - 0.34 * gather - 0.13 * up - 0.13 * spring - 0.24 * Math.max(0, land) + 0.05 * Math.min(0, land)),
      leg * (-0.22 * gather + 0.07 * up + 0.07 * land),
    ];
    p.add("Hips", -0.2 * gather + 0.16 * dip - 0.86 * up + 0.1 * spring + 0.17 * land, 0.03 * up * bump(s, 2.35, 0.45));
    p.add("Spine1", 0.05 * dip - 0.07 * up);
    p.add("Spine2", 0.05 * dip - 0.06 * up + 0.04 * land);
    p.add("Chest", 0.04 * dip - 0.05 * up + 0.05 * land);
    p.add("Neck1", 0.16 + 0.34 * gather + 0.12 * dip + 0.22 * up - 0.2 * neigh + 0.52 * land - 0.45 * toss);
    p.add("Neck2", 0.04 + 0.2 * gather + 0.12 * up - 0.15 * neigh + 0.16 * land - 0.2 * toss);
    p.add("Head", -0.06 + 0.2 * gather + 0.3 * up - 0.4 * neigh - 0.2 * land - 0.35 * toss);
    const late = flow(s - 0.12, [[3.42, 0], [3.74, 1], [4.08, -0.4], [4.4, 0]]);
    tail(
      p,
      (i) => [0.85, 0.15, 0.05, 0][i]! * up + [-0.35, 0.1, 0.2, 0.25][i]! * gather - 0.3 * late * (i ? 0.6 : 1) + 0.5 * toss * (i ? 0.4 : 1),
      (i) => 0.12 * (1 + i) * (bump(s, 4.28 + 0.07 * i, 0.3) - bump(s, 4.55 + 0.07 * i, 0.3)) + 0.1 * i * up * Math.sin(5 * s - 0.5 * i),
    );
    ears(p, 0.35 * gather - 0.1 * up + 0.4 * Math.max(0, land));

    p.feet.ThighL = new Foot(0, 0, 0.12 * gather);
    const [out, back] = [track(s, [[1.98, 0], [2.22, 1]]), track(s, [[4.5, 0], [4.8, 1]])];
    const lifted = Math.sin(Math.PI * out) + Math.sin(Math.PI * back);
    p.feet.ThighR = new Foot(-0.1 * leg * (out - back), 0.06 * leg * lifted, 0.12 * gather + 0.15 * lifted, 0, 0.09 * leg * (out - back));
    for (const [side, late] of [["L", 0], ["R", 0.5]] as const) {
      const down = DOWN[side];
      const free = track(s, [[0.92, 0], [1.2, 1], [down - 0.33, 1], [down, 0]]);
      const beat = pawing * Math.sin(2 * Math.PI * (1.6 * (s - 1.4) + late));
      // Forearm up, cannon folded under it; the knees open to reach for the ground.
      const reach = track(s, [[down - 0.6, 0], [down - 0.3, 1]]);
      p.add("Arm" + side, free * (-0.15 - 0.3 * beat - 0.1 * reach));
      p.add("Fore" + side, free * (-0.8 - 0.35 * beat + 0.45 * reach));
      p.add("Hand" + side, free * (1.8 + 0.5 * beat - 1.2 * reach));
      p.add("Fingers" + side, free * 0.5);
      if (free > 0) liftedFeet(rig, p, ["Arm" + side], free);
      else p.feet["Arm" + side] = new Foot();
    }
    return p;
  },
});
