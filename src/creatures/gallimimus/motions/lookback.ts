import { defineMotion } from "../../../lib/motion.ts";
import { flow, Pose, smooth, track, wave } from "../../../lib/pose.ts";
import { bump, foot, move, NECK, TAILS } from "../shared.ts";

const SECONDS = 6.5;
const TURN = 0.85;
const RETURN = 3.6;
/** The heavy trunk takes this much longer to come round than the head (s). */
const HEAVY = 0.4;
/** How long after the head each part follows (s). The neck unrolls from the head down. */
const LATE = { neck: 0.05, chest: 0.34, spine: 0.42, hips: 0.5, tail: 0.075 };
/** How far the trunk turns (rad). */
const CHEST = 0.3;
const SPINE = 0.2;
const HIPS = 0.34;
/** The outer foot steps round under the turning hips, and back. */
const STEP = [[1.45, 2.05], [RETURN + 0.65, RETURN + 1.25]] as const;

/** From 0 to 1 and back, a little too far each time. */
function round(s: number, over: number, longer = 0): number {
  return flow(s, [
    [TURN, 0],
    [TURN + 0.5 + longer, 1 + over],
    [TURN + 0.95 + longer, 1],
    [RETURN, 1],
    [RETURN + 0.6 + longer, -over],
    [RETURN + 1.1 + longer, 0],
  ]);
}

/** Something behind: a dip, the head whips round over the left shoulder, and the rest of the body comes after it. */
export default defineMotion({
  name: { ja: "振り返る", en: "Look back" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const s = t * SECONDS;
    const turned = (late: number) => round(s - late, 0.12);
    const heavy = (late: number) => round(s - late, 0.08, HEAVY);
    const [chest, hips] = [heavy(LATE.chest), heavy(LATE.hips)];
    const ready = track(s, [[0.25, 0], [0.68, 1], [1.05, 0]]);
    const peer = track(s, [[1.9, 0], [2.3, 1], [RETURN - 0.25, 1], [RETURN + 0.1, 0]]);
    const breath = wave(t, 0, 3);

    let out = 0;
    let lifted = 0;
    STEP.forEach(([from, to], i) => {
      const u = Math.max(0, Math.min(1, (s - from) / (to - from)));
      out += (i ? -1 : 1) * smooth(u);
      lifted += Math.sin(Math.PI * u);
    });
    // Onto the inner leg before the outer one moves, then between the two.
    const over = track(s, [[1, 0], [1.45, 1], [2.2, 0.35], [RETURN + 0.2, 0.35], [RETURN + 0.65, 1], [RETURN + 1.7, 0]]);
    move(p, rig, 0.1 * out - 0.05 * ready, 0.14 * over, -0.07 - 0.13 * ready - 0.05 * lifted + 0.01 * breath);
    p.feet = {
      ThighL: foot(rig, 0.2, 0, -0.04, 0, -0.04, 0.1),
      ThighR: foot(rig, -0.24 + 0.62 * out, 0.36 * lifted, 0.08 * (1 - out) + 0.45 * lifted, 0.3 * lifted, -0.04 - 0.1 * out, 0.12 - 0.4 * out),
    };

    p.add("Hips", 0.05 * ready - 0.03 * peer + 0.006 * breath, HIPS * hips, 0.1 * (heavy(LATE.hips - 0.15) - 0.45 * hips));
    p.add("Spine1", 0, SPINE * heavy(LATE.spine), 0.03 * chest);
    p.add("Chest", 0.05 * ready - 0.04 * peer - 0.01 * breath, CHEST * chest, 0.05 * chest);
    NECK.forEach((name, i) => {
      const from = LATE.neck * (NECK.length - i);
      // Gathers low, then stands tall to see.
      p.add(name, (i < 3 ? 0.13 : 0.02) * ready - (i < 3 ? 0.05 : -0.03) * peer, 0.19 * turned(from) - 0.03 * ready);
    });
    // Birds look in jerks: one eye, then the other.
    const jerk = flow(s, [[2.15, 0], [2.25, 1], [2.72, 1], [2.82, -0.5], [3.1, -0.5], [3.2, 0]]);
    p.gaze = [0.12 * ready - 0.06 * peer + 0.05 * jerk, 2.7 * round(s, 0.04) - 0.15 * ready - 0.24 * jerk, -0.16 * peer * (1 + jerk), 0.95];
    p.add("Jaw", 0.09 * bump(s, 2.5, 0.14) + 0.06 * ready);

    // The tail is dragged along: every bone takes the turn of the hips a moment after the one before.
    const pulled = (i: number) => 2.1 * HIPS * heavy(LATE.hips + LATE.tail * i);
    TAILS.forEach((name, i) => {
      const lift = flow(s - 0.06 * i, [[0.25, 0], [0.7, 1], [1.2, -0.5], [1.7, 0], [RETURN, 0], [RETURN + 0.6, 0.5], [RETURN + 1.2, 0]]);
      const settled = -0.05 * heavy(LATE.hips + LATE.tail * i);
      p.add(name, 0.022 * lift, pulled(i + 1) - pulled(i) + settled + 0.01 * wave(t, 0.05 * i, 2));
    });
    for (const side of ["L", "R"]) {
      p.add("Arm" + side, 0.16 * ready + 0.12 * lifted);
      p.add("Fore" + side, -0.24 * ready - 0.1 * peer);
      p.add("Hand" + side, 0.3 * ready);
    }
    return p;
  },
});
