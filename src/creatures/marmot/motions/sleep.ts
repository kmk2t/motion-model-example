import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, track, wave } from "../../../lib/pose.ts";
import { SIDES, tail } from "../parts.ts";

const SECONDS = 10;
const ASLEEP = [2.6, 7.2] as const;
const BREATHS = 3;

/** Yawns, curls up on the ground, breathes slowly, then wakes and gets up. */
export default defineMotion({
  name: { ja: "眠る", en: "Sleep" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const s = t * SECONDS;
    const leg = rig.leg;
    const yawn = track(s, [[0.2, 0], [0.6, 1], [1, 1], [1.3, 0]]);
    const down = track(s, [[1.1, 0], [2.4, 1], [8.1, 1], [9.4, 0]]);
    const curl = track(s, [[1.5, 0], [ASLEEP[0], 1], [ASLEEP[1], 1], [8.3, 0]]);
    const wake = track(s, [[7.3, 0], [7.7, 1], [8.6, 0]]);
    const asleep = (s - ASLEEP[0]) / (ASLEEP[1] - ASLEEP[0]);
    const breath = asleep > 0 && asleep < 1 ? (1 - Math.cos(2 * Math.PI * BREATHS * asleep)) / 2 : 0;

    p.move = [0, -0.25 * leg * down + 0.035 * leg * breath, 0];
    // The paws stay where they are; only the wrists and heels fold down.
    for (const side of SIDES) {
      p.feet["Thigh" + side] = new Foot(0, 0, -0.18 * down);
      p.feet["Arm" + side] = new Foot(0, 0, -0.15 * down);
    }
    p.add("Spine1", -0.03 * breath, 0.16 * curl);
    p.add("Spine2", 0.05 * breath + 0.05 * curl, 0.2 * curl);
    p.add("Chest", 0.08 * curl, 0.2 * curl);
    p.add("Neck1", 0.2 * curl - 0.35 * yawn - 0.35 * wake, 0.5 * curl, 0.15 * curl);
    p.add("Head", 0.18 * curl - 0.35 * yawn - 0.15 * wake + 0.02 * wave(t, 0, 5) * wake, 0.55 * curl, 0.2 * curl);
    p.add("Jaw", 0.5 * yawn);
    tail(p, 0.02 * curl, () => -0.55 * curl);
    for (const side of SIDES) p.add("Ear" + side, -0.3 * curl);
    return p;
  },
});
