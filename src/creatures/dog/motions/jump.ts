import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, track } from "../../../lib/pose.ts";
import { bump, ears, tail } from "../common.ts";

const SECONDS = 1.9;
/** When the fore and hind paws leave the ground and land. */
const FORE = [0.5, 1.16] as const;
const HIND = [0.64, 1.24] as const;
/** The rise of the jump, per leg. */
const TOP = 0.95;

/** Crouches, pushes off fore paws first, tucks its legs and lands on the fore paws. */
export default defineMotion({
  name: { ja: "跳んで着地", en: "Jump and land" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const s = t * SECONDS;
    const leg = rig.leg;
    const u = Math.max(0, Math.min(1, (s - HIND[0]) / (FORE[1] - HIND[0])));
    const rise = TOP * 4 * u * (1 - u);
    const crouch = track(s, [[0.1, 0], [0.46, 1], [0.66, 0]]);
    const give = track(s, [[FORE[1], 0], [1.36, 1], [1.8, 0]]);
    // Nose up on the way up, nose down on the way to the ground.
    const pitch = flow(s, [[0.4, 0], [0.64, -0.36], [0.9, 0], [1.14, 0.3], [1.36, 0.04], [1.7, 0]]);

    p.move = [0, leg * (-0.04 - 0.34 * crouch - 0.3 * give + rise), -0.06 * leg * crouch];
    const chest = rig.bones.get("Chest")!.head.z - rig.bones.get("Hips")!.head.z;
    const lifted = -Math.sin(pitch) * chest;

    for (const [name, [off, down]] of [["Thigh", HIND], ["Arm", FORE]] as const) {
      const v = Math.max(0, Math.min(1, (s - off) / (down - off)));
      const tuck = Math.sin(Math.PI * v);
      const fore = name === "Arm";
      const high = Math.max(0, rise * leg + (fore ? lifted : 0)) * Math.min(1, 3 * tuck) + 0.3 * leg * tuck;
      for (const side of ["L", "R"]) {
        const heel = fore ? 0.7 * tuck : 0.8 * bump(s, HIND[0], 0.16) + 0.5 * tuck;
        p.feet[name + side] = new Foot((fore ? 0.12 : -0.16) * leg * tuck, high, heel, 0.5 * tuck);
      }
    }

    p.add("Hips", pitch);
    p.add("Spine1", 0.05 * give - 0.04 * crouch);
    p.add("Spine2", 0.07 * give);
    p.add("Neck1", 0.2 * crouch + 0.25 * give);
    p.gaze = [0.1 * crouch + 0.6 * pitch, 0, 0, 0.85];
    const air = Math.sin(Math.PI * u);
    tail(
      p,
      () => 0.12 * air - 0.18 * crouch + 0.1 * give,
      () => 0,
    );
    ears(p, 0.3 * air, 0.5 * give);
    return p;
  },
});
