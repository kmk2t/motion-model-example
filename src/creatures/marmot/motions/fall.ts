import { defineMotion } from "../../../lib/motion.ts";
import { Pose, smooth, track } from "../../../lib/pose.ts";
import { arch, letGo, SIDES, tail } from "../parts.ts";

const SECONDS = 1.1;

export default defineMotion({
  name: { ja: "倒れる", en: "Fall" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const s = t * SECONDS;
    // The blow, the roll onto the left side, a small bounce, then everything goes limp.
    const hit = track(s, [[0, 0], [0.09, 1], [0.35, 0]]);
    const roll = track(s, [[0.06, 0], [0.42, 1.06], [0.54, 0.97], [0.68, 1]]);
    const hop = track(s, [[0.02, 0], [0.2, 1], [0.42, 0], [0.5, 0.2], [0.58, 0]]);
    const limp = track(s, [[0.36, 0], [0.62, 1.12], [0.8, 0.96], [0.95, 1]]);
    const free = track(s, [[0.05, 0], [0.2, 1]]);
    // The upper legs are flung out and drop; the lower ones fold away from the ground.
    const fling = track(s, [[0.1, 0], [0.36, 1], [0.7, 0]]);
    const down = smooth(roll);
    p.move = [0.55 * rig.leg * down, rig.leg * (0.28 * hop - 0.02 * down), rig.leg * (-0.25 * hit - 0.1 * down)];
    arch(p, 0.3 * hit + 0.12 * limp);
    // The narrow chest sinks until it rests on the ground too.
    p.add("Hips", 0.1 * limp, 0.12 * down, 1.5 * roll);
    p.add("Chest", 0, 0, 0.06 * limp);
    // The head lags behind the body and drops last.
    const lag = roll - limp;
    p.add("Neck1", 0.15 * limp - 0.3 * hit, 0.3 * limp, -0.25 * lag);
    p.add("Head", 0.1 * limp, 0.12 * limp, -0.2 * lag);
    p.add("Jaw", 0.35 * hit + 0.14 * limp);
    tail(p, 0.12 * hit, () => -0.22 * limp);
    for (const side of SIDES) {
      const upper = side === "R";
      const inward = upper ? 0.3 * fling - 0.4 * limp : 0.7 * fling + 0.12 * down;
      p.add("Thigh" + side, 0.25 * down + (upper ? 0.1 * limp : 0), 0, inward);
      p.add("Shin" + side, 0.2 * down);
      p.add("Foot" + side, 0.7 * down);
      p.add("Arm" + side, -0.35 * down + (upper ? 0.2 * limp : 0), 0, inward);
      p.add("Fore" + side, 0.25 * down);
      p.add("Hand" + side, 0.6 * down);
      p.add("Ear" + side, -0.3 * hit);
      letGo(p, "Thigh" + side, free);
      letGo(p, "Arm" + side, free);
    }
    return p;
  },
});
