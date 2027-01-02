import { CylinderGeometry, type Mesh, Vector3 } from "three";
import { solve } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Pose, smooth, wave } from "../../../lib/pose.ts";
import { carried, liftedFeet, prop, solid } from "../../../lib/prop.ts";
import type { Rig } from "../../../lib/rig.ts";
import { reachArm, SIDES } from "../arms.ts";

/** Distance from one hold of a hand to its next (m), covered in one cycle. */
const TRAVEL = 1;
/** Height of the wrist that hangs from the branch (m). */
const GRIP = 1.4;
/** The shoulders below the grip, and how much higher they are as the hands change over (m). */
const BELOW = 0.47;
const RISE = 0.035;
const BRANCHES = 4;

const branches = (): Mesh[] =>
  Array.from({ length: BRANCHES }, () => solid(new CylinderGeometry(0.022, 0.026, 0.52, 7).rotateZ(Math.PI / 2), "#7a5a3a"));

/** The middle of the shoulders, ahead of where the left hand holds at the start of the cycle (m). */
function shoulders(t: number): Vector3 {
  const z = TRAVEL * (t - 0.25) - 0.03 * Math.sin(4 * Math.PI * t);
  return new Vector3(0, GRIP - BELOW + RISE * Math.cos(4 * Math.PI * t), z);
}

/** Where the wrist of a hand is while it holds, from the middle of the shoulders: [angle from straight down, distance]. */
function held(side: "L" | "R", t: number): [number, number] {
  const from = shoulders(t);
  const z = (side === "L" ? 0 : TRAVEL / 2) - from.z;
  const y = GRIP - from.y;
  return [Math.atan2(z, -y), Math.hypot(z, y)];
}

function hermite(u: number, a: number, slopeA: number, b: number, slopeB: number): number {
  const v = u * u;
  const w = v * u;
  return (2 * w - 3 * v + 1) * a + (w - 2 * v + u) * slopeA + (-2 * w + 3 * v) * b + (w - v) * slopeB;
}

/** The wrist from the middle of the shoulders (y, z), and how far it grips. */
function wrist(side: "L" | "R", t: number): { y: number; z: number; grip: number } {
  // Each hand holds for the first half of its own cycle; the right one is half a cycle later.
  const own = (t - (side === "L" ? 0 : 0.5) + 1) % 1;
  const clock = (u: number) => (side === "L" ? u : u + 0.5);
  let angle: number;
  let length: number;
  let grip = 1;
  if (own < 0.5) {
    [angle, length] = held(side, clock(own));
  } else {
    // It swings round underneath, leaving and catching at the speed the holding hand had.
    const u = (own - 0.5) / 0.5;
    const h = 1e-4;
    const [a0, r0] = held(side, clock(0.5));
    const [a1, r1] = held(side, clock(0));
    // Per half cycle, the time the swing takes.
    const slope = (at: number, k: 0 | 1) => (held(side, clock(at + h))[k] - held(side, clock(at - h))[k]) / (4 * h);
    // From behind and above, through straight down, to ahead and above.
    angle = hermite(u, a0, slope(0.5, 0), a1, slope(0, 0));
    length = hermite(u, r0, slope(0.5, 1), r1, slope(0, 1)) - 0.16 * Math.sin(Math.PI * u) ** 2;
    grip = 1 - smooth(u / 0.25) * (1 - smooth((u - 0.75) / 0.25));
  }
  return { y: -Math.cos(angle) * length, z: Math.sin(angle) * length, grip };
}

function body(t: number, rig: Rig): Pose {
  const p = new Pose();
  // The body twists towards the arm that reaches, and the legs swing after the shoulders.
  const twist = 0.28 * Math.cos(2 * Math.PI * (t - 0.25));
  p.add("Hips", 0.16 * wave(t, 0.1, 2), 0.5 * twist, 0);
  p.add("Chest", -0.05 * wave(t, 0.1, 2), 0.5 * twist, 0);
  p.add("Head", -0.08 * wave(t, 0.1, 2), -twist);
  for (const [side, s] of SIDES) {
    p.add("Thigh" + side, -0.55 + 0.35 * wave(t, 0.2, 2) + 0.15 * s * wave(t, 0.1), 0, -0.1 * s);
    p.add("Shin" + side, 1.25 + 0.3 * wave(t, 0.3, 2));
    p.add("Foot" + side, 0.2);
  }
  const solved = solve(rig, p);
  const [left, right] = SIDES.map(([side]) => carried(rig, solved, "Arm" + side, rig.bones.get("Arm" + side)!.head));
  const middle = left!.add(right!).multiplyScalar(0.5);
  const to = shoulders(t);
  // The rig stays on the spot; the ground goes by underneath.
  p.move = [-middle.x, to.y - middle.y, to.z - TRAVEL * (t - 0.25) - middle.z];
  return p;
}

const wrapped = (x: number, length: number) => ((x % length) + length) % length;

export default defineMotion({
  name: { ja: "腕渡り", en: "Brachiate" },
  seconds: 1.15,
  loop: true,
  travel: TRAVEL,
  pose(t, rig) {
    const p = body(t, rig);
    const centre = shoulders(t);
    centre.z -= TRAVEL * (t - 0.25);
    for (const [side, s] of SIDES) {
      const { y, z, grip } = wrist(side, t);
      const target = new Vector3(s * 0.11, centre.y + y, centre.z + z);
      // Holding, the hand hooks up over the branch; free, it trails along the arm.
      const hand = new Vector3(0, y, z).normalize().lerp(new Vector3(0, 1, 0.35).normalize(), grip);
      reachArm(p, rig, side, target, new Vector3(s, 0, -0.35), hand);
    }
    liftedFeet(rig, p, ["ThighL", "ThighR"], 1);

    const thing = prop(rig, "branches", p, 1, branches);
    // The branches pass overhead as the ground does underneath: one for every hold.
    thing?.children.forEach((branch, i) => {
      const z = wrapped((i * TRAVEL) / 2 - TRAVEL * t + TRAVEL / 2, 2 * TRAVEL) - TRAVEL / 2;
      branch.position.set(0, GRIP + 0.06, z + TRAVEL / 4);
    });
    return p;
  },
});
