import { BoxGeometry, Euler, Matrix4, type Mesh, Quaternion, Vector3 } from "three";
import { solve, stride, strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { liftedFeet, prop, solid } from "../../../lib/prop.ts";
import { swing } from "../../../lib/quadruped.ts";
import { createRig, type Rig } from "../../../lib/rig.ts";
import creature from "../creature.ts";

const LANDS = [["ThighL", 0], ["ArmR", 0.04], ["ThighR", 0.5], ["ArmL", 0.54]] as const;
/** Lengths as ratios of the leg. */
const REACH = 0.52;
const PLANTED = 0.6;
const LIFT = 0.42;
/** Keeps a hind foot off the hand of its side. */
const APART = 0.12;
const CLIMBED = strideLength(REACH * createRig(creature.rig).leg, PLANTED);
/** How far the body runs ahead of its mean speed and falls behind it with each haul, as a share of a cycle. */
const SURGE = 0.055;

/** Size of the wall (m), its courses of stones and how many of them one cycle climbs. */
const WALL = { width: 0.44, high: 0.6, thick: 0.04 } as const;
const COURSES_PER_CYCLE = 2;
const COURSE = CLIMBED / COURSES_PER_CYCLE;
const COURSES = 2 * Math.ceil((WALL.high / COURSE + 2) / 2);
const GAP = 0.005;
const STONES = ["#b3a897", "#a2978a", "#bdb29f", "#aaa08c"] as const;
/** Where the hips are on the wall (m). */
const HEIGHT = 0.315;
/** The face of the wall lies this far behind the middle (m). */
const FACE = 0.045;

/** From a floor to the wall: ahead becomes up, and up becomes away from the wall. */
const UPRIGHT = new Quaternion().setFromRotationMatrix(
  new Matrix4().makeBasis(new Vector3(-1, 0, 0), new Vector3(0, 0, 1), new Vector3(0, 1, 0)),
);

const wall = (): Mesh[] => [
  solid(new BoxGeometry(WALL.width - 0.006, WALL.high, WALL.thick - 0.008), "#6f675b"),
  ...Array.from({ length: COURSES * 2 }, (_, i) => {
    const course = Math.floor(i / 2);
    const wide = (course % 2 === i % 2 ? 0.62 : 0.38) * WALL.width - GAP;
    const stone = solid(new BoxGeometry(wide, 1, WALL.thick), STONES[(course % 2) * 2 + (i % 2)]!);
    stone.position.x = (i % 2 ? 1 : -1) * ((WALL.width - wide) / 2);
    return stone;
  }),
];

/** The crawl as it would be on a floor. */
function crawl(t: number, rig: Rig): Pose {
  const p = new Pose();
  const leg = rig.leg;
  const surge = -SURGE * CLIMBED * wave(t, 0.06, 2);
  for (const [name, lands] of LANDS) {
    const step = stride(t - lands, REACH * leg, PLANTED, LIFT * leg, 0.5, 0.35, 0.2, 0.3);
    const arm = name.startsWith("Arm");
    if (arm) step.heel *= 0.5;
    step.ahead += (arm ? APART : -APART) * leg;
    step.out = (arm ? 0.04 : 0.08) * leg;
    p.feet[name] = step;
  }
  const leftHipUp = swing(t, 0.03);
  p.move = [0.1 * leg * swing(t, 0.28), (-0.1 + 0.035 * swing(t, 0.02, 2)) * leg, surge];
  p.add("Hips", 0, -0.56 * leftHipUp, 0.1 * swing(t, 0.3));
  p.add("Spine1", 0, 0.34 * leftHipUp);
  p.add("Spine2", 0, 0.46 * leftHipUp);
  p.add("Chest", -0.03, 0.36 * leftHipUp, -0.14 * swing(t, 0.3));
  p.add("Neck1", -0.12, -0.28 * leftHipUp);
  p.gaze = [-0.16 + 0.05 * swing(t, 0.1, 2), 0.2 * leftHipUp, 0, 0.9];
  p.add("Tail1", 0.06, 0.38 * leftHipUp);
  for (let i = 2; i <= 6; i++) p.add("Tail" + i, i < 4 ? 0.03 : -0.02, 0.3 * wave(t, 0.13 * i - 0.24));
  return p;
}

/** Climbs straight up a wall: hands and feet hold on to one spot of it while they haul the body past. */
export default defineMotion({
  name: { ja: "壁を登る", en: "Climb" },
  seconds: 1.15,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const floor = crawl(t, rig);
    const p = new Pose();
    for (const [name, turn] of solve(rig, floor).turns) {
      const world = name === rig.rootName ? UPRIGHT.clone().multiply(turn) : turn;
      const e = new Euler().setFromQuaternion(world, "YXZ");
      p.turn[name] = [e.x, e.y, -e.z];
    }
    const rest = rig.bones.get(rig.rootName)!.head;
    const root = rest.clone().add(new Vector3(...floor.move)).sub(new Vector3(0, 0, rest.z));
    const at = root.applyQuaternion(UPRIGHT).add(new Vector3(0, HEIGHT, -FACE));
    p.move = at.sub(rest).toArray();
    liftedFeet(rig, p, ["ThighL", "ThighR", "ArmL", "ArmR"], 1);

    const thing = prop(rig, "climb", p, 1, wall);
    if (thing) {
      const [back, ...stones] = thing.children;
      back!.position.set(0, WALL.high / 2, -FACE - WALL.thick / 2 - 0.004);
      // The courses go down past the lizard, which stays in the middle of the view, and are cut off at both ends.
      stones.forEach((stone, i) => {
        const low = ((Math.floor(i / 2) - t * COURSES_PER_CYCLE + COURSES) % COURSES) * COURSE - COURSE;
        const [from, to] = [low + GAP / 2, low + COURSE - GAP / 2].map((y) => Math.max(0, Math.min(WALL.high, y))) as [number, number];
        stone.visible = to - from > 1e-4;
        stone.scale.y = Math.max(1e-4, to - from);
        stone.position.setY((from + to) / 2).setZ(-FACE - WALL.thick / 2);
      });
    }
    return p;
  },
});
