import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, track, wave } from "../../../lib/pose.ts";
import { bump } from "../../../lib/quadruped.ts";
import { ear, SIDES } from "../common.ts";

const SECONDS = 6.5;
/** Something moves (s): the whole body jerks lower. */
const FLINCH = 3.42;

/** When an ear comes up to listen while the rabbit lies low, and how far round it turns (rad): one, then the other. */
const LISTEN = { L: [1.95, 2.15, 2.5, 2.75, 0.9], R: [2.55, 2.75, 3.3, 3.42, -0.7] } as const;

/**
 * Something is heard: it starts up with pricked ears, then flattens itself to
 * the ground with the ears along its back. It breathes fast, listens with one
 * ear and then the other, flinches, peers round and rises with care.
 */
export default defineMotion({
  name: { ja: "しゃがむ", en: "Crouch" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const s = t * SECONDS;
    const leg = rig.leg;
    const alert = track(s, [[0.15, 0], [0.36, 1], [0.85, 1], [1.05, 0]]);
    const down = track(s, [[0.88, 0], [1.24, 1.08], [1.45, 1], [5.05, 1], [5.95, 0]]);
    const jerk = track(s, [[FLINCH, 0], [FLINCH + 0.09, 1], [FLINCH + 0.4, 0.45], [4.1, 0]]);
    // The head comes up first, to look round while the body still lies low.
    const peek = track(s, [[3.95, 0], [4.35, 1], [5.2, 1], [6.1, 0]]);
    const look = track(s, [[4.3, 0], [4.48, 1], [4.72, 1], [4.92, -1], [5.2, -1], [5.55, 0]]);
    const breath = down * (1 - bump(s, FLINCH + 0.2, 0.45)) * (0.8 + 0.5 * bump(s, 4, 0.6)) * wave(s, 0, 2.6);
    const sniff = down * (0.5 + 0.5 * Math.max(0, wave(s, 0.2, 0.9))) * wave(s, 0, 7);

    for (const name of ["ThighL", "ThighR", "ArmL", "ArmR"]) p.feet[name] = new Foot();
    const shift = 0.05 * down * (bump(s, 2.35, 0.5) - bump(s, 2.95, 0.5));
    p.move = [
      leg * shift,
      leg * (-0.02 * alert - 0.29 * down - 0.012 * jerk + 0.018 * breath),
      leg * (-0.04 * alert + 0.02 * down - 0.05 * jerk + 0.03 * peek * down),
    ];
    p.add("Hips", -0.07 * alert + 0.04 * down - 0.07 * breath, 0, 0.8 * shift);
    p.add("Spine1", -0.08 * alert - 0.04 * down + 0.03 * breath);
    p.add("Spine2", 0.04 * down + 0.06 * breath);
    p.add("Chest", -0.05 * alert + 0.12 * down - 0.02 * breath);

    const cock = down * (track(s, [[1.95, 0], [2.2, 1], [2.5, 1], [2.8, -1], [3.3, -1], [FLINCH, 0]]));
    p.add("Neck1", -0.25 * alert + 0.22 * down + 0.1 * jerk - 0.5 * peek, 0.3 * look + 0.08 * cock);
    p.add("Neck2", -0.15 * alert + 0.1 * down - 0.35 * peek, 0.35 * look + 0.08 * cock);
    p.add("Head", 0.12 * alert - 0.3 * down + 0.05 * jerk + 0.45 * peek + 0.015 * sniff, 0.45 * look + 0.1 * cock, 0.12 * cock);
    p.add("Nose", 0.45 * sniff + 0.2 * alert * wave(s, 0, 7));
    p.add("Tail1", -0.5 * down + 0.5 * bump(s, FLINCH + 0.12, 0.14) + 0.35 * bump(s, 5.75, 0.25));

    for (const [side, sign] of SIDES) {
      const [from, up, until, gone, round] = LISTEN[side];
      const listens = track(s, [[from, 0], [up, 1], [until, 1], [gone, 0]]);
      const twitch = listens * bump(s, (up + until) / 2, 0.09);
      const late = side === "L" ? 0 : 0.22;
      const rises = track(s, [[4.15 + late, 0], [4.45 + late, 0.62], [5.3, 0.62], [5.8, 1]]);
      const flat = down * (1 - 0.72 * listens) * (1 - rises);
      const turn = down * (round * listens + 0.5 * rises * (1 - rises) * 4 * look) + 0.5 * twitch * sign;
      ear(p, side, -0.15 * alert + 1.5 * flat + 0.08 * jerk, 0.1 * flat + 0.25 * listens * down, 0.35 * flat + 0.25 * twitch);
      p.add("Ear" + side, 0, turn);
    }
    return p;
  },
});
