import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, track } from "../../../lib/pose.ts";
import { bump, ears, tail } from "../common.ts";

const SECONDS = 2.6;
/** When the paws leave the ground and come down again. */
const OFF = 0.46;
const DOWN = 0.76;
/** How far it springs back, per leg. */
const BACK = 0.4;
/** When each paw steps forward again. */
const STEPS = { ThighL: 1.62, ArmR: 1.76, ThighR: 1.92, ArmL: 2.06 } as const;
const STEP = 0.24;
const TAIL = [1.0, 0.25, -0.05, -0.2, -0.3, -0.35];

/** Something is there: a flinch, a spring back with the back arched and the tail up, then calm again. */
export default defineMotion({
  name: { ja: "驚く", en: "Startle" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const s = t * SECONDS;
    const leg = rig.leg;
    const flinch = bump(s, 0.38, 0.16);
    const arched = track(s, [[0.38, 0], [0.6, 1], [1.4, 0.9], [2.1, 0]]);
    const u = Math.max(0, Math.min(1, (s - OFF) / (DOWN - OFF)));
    const air = Math.sin(Math.PI * u);
    const land = bump(s, DOWN + 0.08, 0.14);
    const body = track(s, [[OFF, 0], [DOWN, 1], [1.62, 1], [2.3, 0]]);

    p.move = [0, leg * (-0.04 - 0.2 * flinch + 0.5 * air - 0.18 * land - 0.12 * arched), -BACK * leg * body];
    for (const [name, start] of Object.entries(STEPS)) {
      const forward = Math.max(0, Math.min(1, (s - start) / STEP));
      const back = track(s, [[OFF, 0], [DOWN, 1]]) - track(s, [[start, 0], [start + STEP, 1]]);
      p.feet[name] = new Foot(-BACK * leg * back, leg * (0.45 * air + 0.14 * Math.sin(Math.PI * forward)));
    }

    p.add("Hips", -0.2 * arched + 0.08 * flinch, 0.18 * arched);
    p.add("Spine1", 0.04 * arched);
    p.add("Spine2", 0.34 * arched);
    p.add("Chest", 0.22 * arched);
    p.add("Neck1", -0.15 * arched + 0.25 * flinch);
    p.add("Neck2", -0.1 * arched);
    p.gaze = [0.12 * arched - 0.08 * flinch, -0.1 * arched, 0, 0.9];
    p.add("Jaw", 0.35 * bump(s, 0.95, 0.35));
    ears(p, 0.9 * arched, 0.35 * arched);
    tail(
      p,
      (i) => TAIL[i]! * arched,
      (i) => 0.05 * arched * Math.sin(14 * s - i),
    );
    return p;
  },
});
