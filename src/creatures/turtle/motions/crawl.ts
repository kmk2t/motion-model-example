import { BoxGeometry, CylinderGeometry, IcosahedronGeometry, type Mesh, type Object3D, Shape, ShapeGeometry, SphereGeometry, Vector2 } from "three";
import { type Aim, aimChain } from "../../../lib/aim.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { flow, Pose, smooth, wave } from "../../../lib/pose.ts";
import { prop, solid } from "../../../lib/prop.ts";
import { bump } from "../../../lib/quadruped.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";

/** The shares of a cycle in which the flippers drag the body on and in which they come round again. */
const PULL = [0.05, 0.44] as const;
const ROUND = [0.62, 1] as const;
/** Height of the middle of the shell when the belly lies on the sand (m). */
const LOW = 0.15;
const RIG = createRig(creature.rig);
const TRAVEL = 0.38 * RIG.length;
/** A front flipper from shoulder to tip (m), for the sweep that keeps the tip on its spot. */
const FLIPPER = RIG.bones.get("ArmL")!.head.distanceTo(RIG.bones.get("HandL")!.tail);
/** Azimuth of a front flipper as it is set down (rad): forward of straight out. */
const SET = 0.75;

const SAND = "#dcc79b";
const DUG = "#b89f70";
const HEAP = "#e9d8b2";
/** The patch of sand: how far it reaches ahead, behind and to either side (m). */
const PATCH = { front: 0.84, back: -0.84, side: 0.94 } as const;
const ROWS = Math.ceil((PATCH.front - PATCH.back) / TRAVEL) + 1;
/** Shells and pebbles in each stretch of beach: [left, along (0 to 1), size (m)]. */
const PEBBLES = [[0.8, 0.15, 0.022], [-0.82, 0.55, 0.028], [0.52, 0.8, 0.014], [-0.45, 0.35, 0.016]] as const;
const GRAINS = 6;
const PER_ROW = 2 * 3 + 1 + PEBBLES.length;

function patch(): ShapeGeometry {
  const [wide, long] = [PATCH.side, (PATCH.front - PATCH.back) / 2];
  const edge = Array.from({ length: 40 }, (_, i) => {
    const a = (2 * Math.PI * i) / 40;
    const superellipse = (Math.abs(Math.cos(a)) ** 5 + Math.abs(Math.sin(a)) ** 5) ** -0.2;
    const ragged = superellipse * (1 + 0.03 * Math.sin(3 * a + 1) + 0.025 * Math.sin(7 * a) + 0.015 * Math.sin(11 * a + 2));
    return new Vector2(wide * ragged * Math.cos(a), long * ragged * Math.sin(a));
  });
  return new ShapeGeometry(new Shape(edge)).rotateX(-Math.PI / 2);
}

const beach = (): Mesh[] => [
  solid(patch(), SAND),
  solid(new BoxGeometry(0.44, 0.006, -PATCH.back - 0.04), DUG),
  ...[1, -1].map(() => solid(new CylinderGeometry(0.035, 0.035, -PATCH.back - 0.04, 6).rotateX(Math.PI / 2).scale(1.4, 0.7, 1), HEAP)),
  ...Array.from({ length: ROWS }, () => [
    ...[1, -1].flatMap((side) => [
      solid(new CylinderGeometry(1, 1, 0.006, 12).scale(0.17, 1, 0.1).rotateY(0.35 * side), DUG),
      solid(new SphereGeometry(1, 10, 3, 0, 2 * Math.PI, 0, Math.PI / 2).scale(0.17, 0.07, 0.06).rotateY(0.35 * side), HEAP),
      solid(new CylinderGeometry(1, 1, 0.006, 8).scale(0.1, 1, 0.07).rotateY(-0.5 * side), DUG),
    ]),
    solid(new SphereGeometry(1, 10, 3, 0, 2 * Math.PI, 0, Math.PI / 2).scale(0.2, 0.025, 0.035), HEAP),
    ...PEBBLES.map(([, , size], i) => solid(new IcosahedronGeometry(size, 0), i % 2 ? "#f3ece0" : "#9a8a74")),
  ]).flat(),
  ...Array.from({ length: GRAINS * 2 }, (_, i) => solid(new IcosahedronGeometry(0.014 + 0.006 * (i % 3), 0), HEAP)),
];

/** How much of the way of one cycle the body has gone. */
const gone = (t: number) => smooth((t - PULL[0]) / (PULL[1] - PULL[0]));

