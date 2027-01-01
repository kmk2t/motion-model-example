import { BoxGeometry, IcosahedronGeometry, type Mesh, type Object3D } from "three";
import { type Solved, solve, stride, strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Pose, smooth, wave } from "../../../lib/pose.ts";
import { carried, prop, solid } from "../../../lib/prop.ts";
import { createRig, type Rig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { TAILS } from "../stand.ts";

/** Lengths as ratios of the leg. */
const REACH = 0.25;
const PLANTED = 0.76;
const TRAVEL = strideLength(REACH * createRig(creature.rig).leg, PLANTED);
const LANDS = [["ThighL", 0.02], ["ArmL", 0.27], ["ThighR", 0.52], ["ArmR", 0.77]] as const;
/** When in the cycle the load gives way: twice, as either hind leg stretches. */
const GIVES = 0.32;

/** Size of the crate (m): low enough for the brow horns to pass over it. */
const CRATE = { wide: 1.9, high: 1.5, deep: 1.5 } as const;
const EDGE = 0.13;
const EARTH = ["#8a7458", "#78644a", "#97815f"] as const;
/** The furrows behind the crate: their length (m) and the lumps along them in one cycle. */
const FURROW = 3.2;
const LUMPS_PER_CYCLE = 6;
const LUMPS = Math.ceil(FURROW / (TRAVEL / LUMPS_PER_CYCLE));
/** Clods in the bank of earth, and those that hop off it with each shove. */
const BANK = 26;
const HOPS = 8;

const crate = (): Mesh => {
  const size = [CRATE.wide, CRATE.high, CRATE.deep] as const;
  const box = solid(new BoxGeometry(...size), "#b98a52");
  for (const axis of [0, 1, 2]) {
    for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]] as const) {
      const bar: [number, number, number] = [EDGE, EDGE, EDGE];
      bar[axis] = size[axis]! + EDGE / 2;
      const mesh = solid(new BoxGeometry(...bar), "#7c5227");
      mesh.position.setComponent((axis + 1) % 3, (a * size[(axis + 1) % 3]!) / 2);
      mesh.position.setComponent((axis + 2) % 3, (b * size[(axis + 2) % 3]!) / 2);
      box.add(mesh);
    }
  }
  for (const side of [-1, 1]) {
    const brace = solid(new BoxGeometry(0.04, Math.hypot(CRATE.high, CRATE.deep), EDGE), "#8c6030");
    brace.position.x = side * (CRATE.wide / 2 + 0.005);
    brace.rotation.x = side * Math.atan2(CRATE.deep, CRATE.high);
    box.add(brace);
  }
  return box;
};

const clods = (count: number): Mesh[] =>
  Array.from({ length: count }, (_, i) => solid(new IcosahedronGeometry(1, 0), EARTH[i % EARTH.length]!));

const load = (): Mesh[] => [
  crate(),
  ...[0, 1].map(() => solid(new BoxGeometry(0.3, 0.02, FURROW), "#a3906f")),
  ...clods(BANK + LUMPS * 2 + HOPS),
];

/** How much faster than the mean the load moves: it sticks and gives way twice a cycle, and never goes back. */
const LURCH = 0.95;
/** How far the load is ahead of a steady pace (m). */
const ahead = (t: number) => (LURCH * TRAVEL * wave(t, GIVES, 2)) / (4 * Math.PI);
/** 0 while the load sticks, 1 as it slides fastest. */
const sliding = (t: number) => 0.5 + 0.5 * Math.cos(4 * Math.PI * (t - GIVES));

function body(t: number, leg: number): Pose {
  const p = new Pose();
  for (const [name, lands] of LANDS) {
    const hind = name.startsWith("Thigh");
    const foot = stride(t - lands, REACH * leg, PLANTED, (hind ? 0.11 : 0.09) * leg, hind ? 0.85 : 0.4, 0.4, 0.5, 0.9);
    // Braced wide, and the hind feet far back to drive from.
    foot.out = (hind ? 0.05 : 0.08) * leg;
    foot.ahead += (hind ? -0.2 : -0.02) * leg;
    p.feet[name] = foot;
  }
  const strain = 1 - sliding(t + 0.07);
  const drive = wave(t, GIVES - 0.07, 2);
  p.move = [0.05 * leg * wave(t, 0.14), (-0.15 - 0.055 * strain) * leg, 0];
  p.add("Hips", 0.14 - 0.035 * drive, -0.06 * wave(t, -0.2), -0.07 * wave(t, 0.1));
  p.add("Spine1", 0.05 * strain);
  p.add("Spine2", 0.02 - 0.05 * strain, 0.04 * wave(t, -0.05));
  p.add("Chest", 0.03 - 0.04 * drive, 0.04 * wave(t, 0.05), 0.06 * wave(t, 0.34));
  p.add("Neck1", 0.02 + 0.06 * strain);
  p.add("Neck2", -0.05 * strain);
  p.gaze = [0.06 + 0.05 * strain, 0.05 * wave(t, 0.05), 0.05 * wave(t, 0.3), 0.9];
  TAILS.forEach((name, i) => {
    p.add(name, 0.02 + 0.07 * wave(t, GIVES + 0.05 + 0.05 * i, 2), (0.07 + 0.02 * i) * wave(t, 0.3 + 0.08 * i));
  });
  return p;
}

