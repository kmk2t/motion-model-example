import { defineMotion } from "../../../lib/motion.ts";
import { wave } from "../../../lib/pose.ts";
import { mouth, standing, TAILS } from "../stand.ts";

/** Out of breath. One cycle is one breath. */
export default defineMotion({
  name: { ja: "疲れる", en: "Tired" },
  seconds: 1.7,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const leg = rig.leg;
    const p = standing(0, leg, 0.3, 0.069);
    const heave = wave(t);
    p.move[1] += 0.027 * leg * heave;
    for (const [name, ahead] of [["ArmL", 0.075], ["ArmR", 0.128]] as const) {
      const foot = p.feet[name]!;
      foot.ahead = ahead * leg;
      foot.out = 0.069 * leg;
    }
    p.add("Hips", -0.012 * heave);
    p.add("Spine2", -0.018 * heave);
    p.add("Chest", 0.05 - 0.035 * heave);
    p.add("Neck1", 0.13 - 0.025 * wave(t, 0.06));
    p.add("Neck2", 0.12 - 0.025 * wave(t, 0.1));
    p.add("Head", 0.02 - 0.03 * wave(t, 0.14), 0, 0.06);
    TAILS.forEach((name, i) => p.add(name, 0.05, 0.02 * wave(t, 0.1 * i)));
    mouth(p, 0.9 + 0.25 * wave(t, 0.05));
    return p;
  },
});
