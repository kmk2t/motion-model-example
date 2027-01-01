import { defineMotion } from "../../../lib/motion.ts";
import { Pose, track, wave } from "../../../lib/pose.ts";
import { foot, move, NECK, TAILS } from "../shared.ts";

const SECONDS = 4.4;
const TURN = 0.8;
const RETURN = 3;

/** Something behind: a dip, the head whips round over the left shoulder, holds, and comes back. */
export default defineMotion({
  name: { ja: "振り返る", en: "Look back" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const s = t * SECONDS;
    const round = (late: number) => track(s - late, [[TURN, 0], [TURN + 0.6, 1], [RETURN, 1], [RETURN + 0.8, 0]]);
    const [head, neck, chest] = [round(0), round(0.12), round(0.3)];
    const ready = track(s, [[0.3, 0], [0.65, 1], [1.05, 0]]);
    const peer = track(s, [[1.9, 0], [2.2, 1], [2.6, 1], [2.9, 0]]);

    move(p, rig, -0.04 * chest, 0.1 * chest, -0.07 - 0.05 * ready);
    p.feet = { ThighL: foot(rig, 0.2, 0, -0.04, 0, -0.04, 0.1), ThighR: foot(rig, -0.24, 0, 0.08, 0, -0.04, 0.12) };
    p.add("Hips", 0.02 * ready, 0.08 * chest, -0.05 * chest);
    p.add("Spine1", 0, 0.14 * chest);
    p.add("Chest", 0.04 * ready, 0.2 * chest);
    NECK.forEach((name) => p.add(name, 0.07 * ready - 0.02 * peer, 0.27 * neck - 0.03 * ready));
    p.gaze = [0.12 * ready - 0.08 * peer, 2.75 * head - 0.15 * ready, -0.18 * peer, 0.95];
    p.add("Jaw", 0.08 * peer);
    TAILS.forEach((name, i) => p.add(name, -0.01 * chest, -0.035 * chest + 0.01 * wave(t, 0.05 * i, 2)));
    return p;
  },
});
