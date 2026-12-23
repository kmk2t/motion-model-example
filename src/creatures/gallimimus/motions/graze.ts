import { defineMotion } from "../../../lib/motion.ts";
import { Pose, track, wave } from "../../../lib/pose.ts";
import { bump, foot, move, NECK, TAILS } from "../shared.ts";

const SECONDS = 6;
const PECKS = [0.8, 1.45, 2.1, 4.3, 4.95];
const BEND = [0.42, 0.46, 0.4, 0.26, 0.1, -0.06];

export default defineMotion({
  name: { ja: "草を食べる", en: "Graze" },
  seconds: SECONDS,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const now = t * SECONDS;
    const peck = PECKS.reduce((sum, at) => sum + bump(now, at, 0.17), 0);
    const snap = PECKS.reduce((sum, at) => sum + bump(now, at - 0.12, 0.1), 0);
    // Between two rounds the head comes up to chew and look around.
    const up = track(now, [[0, 0], [2.3, 0], [2.85, 1], [3.55, 1], [4.05, 0], [SECONDS, 0]]);
    const chew = up * Math.max(0, Math.sin(now * 14));
    const aside = track(now, [[0, 0], [0.7, 0.5], [2.2, 0.5], [2.9, -0.2], [3.4, 0.4], [4.1, -0.6], [5.0, -0.6], [SECONDS, 0]]);
    move(p, rig, -0.16 + 0.06 * up, 0.04 * wave(t), -0.3 + 0.12 * up - 0.03 * peck);
    p.add("Hips", 0.2 - 0.1 * up + 0.015 * peck);
    p.add("Spine1", 0.04, 0.03 * aside);
    p.add("Chest", 0.05 - 0.04 * up, 0.05 * aside);
    p.feet = { ThighL: foot(rig, 0.42, 0, -0.04, 0, 0.02, 0.08), ThighR: foot(rig, -0.2, 0, 0.1, 0, 0.02, 0.14) };
    NECK.forEach((name, i) => p.add(name, BEND[i]! * (1 - 0.62 * up) - 0.03 + 0.035 * peck, 0.09 * aside));
    p.gaze = [0.95 - 0.75 * up + 0.08 * peck, 0.4 * aside + 0.25 * aside * up, 0, 0.9];
    p.add("Jaw", 0.16 * snap + 0.07 * chew);
    TAILS.forEach((name, i) => p.add(name, (i < 4 ? -0.04 : -0.01) * (1 - 0.4 * up), (0.02 + 0.005 * i) * wave(t, 0.05 * i)));
    for (const side of ["L", "R"]) {
      p.add("Arm" + side, -0.12);
      p.add("Hand" + side, 0.05 * wave(t, 0.1, 2));
    }
    return p;
  },
});
