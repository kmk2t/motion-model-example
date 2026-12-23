import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, smooth, track } from "../../../lib/pose.ts";
import { bump, ears, stand, tail } from "../common.ts";

/** How far each tail bone is turned to lie on the ground beside the sitting cat (rad). */
const TAIL_DOWN = [0.5, 0.34, -0.36, -0.42, -0.42, -0.42];
/** How far each tail bone swings to the left to wrap round the paws (rad). */
const TAIL_WRAP = [0.1, 0.5, 1.1, 1.7, 2.3, 2.8];

export default defineMotion({
  name: { ja: "座る", en: "Sit" },
  seconds: 2,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    stand(p);
    const leg = rig.leg;
    const down = track(t, [[0.05, 0], [0.5, 1.02], [0.64, 1]]);
    for (const [name, start] of [["ThighL", 0.06], ["ThighR", 0.22]] as const) {
      const u = Math.max(0, Math.min(1, (t - start) / 0.2));
      const foot = new Foot(0.62 * leg * smooth(u), 0.1 * leg * Math.sin(Math.PI * u));
      foot.out = 0.2 * leg * smooth(u);
      foot.yaw = 0.45 * smooth(u);
      foot.heel = -1.15 * smooth((down - 0.25) / 0.75) + 0.5 * Math.sin(Math.PI * u) * (1 - down);
      p.feet[name] = foot;
    }
    for (const [name, start] of [["ArmL", 0.34], ["ArmR", 0.47]] as const) {
      const u = Math.max(0, Math.min(1, (t - start) / 0.15));
      p.feet[name] = new Foot(-0.3 * leg * smooth(u), 0.09 * leg * Math.sin(Math.PI * u));
    }
    p.move = [0, leg * (-0.03 - 0.7 * down), leg * 0.16 * smooth(down)];
    p.add("Hips", -1.1 * down);
    p.add("Spine1", 0.16 * down);
    p.add("Spine2", 0.2 * down);
    p.add("Chest", 0.22 * down);
    p.add("Neck1", 0.3 * down);
    p.add("Neck2", 0.2 * down);
    p.gaze = [
      track(t, [[0, 0.05], [0.25, -0.1], [0.55, 0.05]]),
      track(t, [[0.66, 0], [0.76, 0.6], [0.86, 0.6], [0.97, 0]]),
      0,
      0.9,
    ];
    const wrapped = smooth((t - 0.45) / 0.4);
    const flick = bump(t, 0.93, 0.07);
    tail(
      p,
      (i) => TAIL_DOWN[i]! * Math.min(1, down * 1.2) + (i > 3 ? 0.25 * flick : 0),
      (i) => TAIL_WRAP[i]! * wrapped - (i ? TAIL_WRAP[i - 1]! * wrapped : 0),
    );
    ears(p, 0, 0.3 * bump(t, 0.78, 0.1));
    return p;
  },
});
