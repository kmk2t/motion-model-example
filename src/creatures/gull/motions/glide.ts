import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { aloft, HEIGHT, reach } from "../flight.ts";
import { wings } from "../wings.ts";

export default defineMotion({
  name: { ja: "滑空する", en: "Glide" },
  seconds: 4,
  loop: true,
  travel: 24,
  pose(t) {
    const p = new Pose();
    const rise = wave(t, 0.1);
    const climb = wave(t, -0.15);
    const bank = 0.26 * wave(t, 0.25);
    aloft(p, HEIGHT + 0.1 * rise);
    p.move[0] = -0.22 * wave(t, 0.5);
    // Held out in a shallow M that flattens in the lift and sharpens in the sink,
    // with the tips working against each gust.
    wings(p, {
      arm: [0.02 - 0.05 * climb, 0.08 + 0.07 * rise, -0.2 - 0.09 * rise],
      fore: [0, -0.12 - 0.1 * rise, 0.1],
      hand: [0.07 * wave(t, 0.15, 3), 0.3 + 0.14 * rise + 0.05 * wave(t, 0.3, 3), 0.2 + 0.1 * wave(t, 0.12, 2)],
    });
    reach(p);
    p.add("Hips", 0.04 - 0.09 * climb, 0.1 * wave(t, 0.25), bank);
    p.add("Neck1", 0.05 * climb, 0, -0.5 * bank);
    p.add("Tail1", 0.1 * climb + 0.05 * wave(t, 0.4, 3), -0.12 * wave(t, 0.2), -0.8 * bank);
    p.gaze = [0.1, 0, 0, 0.9];
    return p;
  },
});
