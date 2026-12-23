import { defineMotion } from "../../../lib/motion.ts";
import { Pose, smooth, track } from "../../../lib/pose.ts";
import { breathe, letGo, SIDES, tail, twitch } from "../parts.ts";

const SECONDS = 10;

export default defineMotion({
  name: { ja: "立って見張る", en: "Stand watch" },
  seconds: SECONDS,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const s = t * SECONDS;
    // It gathers over the hind feet, shoots up a little too far and settles.
    const load = track(s, [[0.35, 0], [0.55, 1], [0.8, 0], [8.5, 0], [8.66, 1], [8.95, 0]]);
    const up = track(s, [[0.5, 0], [0.92, 1.05], [1.15, 1], [8.15, 1], [8.55, 0]]);
    // The neck and the paws arrive a moment after the back.
    const late = track(s, [[0.58, 0], [1.05, 1.06], [1.3, 1], [8.1, 1], [8.5, 0]]);
    // The head snaps to a new direction and holds still; the shoulders follow.
    const look = track(s, [
      [2, 0], [2.14, 0.8], [3.3, 0.8], [3.5, -1], [4.7, -1],
      [4.84, -0.35], [5.9, -0.35], [6.06, 0.6], [7.2, 0.6], [7.34, 0],
    ]);
    const follow = track(s, [
      [2.06, 0], [2.35, 0.8], [3.38, 0.8], [3.75, -1], [4.75, -1],
      [5.05, -0.35], [5.95, -0.35], [6.3, 0.6], [7.25, 0.6], [7.55, 0],
    ]);
    const sniffing = track(s, [[2.4, 0], [2.6, 1], [3.1, 1], [3.3, 0], [5, 0], [5.2, 1], [5.7, 1], [5.9, 0]]);
    p.move = [0, rig.leg * (0.13 * up - 0.12 * load), rig.leg * (0.25 * up - 0.08 * load)];
    breathe(p, t, 12);
    p.add("Hips", -0.97 * up);
    p.add("Spine1", -0.25 * up, 0.06 * follow);
    p.add("Spine2", -0.17 * up, 0.08 * follow);
    p.add("Chest", -0.05 * up + 0.06 * load);
    p.add("Neck1", 0.3 * late, 0.3 * look);
    p.add("Head", 1.05 * late, 0.6 * look);
    twitch(p, t, 60, sniffing);
    // The tail stays along the ground as a prop while the body rises.
    tail(p, 0.12 * up);
    p.add("Tail1", 0.6 * up);
    SIDES.forEach((side, i) => {
      const uneven = i ? 0.08 : -0.08;
      p.add("Arm" + side, (0.35 + uneven) * late);
      p.add("Fore" + side, 0.35 * late);
      p.add("Hand" + side, (1 - uneven) * late);
      letGo(p, "Arm" + side, smooth(up / 0.4));
    });
    return p;
  },
});
