import { BoxGeometry, type Mesh, Vector3 } from "three";
import { solve, stride, strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { carried, prop, solid } from "../../../lib/prop.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { TAILS } from "../stand.ts";

const REACH_PER_LEG = 0.3;
const PLANTED = 0.74;
const LANDS = [["ThighL", 0.1], ["ArmL", 0.35], ["ThighR", 0.6], ["ArmR", 0.85]] as const;
/** Edge of the crate (m). */
const SIZE = 1.7;
const EDGE = 0.12;

const crate = (): Mesh[] => {
  const half = SIZE / 2;
  const edges = [0, 1, 2].flatMap((axis) =>
    [-1, 1].flatMap((a) =>
      [-1, 1].map((b) => {
        const size: [number, number, number] = [EDGE, EDGE, EDGE];
        size[axis] = SIZE + EDGE / 2;
        const bar = solid(new BoxGeometry(...size), "#7c5227");
        const at: [number, number, number] = [0, 0, 0];
        at[(axis + 1) % 3] = a * half;
        at[(axis + 2) % 3] = b * half;
        bar.position.set(...at);
        return bar;
      }),
    ),
  );
  // A brace across each side.
  const braces = [-1, 1].map((side) => {
    const brace = solid(new BoxGeometry(0.04, SIZE * 1.36, EDGE), "#8c6030");
    brace.position.x = side * (half + 0.005);
    brace.rotation.x = side * (Math.PI / 4);
    return brace;
  });
  return [solid(new BoxGeometry(SIZE, SIZE, SIZE), "#b98a52"), ...edges, ...braces];
};

/** One shove per half cycle: a quick heave and a slower give. */
const shove = (t: number) => Math.max(0, wave(t, 0.1, 2)) ** 2;

function body(t: number, leg: number): Pose {
  const p = new Pose();
  for (const [name, lands] of LANDS) {
    const hind = name.startsWith("Thigh");
    const foot = stride(t - lands, REACH_PER_LEG * leg, PLANTED, 0.08 * leg, hind ? 0.7 : 0.35, 0.4, 0.5, 1);
    // Braced wide, and the hind feet far back to drive from.
    foot.out = (hind ? 0.02 : 0.05) * leg;
    foot.ahead += (hind ? -0.12 : -0.02) * leg;
    p.feet[name] = foot;
  }
  const heave = shove(t);
  p.move = [0.035 * leg * wave(t, 0.1), (-0.16 - 0.03 * heave) * leg, (-0.05 + 0.09 * heave) * leg];
  p.add("Hips", 0.12 + 0.02 * heave, -0.05 * wave(t, -0.2), -0.05 * wave(t, 0.07));
  p.add("Spine2", -0.015 * heave, 0.03 * wave(t, -0.05));
  p.add("Chest", 0.03 - 0.02 * heave, 0.03 * wave(t, 0.05), 0.04 * wave(t, 0.29));
  // The head is down and the shield and horns take the load.
  p.add("Neck1", 0.08 - 0.05 * heave);
  p.add("Neck2", 0.03 - 0.04 * heave);
  p.add("Head", 0.05 - 0.04 * heave, 0.04 * wave(t, 0.1));
  TAILS.forEach((name, i) => {
    p.add(name, -0.06 + 0.04 * shove(t - 0.06 * i), (0.05 + 0.01 * i) * wave(t, 0.25 + 0.08 * i));
  });
  return p;
}

/** Head down behind a crate, it drives with its legs and shoves the load along twice a cycle. */
export default defineMotion({
  name: { ja: "押す", en: "Push" },
  seconds: 2,
  loop: true,
  travel: strideLength(REACH_PER_LEG * createRig(creature.rig).leg, PLANTED),
  pose(t, rig) {
    const p = body(t, rig.leg);
    const thing = prop(rig, "push", p, 1, crate);
    if (thing) {
      // The near face rests against whatever of the head reaches furthest.
      const solved = solve(rig, p);
      const front = Math.max(
        ...["Head", "NoseHorn", "HornL", "HornR", "Jaw"].map((name) => carried(rig, solved, name, rig.bones.get(name)!.tail).z),
      );
      thing.position.copy(new Vector3(0, SIZE / 2 + EDGE / 2, front + SIZE / 2 + EDGE));
      thing.rotation.x = -0.025 * shove(t - 0.03);
    }
    return p;
  },
});
