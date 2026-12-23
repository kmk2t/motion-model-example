import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, track } from "../../../lib/pose.ts";
import { feelers, TRIPODS } from "../legs.ts";

export default defineMotion({
  name: { ja: "角を持ち上げる", en: "Heave the horn" },
  seconds: 2.8,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    for (const [name] of TRIPODS) p.feet[name] = new Foot();
    const lift = flow(t, [[0, 0], [0.24, -0.55], [0.32, -0.55], [0.44, 1.12], [0.52, 0.94], [0.62, 1], [0.72, 1], [0.95, 0]]);
    const up = Math.max(0, lift);
    const down = Math.max(0, -lift);
    p.move = [0, leg * (0.14 * up - 0.08 * down), leg * (-0.1 * up + 0.1 * down)];
    p.add("Hips", -0.2 * up + 0.05 * down);
    p.add("Chest", -0.2 * up + 0.06 * down);
    p.add("Head", -0.55 * up + 0.16 * down);
    const shake = track(t, [[0.56, 0], [0.6, 1], [0.66, -0.8], [0.72, 0]]);
    p.add("Head", 0, 0.14 * shake, 0.1 * shake);
    feelers(p, t, 3);
    return p;
  },
});
