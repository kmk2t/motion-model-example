import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, track } from "../../../lib/pose.ts";
import { arch, shut, SIDES, tail } from "../parts.ts";

const SECONDS = 13.6;
/** Three slow breaths (s): in, out, and a rest before the next one. */
const ASLEEP = 4.9;
const BREATH = 1.8;
const BREATHS = 3;

/** Yawns, lies down, curls up nose to tail, nods off and breathes slowly; then wakes, stretches and stands. */
export default defineMotion({
  name: { ja: "眠る", en: "Sleep" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const s = t * SECONDS;
    const leg = rig.leg;
    const yawn = flow(s, [[0.25, 0], [0.85, 1], [1.25, 0.95], [1.65, 0]]);
    // The chest goes down before the hips, and the hips are the last to come up.
    const chest = track(s, [[1.6, 0], [2.7, 1], [11.1, 1], [12.1, 0]]);
    const hips = track(s, [[1.95, 0], [3.2, 1], [11.5, 1], [12.7, 0]]);
    const curl = track(s, [[2.5, 0], [4.1, 1], [10.9, 1], [12, 0]]);
    const tuck = track(s, [[2.9, 0], [4.5, 1], [10.7, 1], [11.8, 0]]);
    const head = track(s, [[2.6, 0], [4.3, 1], [10.35, 1], [10.95, 0.25], [11.4, 0.2], [12, 0]]);
    const nod = track(s, [[3.6, 0], [3.95, 1], [4.1, 0.35], [4.75, 1], [10.3, 1], [10.7, 0]]);
    const stretch = track(s, [[11.9, 0], [12.5, 1], [13.2, 0]]);
    let breath = 0;
    for (let i = 0; i < BREATHS; i++) {
      breath += flow(s - ASLEEP - i * BREATH, [[0, 0], [0.7, 1], [0.85, 1], [1.6, 0]]);
    }

    p.move = [0, leg * (-0.26 * hips + 0.008 * breath), 0.03 * leg * (chest - hips)];
    for (const side of SIDES) {
      p.feet["Thigh" + side] = new Foot(0, 0, -0.18 * hips);
      // The fore paws step to the left under the chest as it swings round, and back.
      const [there, back] = side === "L" ? [2.6, 11.5] : [3, 11.1];
      const [u, v] = [track(s, [[there, 0], [there + 0.4, 1]]), track(s, [[back, 0], [back + 0.4, 1]])];
      const lifted = Math.sin(Math.PI * u) + Math.sin(Math.PI * v);
      p.feet["Arm" + side] = new Foot(0, 0.07 * leg * lifted, -0.15 * chest + 0.2 * lifted, 0, (side === "L" ? 0.16 : -0.1) * leg * (u - v));
    }
    const bow = (0.27 * leg * (chest - hips)) / (rig.bones.get("Chest")!.head.z - rig.bones.get("Hips")!.head.z);
    p.add("Hips", bow, -0.3 * curl, -0.05 * curl);
    p.add("Spine1", 0.02 * curl, 0.27 * curl);
    p.add("Spine2", 0.06 * curl, 0.3 * curl);
    p.add("Chest", 0.08 * curl, 0.28 * curl);
    p.add("Neck1", -0.5 * bow + 0.2 * head + 0.1 * nod - 0.27 * yawn - 0.1 * stretch, 0.5 * head, 0.12 * head);
    p.add("Head", -0.3 * bow + 0.16 * head + 0.12 * nod - 0.24 * yawn - 0.2 * stretch, 0.55 * head, 0.16 * head);
    p.add("Jaw", 0.3 * yawn + 0.2 * stretch);
    arch(p, 0.12 * breath - 0.14 * stretch);
    p.add("Snout", 0.04 * breath);
    tail(p, 0.08 * tuck + 0.07 * hips * (1 - tuck) - 0.12 * stretch, (i) => [-0.6, -0.7, -0.6][i]! * tuck);

    shut(
      p,
      track(s, [[0.55, 0], [0.7, 1], [1.4, 1], [1.55, 0]]) +
        track(s, [[3.5, 0], [3.66, 1], [3.95, 1], [4.11, 0], [4.45, 0], [4.63, 1], [10.25, 1], [10.42, 0], [10.72, 0], [10.84, 1], [10.96, 0]]) +
        track(s, [[12.1, 0], [12.25, 1], [12.8, 1], [12.95, 0]]),
    );
    const flick = track(s, [[7.9, 0], [7.98, 1], [8.06, 0], [8.14, 1], [8.26, 0]]);
    for (const side of SIDES) p.add("Ear" + side, -0.3 * nod + (side === "R" ? 0.5 * flick : 0));
    return p;
  },
});
