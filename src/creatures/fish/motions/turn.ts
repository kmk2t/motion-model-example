import { defineMotion } from "../../../lib/motion.ts";
import { Pose, track, wave } from "../../../lib/pose.ts";
import { pathTo } from "../../../lib/spine.ts";
import { curl, fins, swimWave } from "../spine.ts";

/** The head goes first, the middle follows and the tail comes round last. */
const heading = (t: number) => track(t, [[0.06, 0], [0.62, Math.PI / 2]]);
/** Body lengths per cycle: slows down in the bend, then the tail pushes off. */
const speed = (t: number) => track(t, [[0, 0.9], [0.3, 0.4], [0.6, 1.1], [1, 0.7]]);

/** Ends facing left: when the next motion starts, turn the model itself by the same angle. */
export default defineMotion({
  name: { ja: "曲がる", en: "Turn" },
  seconds: 1.2,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    curl(
      p,
      track(t, [[0, 0], [0.22, 0.38], [0.55, -0.06], [0.75, 0]]),
      track(t, [[0.04, 0], [0.33, 0.44], [0.62, -0.14], [0.82, 0]]),
    );
    swimWave(p, 2 * t, track(t, [[0, 0.8], [0.15, 0], [0.55, 0], [0.8, 1]]));
    p.add("Body", 0, heading(t), track(t, [[0.05, 0], [0.3, 0.3], [0.65, 0]]));

    const [left, forward] = pathTo(t, heading, speed);
    p.move[0] += left * rig.length;
    p.move[2] += forward * rig.length;

    // The inner fin is held out as a brake, the outer one stays folded.
    const brake = track(t, [[0.02, 0], [0.22, 1], [0.6, 0]]);
    fins(p, 0.55 - 0.75 * brake, 0.1 * wave(t, 0, 2), 0.55 + 0.25 * brake, -0.1 * wave(t, 0, 2));
    return p;
  },
});
