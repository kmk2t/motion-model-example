import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, track, wave } from "../../../lib/pose.ts";

// Two quick bobs and a slow one, with the throat fan out.
const UP = [[0, 0], [0.12, 1], [0.22, 0.15], [0.34, 1], [0.46, 0.1], [0.66, 1.1], [0.82, 1.05], [0.95, 0], [1, 0]] as const;
const FAN = [[0, 0], [0.12, 1], [0.24, 0.3], [0.36, 1], [0.5, 0.3], [0.66, 1], [0.84, 1], [0.97, 0], [1, 0]] as const;

export default defineMotion({
  name: { ja: "腕立て伏せ", en: "Push-up display" },
  seconds: 2.4,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    for (const name of ["ThighL", "ThighR", "ArmL", "ArmR"]) p.feet[name] = new Foot();
    const up = track(t, UP);
    p.move = [0, rig.leg * 0.14 * up, 0];
    p.add("Hips", -0.14 * up);
    p.add("Spine1", -0.1 * up);
    p.add("Chest", -0.12 * up);
    p.add("Neck1", -0.2 * up);
    p.add("Head", 0.2 * up);
    p.add("Dewlap", -1.35 * track(t, FAN));
    p.add("Tail1", 0.14 * up);
    for (let i = 2; i <= 5; i++) p.add("Tail" + i, 0, 0.07 * wave(t, 0.1 * i));
    return p;
  },
});
