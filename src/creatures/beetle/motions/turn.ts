import { Vector3 } from "three";
import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, smooth, turned } from "../../../lib/pose.ts";
import { feelers, TRIPODS } from "../legs.ts";

const STEPS_PER_CYCLE = 12;
const PLANTED = 0.58;
const LIFT = 0.2;

const heading = (t: number) => flow(t, [[0, 0], [0.22, 1.2], [0.32, 1.2], [0.72, -1.2], [0.82, -1.2]], true);

export default defineMotion({
  name: { ja: "向きを変える", en: "Turn" },
  seconds: 6,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const yaw = heading(t);
    const round = turned(0, yaw);
    const hips = rig.bones.get("Hips")!.head;
    const moved = hips.clone().applyQuaternion(round).sub(hips);
    p.move = [moved.x, 0, moved.z];
    p.add("Hips", 0, yaw);
    const lead = 0.35 * (heading(t + 0.03) - heading(t - 0.03));
    p.add("Chest", 0, lead);
    p.add("Head", 0, lead);

    for (const [name, lands] of TRIPODS) {
      const clock = t * STEPS_PER_CYCLE - lands;
      const step = Math.floor(clock);
      const u = clock - step;
      const headingAtMidStance = (k: number) => heading((k + lands + PLANTED / 2) / STEPS_PER_CYCLE);
      const swing = Math.max(0, (u - PLANTED) / (1 - PLANTED));
      const angle = headingAtMidStance(step) + (headingAtMidStance(step + 1) - headingAtMidStance(step)) * smooth(swing);
      const rest = rig.bones.get(name.replace("Femur", "Tarsus"))!.tail;
      const at = new Vector3(rest.x, rest.y, rest.z).applyQuaternion(turned(0, angle)).sub(rest);
      const sign = name.endsWith("L") ? 1 : -1;
      p.feet[name] = new Foot(at.z, LIFT * rig.leg * Math.sin(Math.PI * swing) ** 2, 0, 0, sign * at.x, sign * angle);
    }
    feelers(p, t, 8);
    return p;
  },
});
