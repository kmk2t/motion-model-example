import { defineMotion } from "../../../lib/motion.ts";
import { track } from "../../../lib/pose.ts";
import { mouth } from "../stand.ts";
import lie from "./lie.ts";

const SECONDS = 8;

/**
 * Wakes on its belly and gets up hind quarters first, shakes its head and lies
 * down again, so that the replay starts where this ends.
 */
export default defineMotion({
  name: { ja: "起き上がる", en: "Get up" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const s = t * SECONDS;
    // How far down it is: getting up is lying down played backwards.
    const lying = track(s, [[0.9, 1], [3.7, 0], [5.4, 0], [SECONDS, 1]]);
    const p = lie.pose(lying, rig);
    // Resting, it holds the belly just off the ground.
    p.move[1] += 0.04 * rig.leg * lying;
    // The head comes up first, and higher still as the hind quarters heave off the ground.
    const look = track(s, [[0.2, 0], [0.7, 1], [1.1, 0]]);
    const heave = track(s, [[1, 0], [1.6, 1], [2.6, 0]]);
    const shake = track(s, [[3.8, 0], [4.1, 1], [4.8, 1], [5.2, 0]]);
    const swing = shake * Math.sin((s - 3.8) * 11);
    p.add("Neck1", -0.1 * look - 0.06 * heave, 0.05 * swing);
    p.add("Neck2", -0.08 * look - 0.04 * heave, 0.08 * swing);
    p.add("Head", -0.1 * look, 0.14 * swing, 0.2 * swing);
    mouth(p, 0.8 * look);
    return p;
  },
});
