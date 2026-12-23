import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, smooth, track } from "../../../lib/pose.ts";
import { bump, ears, stand, tail } from "../common.ts";

// How far each tail bone is turned to lie on the ground behind the sitting dog (rad).
const TAIL_DOWN = [-0.1, -0.15, -0.3, -0.3];

export default defineMotion({
  name: { ja: "座る", en: "Sit" },
  seconds: 1.3,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    stand(p);
    const leg = rig.leg;
    // The rump drops, lands a little too deep and settles.
    const down = track(t, [[0.08, 0], [0.68, 1.035], [0.84, 0.985], [1, 1]]);
    // Each hind paw steps up under the body in turn; a planted paw never slides,
    // and the fore paws stay where they are.
    for (const [name, start] of [["ThighL", 0.1], ["ThighR", 0.34]] as const) {
      const u = Math.max(0, Math.min(1, (t - start) / 0.28));
      const foot = new Foot(0.66 * leg * smooth(u), 0.1 * leg * Math.sin(Math.PI * u));
      foot.out = 0.1 * leg * smooth(u);
      foot.yaw = 0.4 * smooth(u);
      // The hock folds down until the whole hind foot lies on the ground.
      foot.heel = -1.25 * smooth((down - 0.25) / 0.75) + 0.5 * Math.sin(Math.PI * u) * (1 - down);
      p.feet[name] = foot;
    }
    p.move = [0, leg * (-0.03 - 0.84 * down), leg * 0.16 * smooth(down)];
    p.add("Hips", -0.92 * down);
    p.add("Spine1", 0.1 * down);
    p.add("Spine2", 0.08 * down);
    p.add("Chest", 0.05 * down);
    // The head comes up first and leads the body back.
    p.add("Neck1", 0.3 * down - 0.1 * bump(t, 0.2, 0.2));
    p.add("Neck2", 0.22 * down);
    p.gaze = [track(t, [[0, 0.05], [0.25, -0.12], [0.7, 0.12], [1, -0.04]]), 0, 0, 0.85];
    const settled = smooth((t - 0.55) / 0.4);
    tail(
      p,
      (i) => TAIL_DOWN[i]! * Math.min(1, down),
      (i) => 0.3 * i * settled,
    );
    const landed = bump(t, 0.76, 0.14);
    ears(p, 0.1 * landed, 0.2 * landed, 0.25 * bump(t, 0.82, 0.16), 0.1 * landed);
    return p;
  },
});
