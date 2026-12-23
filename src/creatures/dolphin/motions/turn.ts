import { defineMotion } from "../../../lib/motion.ts";
import { Pose, track } from "../../../lib/pose.ts";
import { pathTo } from "../../../lib/spine.ts";
import { fins, JOINTS, strokeWave } from "../spine.ts";

const heading = (t: number) => track(t, [[0.08, 0], [0.88, Math.PI / 2]]);
/** Body lengths per cycle. */
const speed = (t: number) => track(t, [[0, 1.4], [0.5, 1], [1, 1.1]]);

/** Ends facing left: when the next motion starts, turn the model itself by the same angle. */
export default defineMotion({
  name: { ja: "曲がる", en: "Turn" },
  seconds: 2.4,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    strokeWave(p, 2 * t, track(t, [[0, 1], [0.35, 0.65], [0.7, 0.65], [1, 1]]));
    // Rolls onto its side first; the head looks into the turn and the tail follows last.
    const lean = (at: number) => track(at, [[0, 0], [0.32, 1], [0.6, 1], [0.95, 0]]);
    p.add("Body", 0, heading(t), 0.95 * lean(t));
    JOINTS.forEach((name, i) => {
      const front = i < 2;
      p.add(name, 0, (front ? 0.12 : -0.09) * lean(t - 0.025 * i));
    });

    const [left, forward] = pathTo(t, heading, speed);
    p.move[0] += left * rig.length;
    p.move[2] += forward * rig.length;

    fins(p, 0.15 - 0.1 * lean(t), 0.15 * lean(t - 0.06));
    p.add("Dorsal", 0, 0, -0.12 * (lean(t) - lean(t - 0.08)));
    return p;
  },
});
