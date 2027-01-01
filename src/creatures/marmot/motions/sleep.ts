import { solve } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, smooth, track } from "../../../lib/pose.ts";
import { carried, liftedFeet } from "../../../lib/prop.ts";
import type { Rig } from "../../../lib/rig.ts";
import { arch, shut, SIDES, tail } from "../parts.ts";

const SECONDS = 13.6;
/** Three slow breaths (s): in, out, and a rest before the next one. */
const ASLEEP = 4.9;
const BREATH = 1.8;
const BREATHS = 3;

/** How far each joint bends to roll the body up into a ball (rad). */
const CURLED = { Spine1: 0.5, Spine2: 0.6, Chest: 0.6, Neck1: 0.68, Head: 0.6 } as const;

const LEGS = ["ThighL", "ThighR", "ArmL", "ArmR"] as const;

/** Lets go of the legs, and keeps the body as high as the lowest joint needs to lie on the ground. */
function letDown(rig: Rig, p: Pose, free: number): void {
  liftedFeet(rig, p, LEGS, free);
  const solved = solve(rig, p);
  const lowest = Math.min(...[...rig.bones.values()].map((bone) => carried(rig, solved, bone.name, bone.tail).y));
  p.move[1] += Math.max(0, -lowest);
  liftedFeet(rig, p, LEGS, free);
}

/**
 * Yawns, lies down, tips over onto its side and rolls up into a ball, nose to
 * tail; it nods off and breathes slowly, then unrolls, stretches and stands.
 */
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
    const chest = track(s, [[1.5, 0], [2.3, 1], [11.7, 1], [12.3, 0]]);
    const hips = track(s, [[1.75, 0], [2.6, 1], [11.9, 1], [12.75, 0]]);
    const side = flow(s, [[2.5, 0], [2.95, 0.22], [3.4, 1.04], [3.65, 1], [10.95, 1], [11.3, 0.45], [11.7, 0]]);
    const free = track(s, [[2.15, 0], [2.65, 1], [11.35, 1], [11.9, 0]]);
    const fold = track(s, [[1.6, 0], [2.15, 1], [11.9, 1], [12.4, 0]]);
    const curl = track(s, [[2.5, 0], [4.3, 1], [10.6, 1], [11.6, 0]]);
    const tuck = track(s, [[2.9, 0], [4.55, 1], [10.5, 1], [11.5, 0]]);
    const head = track(s, [[2.7, 0], [3.3, 0.55], [3.75, 0.55], [4.6, 1], [10.3, 1], [10.8, 0.1], [11.2, 0.05], [11.6, 0]]);
    const nod = track(s, [[3.4, 0], [3.75, 1], [3.95, 0.35], [4.6, 1], [10.25, 1], [10.6, 0]]);
    const stretch = track(s, [[12, 0], [12.55, 1], [13.2, 0]]);
    let breath = 0;
    for (let i = 0; i < BREATHS; i++) {
      breath += flow(s - ASLEEP - i * BREATH, [[0, 0], [0.7, 1], [0.85, 1], [1.6, 0]]);
    }

    const low = -0.26 * leg * hips;
    const lying = 0.09 - rig.bones.get("Hips")!.head.y;
    p.move = [-0.1 * side, low + (lying - low) * smooth(side) + 0.004 * breath, 0.03 * leg * (chest - hips) - 0.06 * curl];
    const bow = (1 - side) * ((0.27 * leg * (chest - hips)) / (rig.bones.get("Chest")!.head.z - rig.bones.get("Hips")!.head.z));
    p.add("Hips", bow, -0.5 * curl, -1.57 * side);
    for (const [name, angle] of Object.entries(CURLED)) {
      const how = name === "Head" ? head : name === "Neck1" ? 0.4 * curl + 0.6 * head : curl;
      p.add(name, angle * how * (1 - 0.05 * breath));
    }
    p.add("Neck1", -0.5 * bow - 0.27 * yawn - 0.1 * stretch, -0.2 * side);
    p.add("Head", -0.3 * bow + 0.08 * nod * (1 - side) - 0.24 * yawn - 0.2 * stretch, -0.1 * side * nod, 0.12 * side * nod);
    p.add("Jaw", 0.3 * yawn + 0.2 * stretch);
    arch(p, 0.14 * breath - 0.14 * stretch);
    p.add("Snout", 0.04 * breath);
    tail(p, 0.07 * hips * (1 - tuck) - 0.12 * stretch - 0.8 * tuck, (i) => [0.3, 0.05, 0][i]! * side);

    for (const end of SIDES) {
      const inwards = end === "L" ? -1 : 1;
      p.feet["Thigh" + end] = new Foot(0, 0, -0.18 * hips);
      p.feet["Arm" + end] = new Foot(0, 0, -0.15 * chest);
      p.add("Thigh" + end, -0.7 * fold, 0.35 * inwards * fold, -0.45 * inwards * fold);
      p.add("Shin" + end, 1.1 * fold);
      p.add("Foot" + end, -0.3 * fold);
      p.add("Arm" + end, 0.6 * fold, 0, -0.35 * inwards * fold);
      p.add("Fore" + end, -1.3 * fold);
      p.add("Hand" + end, 0.6 * fold);
    }
    if (free > 0) letDown(rig, p, free);

    shut(
      p,
      track(s, [[0.55, 0], [0.7, 1], [1.4, 1], [1.55, 0]]) +
        track(s, [[3.3, 0], [3.46, 1], [3.75, 1], [3.91, 0], [4.25, 0], [4.43, 1], [10.15, 1], [10.32, 0], [10.62, 0], [10.74, 1], [10.86, 0]]) +
        track(s, [[12.1, 0], [12.25, 1], [12.8, 1], [12.95, 0]]),
    );
    const flick = track(s, [[7.9, 0], [7.98, 1], [8.06, 0], [8.14, 1], [8.26, 0]]);
    for (const end of SIDES) p.add("Ear" + end, -0.3 * nod + (end === "L" ? 0.6 * flick : 0));
    return p;
  },
});
