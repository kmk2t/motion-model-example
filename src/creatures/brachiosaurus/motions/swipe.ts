import { defineMotion } from "../../../lib/motion.ts";
import { flow, Pose, track, wave } from "../../../lib/pose.ts";
import { stand } from "../../../lib/quadruped.ts";
import { NECK, tail } from "../common.ts";

const SECONDS = 3.6;

/** Negative is wound up to the right, positive thrown through to the left; `late` is the delay along the tail (s). */
const whip = (now: number, late: number) =>
  flow(now - late, [[0, 0], [1.1, -0.75], [1.35, -0.8], [1.75, 1], [2.1, 0.7], [2.6, -0.2], [3.0, 0]]);

export default defineMotion({
  name: { ja: "尾を振り払う", en: "Tail swipe" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    stand(p);
    const now = t * SECONDS;
    const body = whip(now, 0);
    // The head comes round to watch what is behind it while the tail winds up.
    const look = track(now, [[0.1, 0], [0.9, 1], [2.2, 1], [3.2, 0]]);
    const braced = track(now, [[0.1, 0], [0.8, 1], [2.3, 1], [3.1, 0]]);

    p.move = [-0.03 * rig.leg * body, rig.leg * (-0.035 - 0.03 * braced) + 0.002 * rig.leg * wave(t, 0, 2), 0];
    p.add("Hips", -0.03 * braced, -0.11 * body, 0.03 * body);
    p.add("Spine1", 0, 0.03 * body);
    p.add("Spine2", 0, 0.03 * body);
    p.add("Chest", 0.04 * braced, 0.02 * body);
    NECK.forEach((name) => {
      p.add(name, 0.07 * look, -0.2 * look, -0.025 * look);
    });
    p.add("Head", 0.1 * look, -0.25 * look);
    p.add("Jaw", 0.2 * track(now, [[1.2, 0], [1.6, 1], [2.3, 0]]));
    // The wave runs out along the tail, so the tip cracks last.
    tail(
      p,
      (i) => 0.035 * braced * (i < 2 ? 1 : 0.4),
      (i) => (0.13 + 0.035 * i) * whip(now, 0.06 * i),
    );
    return p;
  },
});
