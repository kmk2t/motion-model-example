import { stride, strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { swing } from "../../../lib/quadruped.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";

const LANDS = [["ThighL", 0], ["ArmR", 0.03], ["ThighR", 0.5], ["ArmL", 0.53]] as const;
const REACH = 0.4;
const PLANTED = 0.62;
const LIFT = 0.2;
/** Keeps the hind foot from landing on the hand of its side, as a ratio of the leg. */
const APART = 0.1;
/** How far the hips and the shoulders turn towards the foot that lands (rad). */
const GIRDLE = 0.4;

export default defineMotion({
  name: { ja: "くねって歩く", en: "Sprawling walk" },
  seconds: 0.95,
  loop: true,
  travel: strideLength(REACH * createRig(creature.rig).leg, PLANTED),
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    for (const [name, lands] of LANDS) {
      const step = stride(t - lands, REACH * leg, PLANTED, LIFT * leg, 0.45, 0.25, 0.3);
      // The hand turns about its finger tips and has no toes to roll over.
      const arm = name.startsWith("Arm");
      if (arm) step.heel *= 0.5;
      step.ahead += (arm ? APART : -APART) * leg;
      p.feet[name] = step;
    }
    // The trunk bends as a standing wave: hips and shoulders turn opposite ways.
    const leftHipForward = swing(t, 0.02);
    p.move = [0.07 * leg * swing(t, 0.27), 0.025 * leg * swing(t, 0.3, 2), 0];
    p.add("Hips", 0, -GIRDLE * leftHipForward, 0.07 * swing(t, 0.3));
    p.add("Spine1", 0, 0.22 * leftHipForward);
    p.add("Spine2", 0, 0.32 * leftHipForward);
    p.add("Chest", 0, 0.26 * leftHipForward, -0.12 * swing(t, 0.3));
    p.add("Neck1", 0, -0.24 * leftHipForward);
    p.gaze = [0.02 * swing(t, 0.35, 2), 0.09 * leftHipForward, 0, 0.9];
    // The tail carries the bend on backwards as a travelling wave.
    p.add("Tail1", 0, 0.3 * leftHipForward);
    for (let i = 2; i <= 6; i++) p.add("Tail" + i, 0, (0.2 + 0.035 * i) * wave(t, 0.13 * i - 0.26));
    return p;
  },
});
