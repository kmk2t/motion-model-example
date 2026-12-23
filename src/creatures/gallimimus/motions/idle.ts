import { defineMotion } from "../../../lib/motion.ts";
import { Pose, track, wave } from "../../../lib/pose.ts";
import { foot, move, NECK, TAILS } from "../shared.ts";

export default defineMotion({
  name: { ja: "待つ", en: "Idle" },
  seconds: 7,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const now = t * 7;
    const breath = wave(t, 0, 3);
    const lean = track(now, [[0, -1], [1.4, -1], [2.4, 1], [4.8, 1], [5.9, -1], [7, -1]]);
    const look = track(now, [[0, 0], [0.45, 0], [0.8, 1], [2.05, 0.9], [2.35, 0.2], [3.2, 0.2], [3.6, -0.9], [5.1, -0.8], [5.45, 0], [7, 0]]);
    const slow = track(now, [[0, 0], [0.55, 0], [1.0, 1], [2.15, 0.9], [2.7, 0.2], [3.35, 0.2], [3.9, -0.9], [5.25, -0.8], [5.8, 0], [7, 0]]);
    move(p, rig, 0, 0.09 * lean, -0.07 + 0.012 * breath);
    p.add("Hips", 0.008 * breath, 0.03 * lean, -0.035 * lean);
    p.add("Chest", -0.012 * breath, 0.03 * slow, 0.02 * lean);
    p.feet = { ThighL: foot(rig, 0.2, 0, -0.04, 0, -0.04, 0.1), ThighR: foot(rig, -0.24, 0, 0.08, 0, -0.04, 0.12) };
    NECK.forEach((name, i) => p.add(name, 0.012 * wave(t, 0.05 + 0.02 * i, 3) - (i < 3 ? 0.012 : 0), 0.07 * slow));
    p.gaze = [0.03 * wave(t, 0.1, 3) + 0.05 * Math.abs(look), 0.75 * look, 0.1 * look, 0.95];
    TAILS.forEach((name, i) => {
      p.add(name, 0.01 * wave(t, 0.03 * i, 3), -0.02 * lean + (0.02 + 0.004 * i) * wave(t, 0.05 * i, 2));
    });
    for (const [side, late] of [["L", 0], ["R", 0.3]] as const) {
      p.add("Fore" + side, 0.04 * breath + 0.1 * Math.max(0, wave(t, late, 2)) ** 6);
      p.add("Hand" + side, 0.05 * breath);
    }
    return p;
  },
});