/** How far forward the head reaches (m). */
function frontOf(rig: Rig, solved: Solved): number {
  return Math.max(...["Head", "NoseHorn"].map((name) => carried(rig, solved, name, rig.bones.get(name)!.tail).z));
}

const middles = new WeakMap<Rig, number>();

/** The head stays against the face of the crate, so the body takes up what the neck gives. */
function pressed(t: number, rig: Rig): { pose: Pose; front: number } {
  let middle = middles.get(rig);
  if (middle === undefined) middles.set(rig, (middle = frontOf(rig, solve(rig, body(GIVES, rig.leg)))));
  const pose = body(t, rig.leg);
  const front = middle + ahead(t);
  pose.move[2] = front - frontOf(rig, solve(rig, pose));
  return { pose, front };
}

const cycled = (x: number, length = 1) => ((x % length) + length) % length;

/** Puts the load in front of the head at `t`; `middle` is where the middle of the crate is (m ahead). */
function place([box, ...earth]: Object3D[], t: number, middle: number): void {
  const slides = sliding(t);
  const tilt = 0.012 + 0.03 * sliding(t - 0.03);
  const judder = 0.006 * slides * wave(t, 0, 22);
  box!.position.set(0.012 * wave(t, GIVES + 0.1), (CRATE.high + EDGE) / 2 + (tilt * CRATE.deep) / 2 + judder, middle);
  box!.rotation.set(tilt, 0.025 * wave(t, GIVES), 0.006 * slides * wave(t, 0.1, 18));

  const near = middle - CRATE.deep / 2;
  const far = middle + (CRATE.deep + EDGE) / 2;
  const rail = CRATE.wide / 2 - 0.1;
  const furrows = earth.slice(0, 2);
  const bank = earth.slice(2, 2 + BANK);
  const lumps = earth.slice(2 + BANK, -HOPS);
  const hops = earth.slice(-HOPS);

  furrows.forEach((mesh, i) => mesh.position.set((i ? -1 : 1) * rail, 0.004, near - FURROW / 2));
  bank.forEach((mesh, i) => {
    const at = (2 * (i + 0.5)) / BANK - 1;
    const back = Math.max(0, Math.abs(at) - 0.72) / 0.28;
    const size = 0.09 + 0.035 * ((i * 5) % 4) + 0.03 * slides;
    const across = (CRATE.wide / 2 + 0.16) * Math.sign(at) * Math.min(1, Math.abs(at) / 0.72);
    mesh.position.set(across + 0.05 * (((i * 3) % 3) - 1), 0.01 + 0.04 * slides * ((i * 2) % 3), far + 0.06 - 0.8 * back + 0.09 * ((i * 7) % 3));
    mesh.scale.set(1.3 * size, 0.85 * size, size);
    mesh.rotation.set(2 * Math.PI * t * (1 + (i % 2)) + i, 1.3 * i, 0);
  });
  lumps.forEach((mesh, i) => {
    const [k, side] = [Math.floor(i / 2), i % 2 ? -1 : 1];
    const back = ((k + t * LUMPS_PER_CYCLE) % LUMPS) * (TRAVEL / LUMPS_PER_CYCLE) + ahead(t);
    const there = smooth(back / 0.3) * (1 - smooth((back - FURROW + 0.7) / 0.6));
    const size = 0.055 + 0.055 * there;
    mesh.visible = there > 0.01;
    mesh.position.set(side * (rail + (k % 2 ? 0.17 : -0.17)), 0, near - back);
    mesh.scale.set(size, 0.6 * size * there + 1e-4, 1.7 * size);
  });
  hops.forEach((mesh, i) => {
    const flown = Math.min(1, cycled((t - GIVES + 0.12 - 0.02 * i) * 2) / 0.55);
    const out = (2 * (i + 0.5)) / HOPS - 1;
    mesh.visible = flown < 1;
    mesh.scale.setScalar(0.045 + 0.02 * (i % 3));
    mesh.position.set(
      out * (CRATE.wide / 2 + 0.2 + 0.3 * flown),
      (1.6 + 0.6 * (i % 3)) * flown * (1 - flown),
      far + 0.1 + 0.5 * flown - 1.5 * Math.max(0, Math.abs(out) - 0.7),
    );
    mesh.rotation.set(7 * flown + i, i, 0);
  });
}

/** Nose down behind a crate, it digs in, strains until the load gives way and shoves it over the ground twice a cycle. */
export default defineMotion({
  name: { ja: "押す", en: "Push" },
  seconds: 2.4,
  loop: true,
  travel: TRAVEL,
  pose(t, rig) {
    const { pose: p, front } = pressed(t, rig);
    const thing = prop(rig, "push", p, 1, load);
    if (thing) place(thing.children, t, front + (EDGE + CRATE.deep) / 2);
    return p;
  },
});
