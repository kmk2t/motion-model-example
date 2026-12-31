import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, track, wave } from "../../../lib/pose.ts";

export default defineMotion({
  name: { ja: "虫にかみつく", en: "Snap at an insect" },
  seconds: 2,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    for (const name of ["ThighL", "ThighR", "ArmL", "ArmR"]) p.feet[name] = new Foot();
    // Eases back, shoots forward, holds, and settles.
    const lunge = track(t, [[0, 0], [0.32, -0.6], [0.4, -0.65], [0.5, 1], [0.66, 0.9], [0.92, 0]]);
    const gape = track(t, [[0.3, 0], [0.45, 1], [0.52, 0], [0.62, 0.3], [0.68, 0], [0.74, 0.3], [0.8, 0]]);
    const look = track(t, [[0, 0], [0.14, 1], [0.42, 1], [0.6, 0]]);
    const low = track(t, [[0, 0], [0.34, 1], [0.6, 0.3], [0.9, 0]]);
    p.move = [0, -rig.leg * 0.08 * low, rig.leg * 0.3 * lunge];
    p.add("Hips", 0.04 * low, 0.1 * look);
    p.add("Chest", 0, -0.14 * look);
    p.add("Neck1", -0.1 * low + 0.15 * Math.max(0, lunge), -0.1 * look);
    p.add("Head", -0.25 * gape, -0.1 * look);
    p.add("Jaw", 0.6 * gape);
    // The tail tip trembles while it takes aim.
    const aim = track(t, [[0.1, 0], [0.2, 1], [0.36, 1], [0.45, 0]]);
    for (let i = 3; i <= 5; i++) p.add("Tail" + i, 0, 0.25 * aim * wave(t, 0.08 * i, 8));
    return p;
  },
});
