import { defineMotion } from "../../../lib/motion.ts";
import { Pose, smooth } from "../../../lib/pose.ts";
import { bend } from "../body.ts";

/** Length of one wave along the body (m). */
const WAVE = 0.56;
/** The furthest the body turns from the way it goes, along the trunk and at the neck (rad). */
const SWING = 1.05;
const STEADY = 0.2;

/** How far the body turns at `z`: it winds less towards the head. */
const width = (z: number) => STEADY + (SWING - STEADY) * smooth((0.36 - z) / 0.4);

export default defineMotion({
  name: { ja: "くねって進む", en: "Slither" },
  seconds: 1.2,
  loop: true,
  // Each part follows the one ahead, so the body covers a wave's length less its winding.
  travel: WAVE * (1 - (SWING * SWING) / 4),
  pose(t, rig) {
    const p = new Pose();
    const neck = rig.bones.get(rig.rootName)!.head.z;
    const phase = (z: number) => 2 * Math.PI * (z / WAVE + t);
    bend(p, rig, (z) => width(z) * Math.sin(phase(z)));
    p.move = [(-width(neck) * WAVE * Math.cos(phase(neck))) / (2 * Math.PI), 0, 0];
    p.gaze = [0, 0.05 * Math.sin(phase(0.45)), 0, 0.9];
    return p;
  },
});
