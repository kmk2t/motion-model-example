import { CylinderGeometry, IcosahedronGeometry, type Mesh, type Object3D, TorusGeometry } from "three";
import { solve } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, track } from "../../../lib/pose.ts";
import { carried, prop, solid } from "../../../lib/prop.ts";
import type { Rig } from "../../../lib/rig.ts";
import { type Wing, wings } from "../wings.ts";

const SECONDS = 7.5;
/** Each sip: when it begins, how much slower than the keys it goes, and how often it swallows. */
const SIPS = [
  { at: 0.3, pace: 1.25, gulps: 3 },
  { at: 4.15, pace: 1.1, gulps: 2 },
] as const;

/** When the bill dips into the water and when it leaves it, in the time of a sip. */
const DIPS = 0.64;
const LEAVES = 1.14;
/** The first swallow, and the time between two (s). */
const GULP = 1.95;
const AGAIN = 0.3;

/**
 * Packed away for standing with the body tipped: the upper arm back over the
 * shoulder, the feathers of the forearm close down the flank, and the hand
 * flat along the back with its tip over the tail.
 */
const PACKED: Wing = { arm: [0.17, 1.23, -0.17], fore: [-0.98, -1.77, 0.81], hand: [-0.76, 2.27, -0.05] };

/** A rock pool: where its middle is ahead of the bird, its half width and half length, and the level of the water (m). */
const POOL = { ahead: 0.265, wide: 0.17, long: 0.135, level: 0.021 } as const;
const STONES = 13;
const RINGS = 3;
const DROPS = 4;

const pool = (): Mesh[] => [
  solid(new CylinderGeometry(1, 1.16, POOL.level - 0.002, 18).scale(POOL.wide + 0.014, 1, POOL.long + 0.014), "#a2937c"),
  solid(new CylinderGeometry(1, 1, 0.002, 24).scale(POOL.wide, 1, POOL.long), "#5fa6c9"),
  ...Array.from({ length: STONES }, (_, i) =>
    solid(new IcosahedronGeometry(0.018 + 0.006 * ((i * 5) % 4), 0).scale(1.25, 0.75, 1), ["#8f8474", "#a89c88", "#7d7468"][i % 3]!),
  ),
  ...Array.from({ length: RINGS * SIPS.length }, () => solid(new TorusGeometry(1, 0.035, 4, 24).rotateX(Math.PI / 2).scale(1, 0.1, 1), "#dff1f8")),
  ...Array.from({ length: DROPS * SIPS.length }, () => solid(new IcosahedronGeometry(0.008, 1).scale(0.8, 1.3, 0.8), "#8fcbe6")),
];

function place(parts: Object3D[], s: number, tipAt: (s: number) => { x: number; y: number; z: number }): void {
  const [bank, water, ...rest] = parts;
  bank!.position.set(0, (POOL.level - 0.002) / 2, POOL.ahead);
  water!.position.set(0, POOL.level - 0.001, POOL.ahead);
  rest.splice(0, STONES).forEach((stone, i) => {
    const a = (2 * Math.PI * (i + 0.3 * ((i * 3) % 2))) / STONES;
    stone.position.set(Math.cos(a) * (POOL.wide + 0.018), 0.014, POOL.ahead + Math.sin(a) * (POOL.long + 0.018));
    stone.rotation.y = 2.4 * i;
  });
  SIPS.forEach(({ at, pace }, sip) => {
    const time = (now: number) => at + pace * now;
    rest.slice(sip * RINGS, (sip + 1) * RINGS).forEach((ring, i) => {
      const from = time([DIPS, 0.88, LEAVES][i]!);
      const age = Math.max(0, Math.min(1, (s - from) / 1.1));
      const middle = tipAt(from);
      ring.visible = age > 0 && age < 1;
      const size = Math.min(0.015 + 0.1 * age, POOL.long - Math.abs(middle.z - POOL.ahead) - 0.004);
      ring.scale.set(size, Math.max(0.01, 1 - age) * 0.3, size);
      ring.position.set(middle.x, POOL.level, middle.z);
    });
    rest.slice(RINGS * SIPS.length + sip * DROPS, RINGS * SIPS.length + (sip + 1) * DROPS).forEach((drop, i) => {
      const from = time(LEAVES + 0.09 + 0.085 * i);
      const { x, y, z } = tipAt(from);
      const fallen = Math.max(POOL.level, y - 4.9 * Math.max(0, s - from) ** 2);
      drop.visible = s > from && fallen > POOL.level;
      drop.position.set(x, fallen, z);
    });
  });
}

