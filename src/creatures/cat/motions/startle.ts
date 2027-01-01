import { defineMotion } from "../../../lib/motion.ts";
import { Foot, flow, Pose, smooth, track } from "../../../lib/pose.ts";
import type { Rig } from "../../../lib/rig.ts";
import { bristle, bump, ears, tail } from "../common.ts";

const SECONDS = 4.2;
/** When the paws leave the ground and come down again: about as long as a fall from that height takes. */
const OFF = 0.5;
const DOWN = 0.96;
/** The rise of the jump, how far back it lands (per leg) and how far it turns its side to the fright (rad). */
const TOP = 1.15;
const BACK = 0.55;
const ASIDE = -0.7;
/** How far the hind and fore paws close up under the arched back, per leg. */
const CLOSE = { Thigh: 0.34, Arm: -0.3 } as const;
/** When each paw steps back to where it stood. */
const STEPS = { ArmR: [2.5, 3.06], ThighL: [2.68], ArmL: [2.86, 3.42], ThighR: [3.24] } as const;
const STEP = 0.28;
/** Straight up, the tip curling over. */
const TAIL = [1.75, 0.2, -0.05, -0.25, -0.4, -0.45];

/** Where a paw stands after the jump: [ahead, out to its side] of its place at rest (m). */
function landed(name: string, rig: Rig): [number, number] {
  const limb = name.startsWith("Arm") ? "Arm" : "Thigh";
  const side = name.slice(-1);
  const { x, z } = rig.bones.get((limb === "Arm" ? "Fingers" : "Toes") + side)!.head;
  const hips = rig.bones.get("Hips")!.head.z;
  const ahead = z - hips + CLOSE[limb] * rig.leg;
  const left = x * Math.cos(ASIDE) + ahead * Math.sin(ASIDE);
  const forward = ahead * Math.cos(ASIDE) - x * Math.sin(ASIDE);
  return [hips + forward - BACK * rig.leg - z, (left - x) * (side === "L" ? 1 : -1)];
}

/**
 * A flinch, a leap off all four paws, and the cat stands sideways on stiff legs
 * with its back up and its fur on end, until the fright wears off.
 */
export default defineMotion({
  name: { ja: "驚く", en: "Startle" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const s = t * SECONDS;
    const leg = rig.leg;
    const prick = bump(s, 0.24, 0.14);
    const flinch = track(s, [[0.34, 0], [0.43, 1], [OFF + 0.03, 0]]);
    const u = Math.max(0, Math.min(1, (s - OFF) / (DOWN - OFF)));
    const rise = TOP * 4 * u * (1 - u);
    const air = Math.sin(Math.PI * u);
    const arch = flow(s, [[OFF, 0], [0.68, 0.75], [DOWN, 0.7], [1.3, 1], [2.3, 0.92], [3.4, 0]]);
    const fur = flow(s, [[0.42, 0], [0.62, 1], [2.6, 1], [3.9, 0]]);
    const give = track(s, [[DOWN - 0.02, 0], [DOWN + 0.13, 1], [1.5, 0]]);
    const home = smooth((s - 2.55) / 1.1);
    const aside = smooth(u) - home;
    const back = u - home;
    const shiver = arch * smooth((s - 1.2) / 0.2) * (1 - smooth((s - 2.1) / 0.4)) * Math.sin(2 * Math.PI * 9 * s);
    const rock = smooth((s - 1.3) / 0.3) * (1 - smooth((s - 2.4) / 0.3)) * Math.sin(2 * Math.PI * 0.8 * (s - 1.3));

    p.move = [0, leg * (-0.04 - 0.5 * flinch + rise - 0.46 * give - 0.04 * arch - 0.04 * bump(s, 3.1, 0.7)), leg * (-BACK * back - 0.1 * flinch + 0.05 * rock)];
    for (const [name, starts] of Object.entries(STEPS)) {
      const fore = name.startsWith("Arm");
      let there = smooth(u);
      let step = 0;
      for (const start of starts) {
        const way = Math.max(0, Math.min(1, (s - start) / STEP));
        there -= smooth(way) / starts.length;
        step += Math.sin(Math.PI * way);
      }
      const [ahead, out] = landed(name, rig);
      // In the air the legs fly apart.
      p.feet[name] = new Foot(
        ahead * there + (fore ? 0.3 : -0.3) * leg * air,
        leg * (rise + (fore ? 0.3 : 0.1) * air + 0.2 * step),
        0.5 * air * (fore ? 1 : 0.6) + 0.5 * step,
        0.5 * air + 0.3 * step,
        out * there + 0.35 * leg * air,
        ASIDE * there * (name.endsWith("L") ? 1 : -1),
      );
    }

    p.add("Hips", -0.62 * arch - 0.16 * flinch, ASIDE * aside, 0.012 * shiver);
    p.add("Spine1", 0.3 * arch + 0.1 * flinch, 0, 0.01 * shiver);
    p.add("Spine2", 0.66 * arch + 0.12 * flinch);
    p.add("Chest", 0.42 * arch);
    p.add("Neck1", -0.28 * arch + 0.3 * flinch - 0.1 * prick);
    p.add("Neck2", -0.12 * arch - 0.1 * prick);
    const hiss = track(s, [[1.25, 0], [1.4, 1], [1.95, 0.9], [2.15, 0]]);
    p.gaze = [0.1 * arch - 0.15 * flinch - 0.12 * hiss, 0, 0.06 * arch, 0.9];
    p.add("Jaw", 0.55 * hiss + 0.25 * air);
    ears(p, 0.25 * flinch + 1.05 * arch, 0.45 * arch - 0.1 * prick);
    bristle(p, fur);
    tail(
      p,
      (i) => TAIL[i]! * flow(s - 0.03 * i, [[0.42, 0], [0.7, 1], [2.3, 0.95], [3.8, 0]]),
      (i) => 0.05 * arch * Math.sin(7 * s - 0.9 * i) + 0.015 * shiver * i,
    );
    return p;
  },
});
