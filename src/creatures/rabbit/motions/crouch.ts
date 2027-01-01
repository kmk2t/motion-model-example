import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, track, wave } from "../../../lib/pose.ts";
import { ear, SIDES } from "../common.ts";

const SECONDS = 4.6;

/**
 * Something is heard: it starts up with pricked ears, then flattens itself to
 * the ground with the ears along its back, holds still, and rises with care.
 */
export default defineMotion({
  name: { ja: "しゃがむ", en: "Crouch" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const s = t * SECONDS;
    const leg = rig.leg;
    const alert = track(s, [[0.15, 0], [0.4, 1], [0.85, 1], [1.1, 0]]);
    const down = track(s, [[0.9, 0], [1.35, 1.06], [1.55, 1], [3.1, 1], [3.85, 0]]);
    // The head comes up first, to look round while the body still lies low.
    const peek = track(s, [[2.7, 0], [3.05, 1], [3.5, 1], [4.2, 0]]);
    const look = track(s, [[2.9, 0], [3.1, 1], [3.4, -1], [3.75, 0]]);
    const breath = down * (1 - peek) * wave(t, 0, 14);

    for (const name of ["ThighL", "ThighR", "ArmL", "ArmR"]) p.feet[name] = new Foot();
    p.move = [0, leg * (-0.02 * alert - 0.31 * down + 0.008 * breath), leg * (-0.04 * alert + 0.02 * down)];
    p.add("Hips", -0.07 * alert + 0.04 * down);
    p.add("Spine1", -0.08 * alert - 0.04 * down);
    p.add("Spine2", 0.04 * down + 0.012 * breath);
    p.add("Chest", -0.05 * alert + 0.12 * down);
    p.add("Neck1", -0.25 * alert + 0.22 * down - 0.32 * peek, 0.2 * look);
    p.add("Neck2", -0.15 * alert + 0.1 * down - 0.25 * peek, 0.25 * look);
    p.add("Head", 0.12 * alert - 0.3 * down + 0.18 * peek, 0.3 * look);
    p.add("Nose", 0.25 * down * wave(t, 0, 22));
    p.add("Tail1", -0.5 * down);
    for (const [side] of SIDES) {
      const first = side === "L" ? 1 : 0;
      // One ear goes up before the other.
      const up = track(s, [[3.0 + 0.3 * (1 - first), 0], [3.35 + 0.3 * (1 - first), 1]]);
      const flat = down * (1 - up);
      ear(p, side, -0.15 * alert + 1.5 * flat, 0.1 * flat, 0.35 * flat);
    }
    return p;
  },
});
