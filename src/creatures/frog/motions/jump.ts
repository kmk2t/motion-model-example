import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, track } from "../../../lib/pose.ts";
import { aimLeg, FORE, HIND, SIDES } from "../legs.ts";

const SECONDS = 2;
const TOES_LEAVE = 0.62;
const HANDS_LAND = 1.12;
const FEET_LAND = 1.24;
const JUMP_IN_LEGS = 2;

export default defineMotion({
  name: { ja: "跳んで着地する", en: "Jump and land" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    const time = t * SECONDS;
    const far = JUMP_IN_LEGS * leg;

    const way = flow(time, [[TOES_LEAVE - 0.16, 0], [TOES_LEAVE, 0.2 * leg], [HANDS_LAND, far - 0.12 * leg], [FEET_LAND + 0.16, far]]);
    const height = flow(time, [[0, 0], [0.34, -0.06], [TOES_LEAVE, 0.35], [(TOES_LEAVE + HANDS_LAND) / 2, 0.75], [HANDS_LAND, 0.14], [FEET_LAND + 0.06, -0.07], [FEET_LAND + 0.36, 0]]);
    p.move = [0, height * leg, way];

    const tip = flow(time, [[0.2, 0], [0.4, 0.08], [TOES_LEAVE, -0.45], [(TOES_LEAVE + HANDS_LAND) / 2, -0.05], [HANDS_LAND, 0.3], [FEET_LAND + 0.1, 0.05], [FEET_LAND + 0.36, 0]]);
    p.add("Hips", tip);
    p.add("Spine1", -0.15 * tip);
    p.add("Head", -0.3 * tip);
    p.add("Throat", 0.2);

    const out = track(time, [[TOES_LEAVE - 0.1, 0], [TOES_LEAVE + 0.08, 1], [TOES_LEAVE + 0.24, 1], [HANDS_LAND + 0.02, 0.15], [FEET_LAND, 0]]);
    const handsLeave = TOES_LEAVE - 0.18;
    const tuckFore = track(time, [[handsLeave, 0], [handsLeave + 0.16, 1], [HANDS_LAND - 0.22, 1], [HANDS_LAND - 0.04, 0]]);

    for (const [side] of SIDES) {
      const u = Math.max(0, Math.min(1, (time - TOES_LEAVE) / (FEET_LAND - TOES_LEAVE)));
      const hind = new Foot(u === 1 ? far : u === 0 ? 0 : way, leg * (u > 0 && u < 1 ? 0.55 * Math.sin(Math.PI * u) + 0.001 : 0));
      hind.heel = track(time, [[0.34, 0], [TOES_LEAVE, 0.9], [TOES_LEAVE + 0.12, 0]]);
      p.feet["Thigh" + side] = hind;
      p.loose["Thigh" + side] = track(time, [[TOES_LEAVE, 0], [TOES_LEAVE + 0.07, 1], [HANDS_LAND - 0.14, 1], [FEET_LAND, 0]]);
      aimLeg(p, rig, HIND, side, [
        [2.6 - 0.2 * (1 - out), -0.3],
        [2.95, -0.15],
        [3.05, -0.2],
        [3.0, -0.1],
      ]);

      const v = Math.max(0, Math.min(1, (time - handsLeave) / (HANDS_LAND - handsLeave)));
      const fore = new Foot(v === 1 ? far : v === 0 ? 0 : way + 0.12 * leg * v, leg * (v > 0 && v < 1 ? 0.45 * Math.sin(Math.PI * v) + 0.001 : 0));
      p.feet["Arm" + side] = fore;
      p.loose["Arm" + side] = Math.min(tuckFore, v > 0 && v < 1 ? 1 : 0);
      aimLeg(p, rig, FORE, side, [
        [2.8, -0.3],
        [1.9, -0.5],
        [2.2, -0.35],
      ]);
    }
    return p;
  },
});
