import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, wave } from "../../../lib/pose.ts";
import { ears, tail } from "../common.ts";
import { water } from "../water.ts";

const TRAVEL = 0.5;
/** When each paw reaches furthest ahead: hind left, fore right, hind right, fore left. */
const PADDLE = { ThighL: 0, ArmR: 0.14, ThighR: 0.5, ArmL: 0.64 } as const;
/** The share of a stroke in which the paw pushes back; the rest brings it forward, folded. */
const PUSH = { Arm: 0.42, Thigh: 0.48 } as const;
/** The dog floats this far above where it stands, and the water comes up to here, per leg. */
const FLOAT = 0.34;
const SURFACE = 1.72;
/** What turns the curl of the tail into a line on the water. */
const TRAIL = [-0.5, -0.42, -0.5, -0.4];

/** Dog paddle: the body lies low in the water, only the head is held clear, and the legs work under the belly. */
export default defineMotion({
  name: { ja: "泳ぐ", en: "Swim" },
  seconds: 0.9,
  loop: true,
  travel: TRAVEL,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    p.move = [0, leg * (FLOAT + 0.025 * wave(t, 0.1, 2)), 0.02 * leg * wave(t, 0.3, 2)];
    // The hind end hangs a little lower, and the trunk rolls towards the paw that pushes.
    p.add("Hips", -0.15 + 0.02 * wave(t, 0, 2), 0.05 * wave(t, 0.1), 0.07 * wave(t, 0.05));
    p.add("Spine1", 0, -0.03 * wave(t, 0.1));
    p.add("Spine2", 0.02, -0.05 * wave(t, 0.14), -0.04 * wave(t, 0.1));
    p.add("Chest", 0.02, -0.03 * wave(t, 0.18), -0.03 * wave(t, 0.1));
    // The neck stretches ahead, so the chin stays just over the water.
    p.add("Neck1", 0.42 + 0.02 * wave(t, 0.2, 2));
    p.add("Neck2", 0.16);
    p.gaze = [-0.16 + 0.02 * wave(t, 0.2, 2), 0.02 * wave(t, 0.3), 0, 0.92];

    for (const [name, at] of Object.entries(PADDLE)) {
      const limb = name.startsWith("Arm") ? "Arm" : "Thigh";
      const side = name.slice(-1);
      const u = (((t - at) % 1) + 1) % 1;
      const push = PUSH[limb];
      const half = u < push ? u / push : 1 + (u - push) / (1 - push);
      const ahead = Math.cos(Math.PI * half);
      const fold = half > 1 ? Math.sin(Math.PI * (half - 1)) ** 1.5 : 0;
      if (limb === "Arm") {
        p.add("Arm" + side, -0.18 - 0.5 * ahead - 0.1 * fold);
        p.add("Fore" + side, -0.3 - 0.06 * ahead - 1.15 * fold);
        p.add("Hand" + side, 0.12 + 1.35 * fold);
        p.add("Fingers" + side, 0.1 + 0.5 * fold);
      } else {
        p.add("Thigh" + side, -0.08 - 0.42 * ahead - 0.14 * fold);
        p.add("Shin" + side, 0.24 + 0.1 * ahead + 0.6 * fold);
        p.add("Foot" + side, 0.1 - 0.1 * ahead - 0.2 * fold);
        p.add("Toes" + side, 0.35 + 0.5 * fold);
      }
      // No foot stands on anything; the height tells a change of motion where it is.
      // Hind toes up, so that a dog coming from a sit does not drag them through the ground.
      p.feet[name] = new Foot(0.25 * leg * ahead, leg * (0.42 + 0.1 * fold), 0, limb === "Thigh" ? -1.2 : 0);
      p.loose[name] = 1;
    }
    tail(
      p,
      (i) => TRAIL[i]! + 0.03 * wave(t, 0.1 * i, 2),
      (i) => (0.1 + 0.05 * i) * wave(t, 0.1 * i),
    );
    ears(p, 0.12, 0.1 + 0.05 * wave(t, 0.1, 2));
    water(rig, p, SURFACE * leg, t * TRAVEL, TRAVEL / 2);
    return p;
  },
});