function body(s: number, rig: Rig): Pose {
  const p = new Pose();
  const sum = (of: (now: number, gulps: number) => number) =>
    SIPS.reduce((all, { at, pace, gulps }) => all + of((s - at) / pace, gulps), 0);
  const neck = sum((now) => flow(now, [[0, 0], [0.52, 1], [1.1, 1], [1.5, 0]]));
  const tip = sum((now) => flow(now, [[0.05, 0], [0.68, 1], [1.12, 1.03], [1.8, -0.12], [2.2, 0], [2.4, 0]]));
  const skim = sum((now) => flow(now, [[0.62, 0], [1.1, 1], [1.55, 0]]));
  const up = sum((now, gulps) => flow(now, [[1.14, 0], [1.62, 1.06], [1.82, 1], [GULP + AGAIN * gulps, 0.95], [GULP + AGAIN * gulps + 0.42, 0]]));
  const open = sum((now) => track(now, [[0.44, 0], [0.62, 1], [1, 0.8], [1.16, 0]]));
  const gulp = sum((now, gulps) => {
    let all = 0;
    for (let i = 0; i < gulps; i++) all += track(now - GULP - AGAIN * i, [[-0.1, 0], [0, 1], [0.16, 0]]);
    return all;
  });
  const shake = track(s, [[6.7, 0], [6.8, 1], [7.05, 0.7], [7.25, 0]]) * Math.sin(2 * Math.PI * 6 * (s - 6.7));
  const glance = track(s, [[0, 0], [0.16, 1], [0.45, 0]]);

  for (const side of ["L", "R"]) p.feet["Thigh" + side] = new Foot();
  p.move = [0, rig.leg * (-0.06 - 0.212 * tip - 0.1 * skim + 0.04 * up - 0.05 * gulp), rig.leg * (-0.16 * tip + 0.24 * skim - 0.06 * up)];
  p.add("Hips", 0.4 * tip - 0.2 * up, 0, 0.03 * shake);
  p.add("Chest", 0.1 * neck - 0.1 * up);
  p.add("Neck1", 0.92 * neck - 0.16 * skim - 0.18 * up + 0.2 * gulp);
  p.add("Neck2", 0.32 * neck - 0.1 * skim - 0.12 * up - 0.18 * gulp, 0.1 * shake);
  p.add("Head", -0.95 * neck + 0.16 * skim - 0.55 * up - 0.12 * gulp + 0.1 * glance, 0.25 * shake, 0.3 * glance + 0.3 * shake);
  p.add("Jaw", 0.2 * open + 0.24 * gulp);
  // The tail balances the body a moment later, and flicks when it stands up again.
  const late = sum((now) => flow(now - 0.14, [[0.1, 0], [0.64, 1], [1.12, 1], [1.64, -1], [2, 0.3], [2.4, 0]]));
  p.add("Tail1", 0.16 * late, 0.12 * shake);
  wings(p, { ...PACKED, arm: [PACKED.arm[0], PACKED.arm[1], PACKED.arm[2] - 0.05 * Math.abs(shake) - 0.02 * Math.max(0, late)] });
  return p;
}

/**
 * At a rock pool, the neck goes down first and the body tips after it; the bill
 * skims forward through the water, and the head comes up and back, dripping, to
 * let the water run down the throat.
 */
export default defineMotion({
  name: { ja: "飲む", en: "Drink" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const s = t * SECONDS;
    const p = body(s, rig);
    const thing = prop(rig, "drink", p, 1, pool);
    if (thing) {
      place(thing.children, s, (then) => carried(rig, solve(rig, body(then, rig)), "Bill", rig.bones.get("Bill")!.tail));
    }
    return p;
  },
});
