import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose } from "../../../lib/pose.ts";
import { hermite, lean, path, SIDES, SINK_PER_LEG } from "../body.ts";

const CROUCH = 0.27;
const TAKE_OFF = 0.4;
const LANDING = 0.72;
const SQUAT = 0.84;
/** Height of the hips per leg: in the crouch, on the toes at take off and landing, the rise above that, and the landing squat. */
const LOW = -0.3;
const EDGE = 0.09;
const RISE = 0.3;
const GIVE = -0.27;

/** Height of the hips (per leg): crouch, push, fly on a parabola, give, stand. */
function height(t: number): number {
  const air = LANDING - TAKE_OFF;
  const speed = (4 * RISE) / air;
  if (t < CROUCH) return path(t, [[0, -SINK_PER_LEG], [CROUCH * 0.3, -0.03], [CROUCH, LOW]]);
  if (t < TAKE_OFF) return hermite((t - CROUCH) / (TAKE_OFF - CROUCH), LOW, 0, EDGE, speed * (TAKE_OFF - CROUCH));
  if (t < LANDING) {
    const u = (t - TAKE_OFF) / air;
    return EDGE + 4 * RISE * u * (1 - u);
  }
  if (t < SQUAT) return hermite((t - LANDING) / (SQUAT - LANDING), EDGE, -speed * (SQUAT - LANDING), GIVE, 0);
  return path(t, [[SQUAT, GIVE], [1, -SINK_PER_LEG]]);
}

export default defineMotion({
  name: { ja: "跳ぶ", en: "Jump" },
  seconds: 1.4,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    const u = Math.max(0, Math.min(1, (t - TAKE_OFF) / (LANDING - TAKE_OFF)));
    const air = 4 * u * (1 - u);
    // The heels leave first and land last; in the air the legs hang a little bent with the toes down.
    const heel = path(t, [[CROUCH + 0.03, 0], [TAKE_OFF, 0.95], [0.56, 0.6], [LANDING, 0.85], [LANDING + 0.08, 0]]);
    const toes = path(t, [[TAKE_OFF - 0.01, 0], [0.47, 0.9], [0.6, 0.6], [LANDING, 0]]);
    const tuck = 0.05 * Math.sin(Math.PI * u) ** 2;
    for (const [side] of SIDES) p.feet["Thigh" + side] = new Foot(0, (RISE * air + tuck) * leg, heel, toes);

    // The trunk folds over the knees in the crouch and again to take the landing.
    const fold = path(t, [[0, 0], [CROUCH, 1], [TAKE_OFF, -0.08], [0.56, 0.05], [LANDING, 0.3], [SQUAT, 0.85], [1, 0]]);
    p.move = [0, height(t) * leg, -0.11 * Math.max(0, fold) * leg];
    lean(p, 0.6 * fold);
    p.gaze = [0.12 * fold, 0, 0, 0.8];

    // The arms swing back in the crouch, drive up in front for the take off and come down ahead to land.
    const swing = path(t, [[0, 0], [CROUCH, 0.95], [TAKE_OFF + 0.03, -2.2], [0.54, -2.5], [LANDING, -1.05], [SQUAT, -0.7], [1, 0]]);
    const elbow = path(t, [[0, -0.12], [CROUCH, -0.35], [TAKE_OFF - 0.04, -0.9], [0.52, -0.4], [LANDING, -0.5], [SQUAT, -0.8], [1, -0.12]]);
    const spread = path(t, [[0, 0], [CROUCH, 0.18], [TAKE_OFF + 0.03, 0.32], [0.56, 0.3], [LANDING, 0.1], [SQUAT, 0.12], [1, 0]]);
    for (const [side, sign] of SIDES) {
      p.add("Arm" + side, swing, 0, -spread * sign);
      p.add("Fore" + side, elbow);
    }
    return p;
  },
});
