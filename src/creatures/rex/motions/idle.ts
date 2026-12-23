import { defineMotion } from "../../../lib/motion.ts";
import { Pose, track, wave } from "../../../lib/pose.ts";
import { foot, move, NECK, NECK_REACH, TAIL_ARCH, TAILS } from "../shared.ts";

export default defineMotion({
  name: { ja: "待つ", en: "Idle" },
  seconds: 8,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const now = t * 8;
    const breath = wave(t, 0, 3);
    const lean = track(now, [[0, -1], [1.2, -1], [2.6, 1], [5.2, 1], [6.8, -1], [8, -1]]);
    const look = track(now, [[0, 0], [0.6, 0], [1.05, 0.3], [2.3, 0.25], [2.8, 1], [3.0, 1], [3.5, -0.7], [5.6, -0.8], [6.1, 0.1], [8, 0]]);
    const slow = track(now, [[0, 0], [0.7, 0], [1.5, 0.3], [2.3, 0.3], [3.0, 0.9], [3.1, 0.9], [4.0, -0.7], [5.7, -0.8], [6.6, 0.1], [8, 0]]);
    move(p, rig, 0, 0.18 * lean, -0.17 + 0.018 * breath - 0.03 * (1 - lean * lean));
    p.add("Hips", -0.02 + 0.01 * breath, 0.04 * lean, -0.06 * lean);
    p.add("Spine1", -0.016 * breath, 0.03 * slow, 0.03 * lean);
    p.add("Chest", -0.02 * wave(t, 0.03, 3), 0.045 * slow, 0.03 * lean);
    p.feet = { ThighL: foot(rig, 0.42, 0, -0.05, 0, 0, 0.12), ThighR: foot(rig, -0.42, 0, 0.1, 0, 0, 0.16) };
    NECK.forEach((name, i) => p.add(name, NECK_REACH[i]! + 0.016 * wave(t, 0.05 + 0.02 * i, 3), 0.055 * slow));
    p.gaze = [-0.14 + 0.04 * wave(t, 0.1, 3) + 0.04 * Math.abs(look), 0.44 * look, 0.09 * look, 0.9];
    TAILS.forEach((name, i) => {
      p.add(name, TAIL_ARCH[i]! + 0.014 * wave(t, 0.03 * i, 3), -0.03 * lean + (0.028 + 0.005 * i) * wave(t, 0.05 * i, 2));
    });
    for (const [side, late] of [["L", 0], ["R", 0.3]] as const) {
      p.add("Fore" + side, 0.05 * breath + 0.16 * Math.max(0, wave(t, late, 2)) ** 6);
    }
    return p;
  },
});
