import { defineMotion } from "../../../lib/motion.ts";
import { Foot, track } from "../../../lib/pose.ts";
import { standing, TAILS } from "../stand.ts";

const SECONDS = 2.8;

// Lying on the belly, feet folded under: [first bone, ahead, out, heel] per leg length.
const DOWN = [
  ["ThighL", 0.27, 0.06, -0.95],
  ["ThighR", 0.22, 0.06, -0.95],
  ["ArmL", 0.33, 0.03, -1.15],
  ["ArmR", 0.4, 0.03, -1.15],
] as const;

/** How far the hips drop, per leg length. */
const SINK = 0.6;
/** How high the feet pass while they slide into place, per leg length. */
const STEP = 0.07;

/** The fore legs fold first, then the hind quarters come down. */
export default defineMotion({
  name: { ja: "伏せる", en: "Lie down" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const now = t * SECONDS;
    const leg = rig.leg;
    const front = track(now, [[0.2, 0], [1.5, 1]]);
    const rear = track(now, [[0.75, 0], [2.1, 1]]);
    // The weight gives a little when the belly meets the ground.
    const settle = track(now, [[1.9, 0], [2.15, 1], [SECONDS, 0]]);
    const p = standing(0, leg);
    // One foot after the other: the left of each pair goes first.
    const starts = { ArmL: 0.1, ArmR: 0.45, ThighL: 0.8, ThighR: 1.15 };
    for (const [name, ahead, out, heel] of DOWN) {
      const k = track(now, [[starts[name], 0], [starts[name] + 0.95, 1]]);
      const from = p.feet[name]!;
      const mix = (a: number, b: number) => a + (b - a) * k;
      p.feet[name] = new Foot(
        mix(from.ahead, ahead * leg),
        STEP * leg * Math.sin(Math.PI * k),
        mix(from.heel, heel),
        0,
        mix(from.out, out * leg),
      );
    }
    p.move[1] -= SINK * leg * rear;
    p.move[2] += 0.05 * leg * (front - rear);

    // The chest is this far in front of the hips, so the pitch lowers it on its own.
    const ahead = rig.bones.get("Chest")!.head.z - rig.bones.get("Hips")!.head.z;
    const bow = Math.asin((0.72 * SINK * leg * (front - rear)) / ahead);
    p.add("Hips", bow, 0, 0.05 * Math.sin(Math.PI * rear));
    p.add("Spine2", 0.012 * settle);
    p.add("Neck1", 0.01 * rear - 0.55 * bow + 0.012 * settle);
    p.add("Neck2", 0.01 * rear - 0.55 * bow + 0.012 * settle);
    p.add("Head", 0.05 * rear - 0.25 * bow - 0.03 * settle, 0.05 * rear);
    TAILS.forEach((name, i) => {
      const late = track(now, [[1.0 + 0.06 * i, 0], [2.2 + 0.08 * i, 1]]);
      p.add(name, 0.06 * late - 0.12 * bow, -0.05 * late);
    });
    return p;
  },
});
