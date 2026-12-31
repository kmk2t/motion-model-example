import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, track } from "../../../lib/pose.ts";
import type { Aim } from "../../../lib/aim.ts";
import { aimLeg, PAIRS, SIDES } from "../legs.ts";

const SECONDS = 1.6;
const CROUCHED = 0.45;
const LEAVE = 0.6;
const LAND = 1.0;
/** As ratios of the leg length. */
const FAR = 1.8;
const HIGH = 0.9;

/** Legs spread to catch: front pairs reach forward, back pairs trail. */
const IN_AIR: Record<number, readonly Aim[]> = {
  1: [[0.35, 0.75], [0.25, 0], [0.2, -0.4]],
  2: [[1.0, 0.7], [0.9, -0.1], [0.85, -0.5]],
  3: [[2.1, 0.55], [2.25, -0.2], [2.35, -0.6]],
  4: [[2.75, 0.3], [2.9, -0.3], [3.0, -0.5]],
};

const wayAt = (time: number) =>
  flow(time, [[0, 0], [CROUCHED, -0.1], [LEAVE, 0.12], [LAND, FAR], [LAND + 0.15, FAR + 0.06], [LAND + 0.4, FAR]]);

export default defineMotion({
  name: { ja: "跳びかかる", en: "Pounce" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    const time = t * SECONDS;
    const air = Math.max(0, Math.min(1, (time - LEAVE) / (LAND - LEAVE)));
    const gone = wayAt(time) * leg;
    const rise = flow(time, [[0, 0], [CROUCHED, -0.12], [LEAVE, 0.05], [LAND, -0.04], [LAND + 0.15, -0.1], [LAND + 0.45, 0]]);
    p.move = [0, leg * (rise + HIGH * Math.sin(Math.PI * air)), gone];
    const tip = flow(time, [[0.1, 0], [CROUCHED, 0.08], [LEAVE, -0.28], [LAND, 0.14], [LAND + 0.3, 0]]);
    p.add("Hips", tip);
    p.add("Abdomen1", -0.6 * tip);
    const spread = track(time, [[LEAVE, 0], [LEAVE + 0.1, 1], [LAND - 0.1, 1], [LAND, 0]]);
    for (const [side, sign] of SIDES) {
      p.add("Palp" + side, -0.6 * spread);
      p.add("Fang" + side, -0.6 * spread, 0, -sign * 0.35 * spread);
      for (const pair of PAIRS) {
        const name = `Femur${pair}${side}`;
        const u = air;
        let foot = new Foot();
        if (u === 1) foot = new Foot(FAR * leg);
        else if (u > 0) foot = new Foot(gone + (FAR * leg - wayAt(LAND) * leg) * u, leg * (HIGH * Math.sin(Math.PI * u) + 0.001));
        p.feet[name] = foot;
        p.loose[name] = spread;
        aimLeg(p, rig, pair, side, IN_AIR[pair]!);
      }
    }
    return p;
  },
});
