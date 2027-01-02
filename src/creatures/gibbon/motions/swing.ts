import { Group, type Mesh, Vector3 } from "three";
import { defineMotion } from "../../../lib/motion.ts";
import { type Pose, smooth, wave } from "../../../lib/pose.ts";
import { prop } from "../../../lib/prop.ts";
import type { Rig } from "../../../lib/rig.ts";
import { placed, posed, type Reach, shoulderOf, type Side, SIDES } from "../arms.ts";
import { leaf, wood } from "../tree.ts";

const TRAVEL = 1.3;
const GRIP_HEIGHT = 1.7;
const SHOULDERS_BELOW_GRIP = 0.42;
const RISE = 0.055;
const BRANCHES = 3;
const PARTS_OF_A_BRANCH = 5;
/** How far behind the hand that holds a branch stays in sight (m). */
const LEAVES_BEHIND = 0.85;

const at = (x: number, y: number, z: number) => new Vector3(x, y, z);

const branches = (): Mesh[] =>
  Array.from({ length: BRANCHES }, () => [
    wood(at(-0.34, -0.02, 0), at(0.34, 0.02, 0), 0.03, 0.02),
    wood(at(0.16, 0.01, 0), at(0.3, 0.1, 0.05), 0.011, 0.005),
    leaf(at(0.3, 0.1, 0.05), at(0.6, 0.8, 0.2), 0.12, 0),
    leaf(at(0.25, 0.07, 0.03), at(-0.2, 1, -0.3), 0.1, 1),
    leaf(at(0.33, 0.02, 0), at(1, 0.2, -0.2), 0.12, 1),
  ]).flat();

function shoulders(t: number): Vector3 {
  const z = TRAVEL * (t - 0.25) - 0.035 * Math.sin(4 * Math.PI * t);
  return at(0, GRIP_HEIGHT - SHOULDERS_BELOW_GRIP + RISE * Math.cos(4 * Math.PI * t), z);
}

function held(side: Side, t: number): [number, number] {
  const from = shoulders(t);
  const z = (side === "L" ? 0 : TRAVEL / 2) - from.z;
  const y = GRIP_HEIGHT - from.y;
  return [Math.atan2(z, -y), Math.hypot(z, y)];
}

function hermite(u: number, a: number, slopeA: number, b: number, slopeB: number): number {
  const v = u * u;
  const w = v * u;
  return (2 * w - 3 * v + 1) * a + (w - 2 * v + u) * slopeA + (-2 * w + 3 * v) * b + (w - v) * slopeB;
}

function wrist(side: Side, t: number): { y: number; z: number; angle: number; grip: number } {
  const own = (t - (side === "L" ? 0 : 0.5) + 1) % 1;
  const clock = (u: number) => (side === "L" ? u : u + 0.5);
  let angle: number;
  let length: number;
  let grip = 1;
  if (own < 0.5) {
    [angle, length] = held(side, clock(own));
  } else {
    const u = (own - 0.5) / 0.5;
    const h = 1e-4;
    const [a0, r0] = held(side, clock(0.5));
    const [a1, r1] = held(side, clock(0));
    const slope = (at: number, k: 0 | 1) => (held(side, clock(at + h))[k] - held(side, clock(at - h))[k]) / (4 * h);
    angle = hermite(u, a0, slope(0.5, 0), a1, slope(0, 0));
    length = hermite(u, r0, slope(0.5, 1), r1, slope(0, 1)) - 0.3 * Math.sin(Math.PI * u) ** 1.6;
    grip = 1 - smooth(u / 0.25) * (1 - smooth((u - 0.5) / 0.5));
  }
  return { y: -Math.cos(angle) * length, z: Math.sin(angle) * length, angle, grip };
}

function body(p: Pose, rig: Rig, t: number): void {
  const twist = 0.32 * Math.cos(2 * Math.PI * (t - 0.25));
  p.add("Hips", 0.04 + 0.42 * wave(t, 0.12, 2), 0.5 * twist, 0);
  p.add("Chest", -0.1 * wave(t, 0.1, 2), 0.5 * twist, 0);
  p.add("Head", -0.06 - 0.2 * wave(t, 0.11, 2), -twist);
  for (const [side, s] of SIDES) {
    p.add("Thigh" + side, -1.2 + 0.4 * wave(t, 0.17, 2) + 0.16 * s * wave(t, 0.1), 0, -0.1 * s);
    p.add("Shin" + side, 1.25 + 0.3 * wave(t, 0.24, 2) - 0.1 * s * wave(t, 0.1));
    p.add("Foot" + side, 0.3);
  }
  const now = placed(rig, p);
  const middle = now("ArmL", shoulderOf(rig, "L")).add(now("ArmR", shoulderOf(rig, "R"))).multiplyScalar(0.5);
  const to = shoulders(t);
  p.move = [-middle.x, to.y - middle.y, to.z - TRAVEL * (t - 0.25) - middle.z];
}

/** Square to an arm at this angle from straight down, so that the elbow never flips. */
const trailingElbow = (sign: number, angle: number) => at(0.6 * sign, -Math.sin(angle), -Math.cos(angle));

function arm(side: Side, sign: number, t: number): Reach {
  const centre = shoulders(t);
  const { y, z, angle, grip } = wrist(side, t);
  return {
    wrist: at(sign * (0.11 + 0.06 * (1 - grip)), centre.y + y, centre.z - TRAVEL * (t - 0.25) + z),
    elbow: trailingElbow(sign, angle).lerp(at(sign, 0, -0.35), grip),
    fingers: at(0, y, z).normalize().lerp(at(0, 1, 0.35).normalize(), grip),
  };
}

const wrapped = (x: number, length: number) => ((x % length) + length) % length;

export default defineMotion({
  name: { ja: "腕渡り", en: "Brachiate" },
  seconds: 1.2,
  loop: true,
  travel: TRAVEL,
  pose(t, rig) {
    const p = posed(rig, {
      body: (p) => body(p, rig, t),
      arms: () => ({ L: arm("L", 1, t), R: arm("R", -1, t) }),
      hanging: true,
    });
    const thing: Group | undefined = prop(rig, "branches", p, 1, branches);
    thing?.children.forEach((part, k) => {
      const i = Math.floor(k / PARTS_OF_A_BRANCH);
      const row = (BRANCHES * TRAVEL) / 2;
      const along = wrapped((i * TRAVEL) / 2 - TRAVEL * t + LEAVES_BEHIND, row);
      part.position.set(0, GRIP_HEIGHT + 0.055, along - LEAVES_BEHIND + TRAVEL / 4);
      part.scale.setScalar(Math.max(0.001, smooth(along / 0.05) * smooth((row - along) / 0.05)));
    });
    return p;
  },
});