function place(parts: Object3D[], t: number): void {
  const [ground, rut, left, right, ...rest] = parts;
  ground!.position.set(0, 0.004, (PATCH.front + PATCH.back) / 2);
  rut!.position.set(0, 0.005, PATCH.back / 2);
  [left!, right!].forEach((ridge, i) => ridge.position.set(i ? -0.25 : 0.25, 0, PATCH.back / 2));

  const grains = rest.slice(-2 * GRAINS);
  for (let row = 0; row < ROWS; row++) {
    const marks = rest.slice(row * PER_ROW, (row + 1) * PER_ROW);
    /** Puts a mark made `from` metres ahead of the middle, this many strokes ago; it goes by with the sand. */
    const put = (mesh: Object3D, x: number, from: number, made: number) => {
      const z = from - TRAVEL * (t + row);
      const shown = made * smooth((PATCH.front - 0.12 - z) / 0.1) * smooth((z - PATCH.back - 0.14) / 0.15);
      mesh.visible = shown > 0.01;
      mesh.scale.setScalar(Math.max(0.01, shown));
      const insideView = Math.max(PATCH.back, Math.min(PATCH.front, z));
      mesh.position.set(x, 0.006, insideView);
    };
    const digs = row ? 1 : gone(t);
    [1, -1].forEach((side, i) => {
      put(marks[3 * i]!, 0.7 * side, 0.6, digs);
      put(marks[3 * i + 1]!, 0.71 * side, 0.49, digs);
      put(marks[3 * i + 2]!, 0.42 * side, -0.25, digs);
    });
    put(marks[6]!, 0, 0.02, row ? 1 : smooth((t - 0.44) / 0.06));
    PEBBLES.forEach(([x, along], i) => put(marks[7 + i]!, x, PATCH.front + TRAVEL * along, 1));
  }
  grains.forEach((mesh, i) => {
    const side = i % 2 ? -1 : 1;
    const nth = Math.floor(i / 2);
    const u = Math.max(0, Math.min(1, (t - 0.6 - 0.012 * nth) / 0.17));
    mesh.visible = u > 0 && u < 1;
    mesh.position.set(side * (0.72 + 0.05 * nth + 0.12 * u), 0.02 + (0.5 + 0.12 * (nth % 3)) * u * (1 - u), 0.2 - (0.25 + 0.07 * nth) * u);
  });
}

/** Both front flippers heave together, as a turtle does on a beach: the chest comes up, lurches on and drops on the sand. */
export default defineMotion({
  name: { ja: "砂の上をはう", en: "Crawl" },
  seconds: 2.8,
  loop: true,
  travel: TRAVEL,
  pose(t, rig) {
    const p = new Pose();
    const round = Math.max(0, (t - ROUND[0]) / (ROUND[1] - ROUND[0]));
    const back = gone(t) - smooth(round);
    const heave = flow(t, [[0, 0.1], [0.06, 0.3], [0.2, 1], [0.34, 0.85], [0.45, -0.1], [0.5, 0.06], [0.56, 0], [0.9, 0]], true);
    const raised = Math.sin(Math.PI * round) ** 2;
    const sigh = bump(t, 0.7, 0.16);
    const rest = rig.bones.get("Body")!.head;

    p.move = [0, LOW - rest.y + 0.12 * heave + 0.008 * sigh, TRAVEL * (gone(t) - t)];
    p.add("Body", -0.23 * heave + 0.01 * sigh, 0.03 * wave(t, 0.1), 0.03 * heave * wave(t, 0));
    p.add("Neck1", 0.1 - 0.16 * heave + 0.1 * bump(t, 0.5, 0.1) - 0.22 * sigh, 0.06 * wave(t, 0.35));
    p.add("Head", 0.06 + 0.06 * heave + 0.06 * bump(t, 0.52, 0.1) - 0.14 * sigh, 0.06 * wave(t, 0.4));
    p.add("Tail1", -0.1 + 0.12 * heave, 0.15 * wave(t, 0.3));

    const azimuth = Math.acos(Math.cos(SET) - (TRAVEL / FLIPPER) * back);
    // The shoulder rises with the heave, so the flipper reaches further down to stay on the sand.
    const low = -0.28 * heave;
    for (const [side, sign] of [["L", 1], ["R", -1]] as const) {
      const front: Aim[] = [
        [sign * (azimuth - 0.25), -0.28 + low + 0.75 * raised],
        [sign * azimuth, -0.2 + low + 0.7 * raised],
        [sign * (azimuth + 0.2), -0.07 + 0.35 * raised],
      ];
      aimChain(p, rig, ["Arm" + side, "Fore" + side, "Hand" + side], front);
      // The hind flippers shove along, half spread behind.
      const spread = 2.1 + 0.65 * back;
      aimChain(p, rig, ["Thigh" + side, "Shin" + side, "Foot" + side], [
        [sign * (spread - 0.1), -0.34 - 0.25 * heave],
        [sign * spread, -0.24 - 0.1 * heave + 0.3 * raised],
        [sign * (spread + 0.1), -0.06 + 0.3 * raised],
      ]);
    }
    const sand = prop(rig, "crawl", p, 1, beach);
    if (sand) place(sand.children, t);
    return p;
  },
});
