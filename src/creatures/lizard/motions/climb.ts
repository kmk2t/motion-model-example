import { BoxGeometry } from "three";
import { stride } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { liftedFeet, prop, solid } from "../../../lib/prop.ts";
import { swing } from "../../../lib/quadruped.ts";

// Diagonal pairs, as in the walk.
const LANDS = [["Thigh", "L", 0.08], ["Arm", "R", 0.14], ["Thigh", "R", 0.58], ["Arm", "L", 0.64]] as const;
const PLANTED = 0.62;
/** Swing of a leg along the wall and away from it (rad). */
const REACH = 0.55;
const LIFT = 0.5;
/** Height of the hips on the wall (m). */
const HEIGHT = 0.4;
/** The wall: its size (m), the gap between two of its ledges and how many go by in one cycle. */
const WALL = { width: 0.34, high: 0.74, thick: 0.03 } as const;
const LEDGE = 0.08;
const LEDGES_PER_CYCLE = 1;

const wall = () => {
  const ledges = Array.from({ length: Math.round(WALL.high / LEDGE) }, (_, i) => {
    const width = i % 2 ? 0.3 : 0.2;
    return solid(new BoxGeometry(width * WALL.width * 2, 0.008, 0.004), "#8f8577");
  });
  return [solid(new BoxGeometry(WALL.width, WALL.high, WALL.thick), "#b5aa9a"), ...ledges];
};

/** Climbs straight up a wall: the body winds from side to side and the legs reach up in diagonal pairs. */
export default defineMotion({
  name: { ja: "壁を登る", en: "Climb" },
  seconds: 1.1,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const rest = rig.bones.get("Hips")!.head;
    const leftHipForward = swing(t, 0.08);
    // Head up, belly to the wall behind.
    p.move = [0.012 * swing(t, 0.33), HEIGHT - rest.y + 0.006 * swing(t, 0.3, 2), -rest.z];
    p.add("Hips", -Math.PI / 2 - 0.04, Math.PI);
    p.add("Hips", 0, -0.24 * leftHipForward);
    p.add("Spine1", 0, 0.22 * leftHipForward);
    p.add("Spine2", 0, 0.3 * leftHipForward);
    p.add("Chest", 0, 0.24 * leftHipForward);
    p.add("Neck1", -0.12, -0.22 * leftHipForward);
    p.add("Head", -0.14, -0.2 * leftHipForward);
    // The tail hangs and sways behind the climb.
    for (let i = 1; i <= 6; i++) p.add("Tail" + i, i < 3 ? 0.02 : 0, 0.2 * wave(t, 0.13 * i));

    for (const [limb, side, lands] of LANDS) {
      const sign = side === "L" ? 1 : -1;
      const step = stride(t - lands, REACH, PLANTED, LIFT, 0, 0, 0, 0.3);
      // Forward is up the wall, and lifting is away from it.
      p.add(limb + side, 0, -sign * step.ahead, -sign * step.high);
    }
    liftedFeet(rig, p, ["ThighL", "ThighR", "ArmL", "ArmR"], 1);

    const face = rest.y - 0.004;
    const thing = prop(rig, "climb", p, 1, wall);
    if (thing) {
      const [slab, ...ledges] = thing.children;
      slab!.position.set(0, WALL.high / 2, -face - WALL.thick / 2);
      // The wall goes down past the lizard, which stays in the middle of the view.
      ledges.forEach((ledge, i) => {
        const high = (((i - LEDGES_PER_CYCLE * t) * LEDGE) % WALL.high + WALL.high) % WALL.high;
        const side = i % 2 ? -1 : 1;
        ledge.position.set(side * 0.2 * WALL.width, high, -face + 0.001);
      });
    }
    return p;
  },
});
