import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, wave } from "../../../lib/pose.ts";
import { ears, swing, tail } from "../common.ts";

/** When each paw reaches furthest ahead: diagonal pairs paddle together. */
const PADDLE = { ArmL: 0, ThighR: 0.04, ArmR: 0.5, ThighL: 0.54 } as const;

export default defineMotion({
  name: { ja: "泳ぐ", en: "Swim" },
  seconds: 0.9,
  loop: true,
  travel: 0.55,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    // It floats with the back just about level and the head held clear of the water.
    p.move = [0, leg * (0.26 + 0.04 * wave(t, 0.1, 2)), 0];
    p.add("Hips", -0.2 + 0.02 * wave(t, 0, 2), 0.05 * wave(t, 0.1), 0.05 * wave(t));
    p.add("Spine2", 0, -0.04 * wave(t, 0.1));
    p.add("Neck1", -0.3);
    p.add("Neck2", -0.12);
    p.gaze = [-0.08 + 0.02 * wave(t, 0.2, 2), 0, 0, 0.9];

    for (const [name, at] of Object.entries(PADDLE)) {
      const reach = swing(t, at);
      // Folded while the paw comes forward, stretched while it pushes back.
      const fold = Math.max(0, swing(t, at - 0.25)) ** 1.5;
      const side = name.slice(-1);
      if (name.startsWith("Arm")) {
        p.add("Arm" + side, -0.25 - 0.55 * reach + 0.2);
        p.add("Fore" + side, -0.15 - 0.95 * fold);
        p.add("Hand" + side, 0.1 + 0.9 * fold);
        p.add("Fingers" + side, 0.5 * fold);
      } else {
        p.add("Thigh" + side, 0.25 - 0.45 * reach);
        p.add("Shin" + side, 0.1 + 0.55 * fold);
        p.add("Foot" + side, -0.05 - 0.3 * fold);
        p.add("Toes" + side, 0.1 + 0.3 * fold);
      }
      // No foot stands on anything; the height tells a change of motion where it is.
      // Hind toes up, so that a dog coming from a sit does not drag them through the ground.
      p.feet[name] = new Foot(0.25 * leg * reach, leg * (0.3 + 0.1 * fold), 0, name.startsWith("Thigh") ? -1.1 : 0);
      p.loose[name] = 1;
    }
    tail(
      p,
      (i) => (i ? -0.04 : -0.2),
      (i) => (0.08 + 0.05 * i) * wave(t, 0.08 * i),
    );
    ears(p, 0.15, 0.25 + 0.06 * wave(t, 0.1, 2));
    return p;
  },
});
