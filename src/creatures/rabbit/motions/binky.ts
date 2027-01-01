import { Vector3 } from "three";
import { worldTurn } from "../../../lib/aim.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, track } from "../../../lib/pose.ts";
import { ear, SIDES } from "../common.ts";
import { point } from "../limbs.ts";

const SECONDS = 1.9;
const LEAVE = 0.5;
const LAND = 1.2;

/** Which way the bones of a hind leg point, seen from the hips: folded under the belly, on the way, and kicked out behind. */
const HIND = [
  ["Thigh", [0.25, -0.45, 0.85], [0.2, -0.6, 0.75], [0.1, -0.85, -0.4]],
  ["Shin", [0.05, -0.55, -0.8], [0.05, -0.2, -1], [0.05, 0.05, -1]],
  ["Foot", [0, -0.35, 0.95], [0, -1.6, -0.2], [0.05, 0.25, -1]],
  ["Toes", [0, -0.2, 1], [0, -1.6, 0], [0, 0, -1]],
] as const;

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
    const air = 4 * u * (1 - u);
    const held = track(now, [[LEAVE, 0], [LEAVE + 0.14, 1], [LAND - 0.18, 1], [LAND - 0.02, 0]]);
    const crouch = track(now, [[0.05, 0], [0.36, 1], [LEAVE, 0]]);
    const landing = track(now, [[LAND - 0.02, 0], [LAND + 0.1, 1], [LAND + 0.5, 0]]);
    // The hips swing round to the left while the head looks back to the right; then both whip the other way.
    const twist = (late: number) => flow(now - late, [[LEAVE, 0], [LEAVE + 0.24, 1], [LEAVE + 0.3, 1], [LEAVE + 0.53, -0.45], [LAND - 0.02, 0]]);
    const hips = twist(0);
    const front = twist(0.03);
    const kick = (late: number) => track(now - late, [[LEAVE + 0.1, 0], [LEAVE + 0.28, 1], [LEAVE + 0.38, 1], [LAND - 0.17, 0]]);

    p.move = [0.1 * leg * hips, leg * (1.55 * air - 0.2 * crouch - 0.24 * landing), 0];
    p.add(
      "Hips",
      flow(now, [[LEAVE - 0.08, 0], [LEAVE + 0.1, -0.4], [LEAVE + 0.34, 0.3], [LAND - 0.1, 0.15], [LAND, 0]]) - 0.04 * crouch,
      1.05 * hips,
      0.75 * hips,
    );
    p.add("Spine1", 0.14 * crouch, -0.38 * front, -0.3 * front);
    p.add("Spine2", 0.1 * crouch, -0.42 * front, -0.35 * front);
    p.add("Chest", 0.1 * landing, -0.42 * front, -0.35 * front);
    p.add("Neck1", -0.15 * crouch, -0.3 * front, -0.25 * front);
    p.add("Head", 0.2 * crouch - 0.15 * landing, -0.4 * front, -0.3 * front);
    p.add("Tail1", -0.6 * air);

    const rump = worldTurn(rig, p, "Hips");
    for (const [side, sign] of SIDES) {
      // The paws are tucked up under the chest.
      p.feet["Arm" + side] = new Foot(0.1 * leg * air, 1.55 * leg * air, 0.6 * air, 0.8 * air);
      p.loose["Arm" + side] = held;
      p.add("Arm" + side, -0.5);
      p.add("Fore" + side, -0.6);
      p.add("Hand" + side, 0.8);
      // Both hind feet are flung out behind the turned hips, one just after the other.
      const flung = kick(side === "L" ? 0 : 0.04);
      p.feet["Thigh" + side] = new Foot(-0.2 * leg * air, 1.45 * leg * air, 0.5 * air, 0.3 * air);
      p.loose["Thigh" + side] = held;
      for (const [bone, tucked, between, out] of HIND) {
        const over = new Vector3(...between);
        const way = new Vector3(...tucked).lerp(over, flung).lerp(over.lerp(new Vector3(...out), flung), flung);
        way.x *= sign;
        point(rig, p, bone + side, way.applyQuaternion(rump));
      }
      ear(p, side, 0.15 * crouch + 0.7 * air + 0.25 * landing, 0.1 + 0.5 * air * sign * twist(0.08), 0.2 * crouch + 0.8 * air - 0.4 * landing);
    }
    return p;
  },
});
