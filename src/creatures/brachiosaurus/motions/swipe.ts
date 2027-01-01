import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, track, wave } from "../../../lib/pose.ts";
import { bump, stand } from "../../../lib/quadruped.ts";
import { NECK, tail } from "../common.ts";

const SECONDS = 3.8;

/** Negative is wound up to the right, positive thrown through to the left. */
const whip = (now: number) => flow(now, [[0.1, 0], [1.1, -0.8], [1.4, -0.9], [1.85, 1], [2.2, 0.9], [2.95, -0.1], [3.5, 0]]);
/** Where the neck and head turn: the other way from the tail, positive to the left. */
const glance = (now: number) => flow(now, [[0.05, 0], [0.9, 1], [1.4, 1], [1.95, -0.55], [2.3, -0.4], [3.3, 0]]);

/** The tail is lifted high to wind up, comes down low through the strike and flies up on the other side. */
const lift = (now: number) => flow(now, [[0.1, 0], [1.1, 1], [1.35, 1], [1.63, 0], [1.95, 1.15], [2.2, 1.1], [2.95, -0.05], [3.5, 0]]);

export default defineMotion({
  name: { ja: "尾を振り払う", en: "Tail swipe" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    stand(p);
    const now = t * SECONDS;
    const body = whip(now);
    const braced = track(now, [[0.1, 0], [0.9, 1], [2.3, 1], [3.3, 0]]);
    // Looks back over the left shoulder, then the neck is thrown the other way against the tail.
    const look = glance(now);
    // All the weight comes down as the tail cracks.
    const jolt = track(now, [[1.55, 0], [1.85, 1], [2.5, 0]]);

    // The left hind foot steps out to stand wide, and back in at the end.
    const wide = track(now, [[0.35, 0], [0.8, 1], [2.75, 1], [3.2, 0]]);
    const stepping = bump(now, 0.575, 0.225) + bump(now, 2.975, 0.225);
    p.feet["ThighL"] = new Foot(-0.06 * leg * wide, 0.09 * leg * stepping, 0.2 * stepping, 0.2 * stepping, 0.12 * leg * wide);

    p.move = [
      leg * (0.05 * wide - 0.07 * body * braced - 0.05 * bump(now, 0.5, 0.35)),
      leg * (-0.045 - 0.035 * braced - 0.04 * jolt) + 0.002 * leg * wave(t, 0, 2),
      0.03 * leg * jolt,
    ];
    p.add("Hips", 0.05 * lift(now) - 0.05 * jolt, -0.2 * body, 0.06 * body);
    p.add("Spine1", 0, 0.05 * body);
    p.add("Spine2", 0, 0.06 * body, -0.02 * body);
    p.add("Chest", -0.03 * lift(now) + 0.06 * jolt, 0.06 * body, -0.03 * body);
    const down = Math.abs(look);
    NECK.forEach((name, i) => {
      const late = glance(now - 0.05 * i);
      p.add(name, [0.14, 0.1, 0.05, 0.02, 0][i]! * (0.5 * down + 0.5 * braced) + 0.03 * jolt, 0.21 * late, -0.02 * late);
    });
    p.add("Head", 0.08 * down, 0.3 * look, 0.1 * look);
    p.add("Jaw", 0.4 * track(now, [[1.3, 0], [1.65, 1], [2.1, 1], [2.6, 0]]));
    // The wave runs out along the tail, so the tip cracks last.
    tail(
      p,
      (i) => [0.14, 0.15, 0.16, 0.16, 0.15, 0.14][i]! * lift(now - 0.05 * i),
      (i) => (0.29 + 0.06 * i) * whip(now - 0.055 * i),
    );
    return p;
  },
});
