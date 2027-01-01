import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, track } from "../../../lib/pose.ts";
import { ear, SIDES } from "../common.ts";

const SECONDS = 1.8;
const LEAVE = 0.5;
const LAND = 1.15;

export default defineMotion({
  name: { ja: "ひねり跳び", en: "Binky" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    const now = t * SECONDS;
    const u = Math.max(0, Math.min(1, (now - LEAVE) / (LAND - LEAVE)));
    /** 0 on the ground, 1 at the top of the jump. */
    const air = Math.sin(Math.PI * u);
    const held = track(now, [[LEAVE, 0], [LEAVE + 0.15, 1], [LAND - 0.18, 1], [LAND, 0]]);
    const crouch = track(now, [[0.05, 0], [0.38, 1], [LEAVE, 0]]);
    const landing = track(now, [[LAND, 0], [LAND + 0.12, 1], [LAND + 0.45, 0]]);
    // Hips one way and head the other, then back, in mid air.
    const twist = flow(now, [[LEAVE, 0], [LEAVE + 0.22, 1], [LEAVE + 0.47, -0.7], [LAND, 0]]);
    const kick = track(now, [[LEAVE + 0.1, 0], [LEAVE + 0.28, 1], [LAND - 0.1, 0]]);

    p.move = [0.08 * leg * twist, leg * (1.5 * air - 0.2 * crouch - 0.22 * landing), 0];
    p.add("Hips", -0.35 * track(now, [[LEAVE - 0.08, 0], [LEAVE + 0.15, 1], [LAND - 0.1, -0.5], [LAND, 0]]), 0.55 * twist, 0.5 * twist);
    p.add("Spine1", 0.12 * crouch, -0.2 * twist, -0.1 * twist);
    p.add("Spine2", 0.08 * crouch, -0.25 * twist, -0.1 * twist);
    p.add("Chest", 0.1 * landing, -0.25 * twist, -0.2 * twist);
    p.add("Neck1", -0.15 * crouch, -0.2 * twist, -0.3 * twist);
    p.add("Head", 0.2 * crouch - 0.15 * landing, -0.3 * twist, -0.35 * twist);
    p.add("Tail1", -0.5 * air);

    for (const [side, sign] of SIDES) {
      // The paws are tucked up; the hind feet are flung out behind and to one side.
      p.feet["Arm" + side] = new Foot(0.1 * leg * air, 1.55 * leg * air, 0.6 * air, 0.8 * air);
      p.loose["Arm" + side] = held;
      p.add("Arm" + side, -0.4);
      p.add("Fore" + side, -0.5);
      p.add("Hand" + side, 0.7);
      const flung = kick * (sign * twist > 0 ? 1 : 0.6);
      p.feet["Thigh" + side] = new Foot(-0.45 * leg * flung, 1.38 * leg * air + 0.1 * leg * flung, 0.7 * kick, 0.4 * kick, 0.1 * leg * flung);
      ear(p, side, 0.15 * crouch + 0.7 * air + 0.2 * landing, 0.1 + 0.25 * air * sign * twist, 0.2 * crouch + 0.8 * air);
    }
    return p;
  },
});
