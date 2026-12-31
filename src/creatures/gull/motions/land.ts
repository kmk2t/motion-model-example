import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, smooth, track } from "../../../lib/pose.ts";
import { HEIGHT, reach, tuck } from "../flight.ts";
import { fold, type Wing, wings } from "../wings.ts";

const SECONDS = 3;
/** When the feet touch the ground. */
const TOUCH = 1.7;
/** How far behind its landing place the bird starts (m). */
const APPROACH = 1.3;

/**
 * Braking strokes: the wings sweep from high behind to low in front. `bent` is
 * how far the air bends the tips up. Without it a tip is half a turn away from
 * where it folds to, and a change to another motion may swing it through the ground.
 */
function braking(beat: number, strength: number, bent: number): Wing {
  const swing = Math.cos(2 * Math.PI * beat);
  return {
    arm: [-0.35 * strength, -0.25 * strength * (1 - swing), -0.15 - 0.6 * swing * strength],
    fore: [0, -0.25 - 0.15 * strength * (1 - swing), 0],
    hand: [0, 0.3 + 0.2 * strength * (1 - swing), 0.3 * strength * Math.sin(2 * Math.PI * beat) - 0.45 * bent],
  };
}

export default defineMotion({
  name: { ja: "降りて止まる", en: "Land" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const time = t * SECONDS;
    const height = flow(time, [[0, HEIGHT], [0.6, 0.56], [1.2, 0.2], [TOUCH, 0]]);
    const ahead = flow(time, [[0, -APPROACH], [0.6, -0.65], [1.2, -0.2], [TOUCH, -0.03], [2, 0]]);
    const give = track(time, [[TOUCH, 0], [TOUCH + 0.16, 1], [TOUCH + 0.6, 0]]);
    p.move = [0, height - 0.22 * rig.leg * give - 0.05 * rig.leg, ahead];

    // The feet swing forward under the body before they are put down.
    const down = track(time, [[0.8, 0], [1.35, 1]]);
    for (const side of ["L", "R"]) {
      const flying = time < TOUCH;
      p.feet["Thigh" + side] = flying ? new Foot(ahead * (1 - smooth((time - 1.2) / 0.5)), height) : new Foot();
      p.loose["Thigh" + side] = 1 - down;
    }
    tuck(p, 1 - down);

    const rear = flow(time, [[0.35, 0], [1.3, 1], [TOUCH + 0.1, 0.8], [2.7, 0]]);
    p.add("Hips", 0.05 - 0.6 * rear);
    p.add("Tail1", -0.45 * rear + 0.15 * give);
    reach(p, track(time, [[0.5, 1], [1.2, 0]]));
    p.add("Neck1", 0.25 * rear);
    p.add("Neck2", 0.2 * rear);
    p.gaze = [track(time, [[0.6, 0.1], [1.3, 0.3], [2.2, 0], [2.5, -0.12], [SECONDS, 0.05]]), 0, 0, 0.9];

    const beat = Math.max(0, time - 0.55) / 0.42;
    const strength = track(time, [[0.5, 0], [0.9, 1], [TOUCH, 1], [TOUCH + 0.45, 0.2]]);
    const folding = track(time, [[TOUCH + 0.25, 0], [TOUCH + 1.15, 1]]);
    const bent = track(time, [[0.9, 0], [1.25, 1], [TOUCH + 0.4, 1], [TOUCH + 0.9, 0]]);
    wings(p, fold(braking(beat, strength, bent), folding));
    return p;
  },
});
