import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, track, wave } from "../../../lib/pose.ts";
import { bump, stand } from "../../../lib/quadruped.ts";
import { NECK, tail } from "../common.ts";

const SECONDS = 8;

// Twice a cycle: the neck goes up to a branch, the jaws close on it, two pulls
// tear the leaves off, the neck springs back and sinks while it chews. The
// second branch is on the other side.
const BITES = [1.75, 5.75] as const;

/** How high the head is held: 1 is stretched up to the branch, -1 hangs low in front of the chest. */
const height = (now: number) =>
  flow((now + SECONDS) / SECONDS, [[0, -0.9], [0.18, 0.98], [0.225, 1], [0.34, 0.5], [0.44, -0.75], [0.5, -0.9], [0.68, 0.92], [0.725, 0.95], [0.84, 0.45], [0.94, -0.75]], true);

/** The pulls on the branch: 1 is the hardest. The last one lets go. */
const pull = (now: number) =>
  BITES.reduce((sum, bite) => sum + track(now - bite, [[0.1, 0], [0.38, 0.75], [0.58, 0.25], [0.9, 1], [1.02, -0.45], [1.35, 0]]), 0);

export default defineMotion({
  name: { ja: "高い木の葉を食べる", en: "Browse the treetops" },
  seconds: SECONDS,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    stand(p);
    const now = t * SECONDS;
    const side = flow(now, [[0, 0], [1.4, 1], [2.9, 1], [4, 0], [5.4, -1], [6.9, -1], [SECONDS, 0]]);
    const up = height(now);
    const tug = pull(now);
    const open = BITES.reduce((sum, bite) => sum + bump(now, bite - 0.1, 0.35), 0);
    const chewing = BITES.reduce((sum, bite) => sum + track(now - bite, [[1.2, 0], [1.5, 1], [2.15, 1], [2.35, 0]]), 0);

    // A fore foot steps up to the tree, and back again when the leaves are off.
    const near = track(now, [[0.35, 0], [0.95, 1], [4.1, 1], [4.7, 0]]);
    const stepping = bump(now, 0.65, 0.3) + bump(now, 4.4, 0.3);
    p.feet["ArmL"] = new Foot(0.13 * leg * near, 0.1 * leg * stepping, 0.25 * stepping, 0.2 * stepping);

    // The whole front rises with the neck and is dragged back and forth by the pulls.
    p.move = [
      leg * (0.02 * side - 0.03 * stepping),
      leg * (-0.06 + 0.012 * up - 0.02 * tug),
      leg * (0.025 * up - 0.05 * tug),
    ];
    p.add("Hips", -0.035 * up + 0.01 * tug, 0.03 * side, -0.015 * side);
    p.add("Spine2", -0.03 * up + 0.015 * tug, 0.03 * side);
    p.add("Chest", -0.05 * up + 0.025 * tug, 0.04 * side);
    // Every joint follows the one below it a little later.
    NECK.forEach((name, i) => {
      const late = height(now - 0.09 * i);
      const drag = pull(now - 0.03 * (4 - i));
      const share = [0.1, 0.13, 0.13, 0.12, 0.1][i]!;
      p.add(name, 0.02 - share * late + 0.08 * drag, 0.1 * side, 0.02 * side);
    });
    // The nose points up to the branch, and the head twists while it pulls.
    p.add("Head", -0.14 - 0.24 * up + 0.3 * tug, 0.16 * side, (0.12 + 0.32 * tug) * side);
    p.add("Jaw", 0.5 * open + 0.17 * chewing * (0.5 - 0.5 * Math.cos(2 * Math.PI * 2.5 * now)));
    tail(
      p,
      (i) => 0.035 * up - 0.025 * tug + 0.01 * wave(t, 0.06 * i, 2),
      (i) => (0.03 + 0.016 * i) * wave(t, 0.1 * i, 2) - 0.02 * side * i,
    );
    return p;
  },
});
