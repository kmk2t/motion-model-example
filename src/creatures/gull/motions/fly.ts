import { defineMotion } from "../../../lib/motion.ts";
import { flow, Pose, wave } from "../../../lib/pose.ts";
import { aloft, HEIGHT, reach } from "../flight.ts";
import { wings } from "../wings.ts";

// The wings are up at 0, down at 0.55 and come back up folded in the middle.
const DOWN = 0.55;
const keys = (up: number, falling: number, down: number, rising: number) =>
  [[0, up], [DOWN / 2, falling], [DOWN, down], [(1 + DOWN) / 2, rising]] as const;

const ARM_ROLL = keys(-0.58, -0.05, 0.5, -0.1);
const ARM_PITCH = keys(0, 0.24, 0.05, -0.16);
const ARM_YAW = keys(0.05, -0.18, 0, 0.2);
const ELBOW = keys(-0.12, 0, -0.1, -0.75);
const WRIST = keys(0.15, 0, 0.15, 0.95);
// The tip trails: it bends up under the load and droops while the wing is lifted.
const HAND_ROLL = [[0.1, 0], [0.36, -0.25], [0.65, 0.2], [0.9, 0.3]] as const;

export default defineMotion({
  name: { ja: "羽ばたいて飛ぶ", en: "Flap" },
  seconds: 0.5,
  loop: true,
  travel: 3.5,
  pose(t) {
    const p = new Pose();
    // The body rises on the down stroke and sinks while the wings come up.
    aloft(p, HEIGHT - 0.035 * Math.cos(2 * Math.PI * (t - 0.06)));
    wings(p, {
      arm: [flow(t, ARM_PITCH, true), flow(t, ARM_YAW, true), flow(t, ARM_ROLL, true)],
      fore: [0, flow(t, ELBOW, true), 0],
      hand: [0, flow(t, WRIST, true), flow(t, HAND_ROLL, true)],
    });
    reach(p);
    p.add("Hips", 0.05 + 0.04 * wave(t, 0.3));
    p.add("Tail1", 0.1 * wave(t, 0.55));
    p.gaze = [0.1, 0, 0, 0.9];
    return p;
  },
});
