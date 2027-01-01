import { aimChain } from "../../../lib/aim.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, track, wave } from "../../../lib/pose.ts";
import { ear, SIDES } from "../common.ts";

const SECONDS = 4;

export default defineMotion({
  name: { ja: "顔を洗う", en: "Wash the face" },
  seconds: SECONDS,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    const now = t * SECONDS;
    // Two spells of rubbing with a short look up between them.
    const rubbing = track(now, [[0, 1], [1.5, 1], [2, 0], [2.6, 0], [3.1, 1], [SECONDS, 1]]);
    const rub = wave(t, 0, 12) * rubbing;

    p.move = [0, -0.2 * leg + 0.004 * leg * wave(t, 0, 8), -0.06 * leg];
    // Sits up on its hind feet.
    p.add("Hips", -0.72);
    p.add("Spine1", -0.16);
    p.add("Spine2", 0.06);
    p.add("Chest", 0.12);
    p.add("Neck1", 0.25 + 0.14 * rubbing);
    p.add("Neck2", 0.15 + 0.1 * rubbing);
    p.add("Head", 0.2 + 0.25 * rubbing + 0.14 * rub);
    p.add("Tail1", 0.6);

    for (const [side, sign] of SIDES) {
      p.feet["Thigh" + side] = new Foot();
      p.feet["Arm" + side] = new Foot(0, 0.5 * leg);
      p.loose["Arm" + side] = 1;
      // Both paws come up to the face and stroke down over the nose.
      const stroke = 0.35 * rub;
      aimChain(p, rig, [`Arm${side}`, `Fore${side}`, `Hand${side}`, `Fingers${side}`], [
        [Math.PI - 0.1 * sign, -1.4 - 0.9 * rubbing - 0.4 * stroke],
        [-0.25 * sign * rubbing, 0.1 + 0.85 * rubbing + stroke],
        [-0.2 * sign * rubbing, -0.9 + 2.1 * rubbing + stroke],
        [-0.2 * sign * rubbing, -0.9 + 2.0 * rubbing + stroke],
      ]);
      // The ears are pulled forward by the paws on one side, then the other.
      const pulled = rubbing * Math.max(0, sign * wave(t, 0, 2)) ** 2;
      ear(p, side, 0.1 - 0.55 * pulled, 0.12, 0.05 - 0.6 * pulled);
    }
    return p;
  },
});
