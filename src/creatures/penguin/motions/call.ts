import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, track, wave } from "../../../lib/pose.ts";

export default defineMotion({
  name: { ja: "鳴いて羽ばたく", en: "Call and flap" },
  seconds: 2.8,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    for (const name of ["ThighL", "ThighR"]) p.feet[name] = new Foot();
    const bow = track(t, [[0, 0], [0.16, 1], [0.3, 0]]);
    const high = track(t, [[0.16, 0], [0.36, 1], [0.8, 1], [0.95, 0]]);
    const open = high * (0.7 + 0.3 * wave(t, 0, 7));
    const flap = high * wave(t, 0, 8);
    p.move = [0, rig.leg * (-0.08 * bow + 0.05 * high), 0];
    p.add("Hips", 0.14 * bow - 0.08 * high);
    p.add("Spine1", 0.1 * bow - 0.06 * high);
    p.add("Chest", 0.1 * bow - 0.08 * high);
    p.add("Neck1", 0.5 * bow - 0.55 * high);
    p.add("Head", 0.4 * bow - 0.75 * high, 0.05 * high * wave(t, 0, 3));
    p.add("Beak", -0.1 * open);
    p.add("BeakLow", 0.35 * open);
    p.add("Tail1", -0.2 * high);
    for (const [side, sign] of [["L", 1], ["R", -1]] as const) {
      p.add("Arm" + side, -0.15 * high, 0, -sign * (0.12 + 0.9 * high + 0.35 * flap));
      p.add("Fore" + side, 0, 0, -sign * 0.2 * flap);
    }
    return p;
  },
});
