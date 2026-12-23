import { defineMotion } from "../../../lib/motion.ts";
import { Pose, smooth, track } from "../../../lib/pose.ts";
import { foot, move, NECK, legScale, TAILS } from "../shared.ts";

const SECONDS = 1.9;
/** Height of the hips above the ground when lying on the side (m per leg length). */
const LYING = 0.19;

/** The knees give way, the body tips over to the left, and the neck comes down last. */
export default defineMotion({
  name: { ja: "倒れる", en: "Fall" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const now = t * SECONDS;
    const p = new Pose();
    const m = legScale(rig);
    const height = rig.bones.get("Hips")!.head.y;

    const buckle = track(now, [[0, 0], [0.45, 1]]);
    // Falling speeds up, so the tip starts slowly and is stopped by the ground.
    const tip = Math.min(1, Math.max(0, (now - 0.2) / 0.75)) ** 2.2;
    const bounce = now > 0.95 ? Math.sin((now - 0.95) * 13) * Math.exp(-(now - 0.95) * 7) : 0;
    const roll = 1.52 * tip - 0.1 * bounce;
    const floor = LYING * rig.leg - height;
    const up = -0.07 * m - 0.27 * height * buckle * (1 - tip) + (floor + 0.07 * m) * tip + 0.05 * height * Math.max(0, bounce);
    move(p, rig, 0, 0, 0);
    p.move = [0.62 * rig.leg * tip, up, -0.04 * rig.leg * buckle];
    p.add("Hips", 0.1 * buckle * (1 - tip), 0.12 * tip, roll);
    p.add("Spine1", 0.04 * tip, 0.02 * tip);
    p.add("Chest", 0.04 * tip, 0.03 * tip);

    // The feet hold until the body is well over, then the legs go limp.
    const limp = smooth((now - 0.58) / 0.35);
    p.feet = {
      ThighL: foot(rig, 0.2, 0, -0.04 + 0.2 * buckle, 0, -0.04, 0.1),
      ThighR: foot(rig, -0.24, 0, 0.08 + 0.35 * buckle, 0, -0.04, 0.12),
    };
    // A foot that lets go no longer stands on the ground.
    for (const side of ["L", "R"]) p.feet["Thigh" + side]!.high = 0.12 * rig.leg * limp;
    p.loose = { ThighL: limp, ThighR: limp };
    const kick = track(now, [[0.8, 0], [1.05, 1], [1.5, 0]]);
    // Folded under the body while it is still coming down.
    const tuck = track(now, [[0.5, 1], [0.8, 1], [1.02, 0]]);
    p.add("ThighL", -0.2 + 0.12 * kick - 0.55 * tuck, 0, 0.06);
    p.add("ShinL", 0.35 + 0.75 * tuck);
    p.add("FootL", -0.2 - 0.75 * tuck);
    p.add("ToesL", 0.5 - 0.9 * tuck);
    p.add("ThighR", 0.35 - 0.3 * kick - 1.0 * tuck, 0, -0.2);
    p.add("ShinR", 0.2 + 0.25 * kick + 0.9 * tuck);
    p.add("FootR", 0.1 - 1.0 * tuck);
    p.add("ToesR", 0.7 - 1.0 * tuck);

    // Lying on the left side, a turn to the left bends the neck down to the ground.
    NECK.forEach((name, i) => {
      const rise = track(now, [[0.1, 0], [0.7, -1], [1.0 + 0.03 * i, 1.12], [1.35, 0.95], [SECONDS, 1]]);
      const sag = Math.max(0, rise);
      p.add(name, 0.03 * buckle * (1 - tip) + (i < 3 ? 0.12 : 0.02) * tip, 0.035 * sag - 0.06 * Math.max(0, -rise));
    });
    p.add("Head", -0.12 * tip, 0.05 * tip, 0.1 * tip);
    p.add("Jaw", 0.14 * track(now, [[0.3, 0], [0.7, 1], [1.2, 0.5], [SECONDS, 0.6]]));
    TAILS.forEach((name, i) => {
      const late = track(now, [[0.35, 0], [0.8, 1], [1.05 + 0.03 * i, -0.3], [1.45, -0.15], [SECONDS, -0.22]]);
      p.add(name, 0, 0.05 * late);
    });
    const fold = track(now, [[0.15, 0], [0.6, 1]]);
    for (const [side, k] of [["L", 1], ["R", 0.7]] as const) {
      p.add("Arm" + side, 0.5 * k * fold, 0, side === "L" ? 0.2 * fold : -0.2 * tip);
      p.add("Fore" + side, -0.75 * k * fold);
      p.add("Hand" + side, 0.7 * fold);
    }
    return p;
  },
});
