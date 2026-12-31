import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, track, wave } from "../../../lib/pose.ts";
import { stand } from "../../../lib/quadruped.ts";

/** Two quick bobs, then a slow one held high to show the throat. */
const UP = [[0, 0], [0.09, 1], [0.13, 0.95], [0.21, 0.12], [0.3, 1], [0.34, 0.95], [0.42, 0.05], [0.47, 0], [0.62, 1.15], [0.84, 1.1], [0.95, 0], [1, 0]] as const;
const FAN = [[0, 0], [0.11, 0.7], [0.22, 0.25], [0.32, 0.7], [0.45, 0.1], [0.62, 1], [0.86, 1], [0.97, 0], [1, 0]] as const;
/** The body goes first, the head and the tail follow. */
const HEAD_LATE = 0.018;
const DEWLAP_DOWN_PITCH = -1.3;

export default defineMotion({
  name: { ja: "腕立て伏せ", en: "Push-up display" },
  seconds: 2.8,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    stand(p);
    const at = (late: number) => track((t - late + 1) % 1, UP);
    const up = at(0);
    const head = at(HEAD_LATE);
    const show = track(t, [[0.5, 0], [0.66, 1], [0.82, 1], [0.95, 0]]);
    p.move = [0.05 * rig.leg * show, rig.leg * (0.24 * up - 0.07), -rig.leg * 0.06 * up];
    p.add("Hips", -0.1 * up);
    p.add("Spine1", -0.07 * up);
    p.add("Spine2", -0.08 * up, 0.05 * show);
    p.add("Chest", -0.1 * up, 0.06 * show, 0.06 * show);
    // The back rises to the front, the head stays level and nods against the bob.
    p.add("Neck1", -0.05 - 0.12 * head, 0.1 * show);
    p.add("Head", 0.03 + 0.3 * (head - up) + 0.2 * head, 0.12 * show, 0.12 * show);
    p.add("Dewlap", DEWLAP_DOWN_PITCH * track(t, FAN));
    p.add("Tail1", 0.1 * at(0.03));
    // Lifts the tip off the ground while the body lies low.
    p.add("Tail2", 0.05 - 0.11 * at(0.05));
    for (let i = 2; i <= 6; i++) p.add("Tail" + i, 0, 0.1 * wave(t, 0.09 * i));
    for (const side of ["L", "R"]) p.feet["Thigh" + side] = new Foot(0, 0, 0.12 * up);
    return p;
  },
});
