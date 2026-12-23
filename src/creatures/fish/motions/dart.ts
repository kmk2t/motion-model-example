import { defineMotion } from "../../../lib/motion.ts";
import { Pose, track } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { curl, fins, PER_BEAT, swimWave } from "../spine.ts";

const LENGTHS = 3;
/** The tail pushes off here; before that the fish only bends. */
const PUSH = 0.13;

/** Share of the way covered: a sudden burst that runs out into a glide. */
function covered(t: number): number {
  const u = Math.max(0, (t - PUSH) / (1 - PUSH));
  return 0.75 * (1 - (1 - u) ** 4 * (1 + 4 * u)) + 0.25 * u * u * (2 - u);
}

export default defineMotion({
  name: { ja: "逃げる", en: "Dart" },
  seconds: 1.2,
  loop: false,
  travel: LENGTHS * createRig(creature.rig).length,
  pose(t, rig) {
    const p = new Pose();
    // A hard C to the left, then the tail whips across to the right.
    curl(
      p,
      track(t, [[0, 0], [0.12, 0.45], [0.25, -0.1], [0.36, 0]]),
      track(t, [[0, 0], [0.14, 0.52], [0.27, -0.24], [0.4, 0]]),
    );
    p.add("Body", 0, track(t, [[0, 0], [0.13, -0.15], [0.27, 0.08], [0.4, 0]]));
    // The beats follow the distance, so they are quick in the burst and die out in the glide.
    const beat = (LENGTHS * covered(t)) / PER_BEAT;
    swimWave(p, beat, track(t, [[0.22, 0], [0.36, 1.25], [0.55, 0.9], [1, 0.15]]));
    p.move[2] += LENGTHS * rig.length * (covered(t) - t);
    fins(p, track(t, [[0, 0.5], [0.1, 0.1], [0.25, 1], [0.7, 1], [1, 0.5]]), 0);
    return p;
  },
});
