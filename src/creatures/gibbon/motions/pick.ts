import { CylinderGeometry, IcosahedronGeometry, type Mesh, Vector3 } from "three";
import { defineMotion } from "../../../lib/motion.ts";
import { flow, type Pose, track, wave } from "../../../lib/pose.ts";
import { prop, solid } from "../../../lib/prop.ts";
import type { Rig } from "../../../lib/rig.ts";
import { type At, placed, posed, type Reach, shoulderOf, type Side, SIDES } from "../arms.ts";
import { leaf, wood } from "../tree.ts";

const SECONDS = 5;
const at = (x: number, y: number, z: number) => new Vector3(x, y, z);

const GRIP = at(0.11, 1.4, 0);
const FRUIT = at(-0.22, 1.13, 0.36);
const TAKEN_S = 1.4;
const EATEN_S = 3.9;
const GROWS_S = 4.5;
const FRUIT_COLOR = "#e8732a";

const FORK = at(-0.3, 1.47, 0.02);
const BEND = at(-0.34, 1.45, 0.24);
const END = at(-0.24, 1.33, 0.42);

const bough = (): Mesh[] => [
  wood(at(0.62, 1.44, -0.03), GRIP.clone().add(at(0, 0.055, 0)), 0.045, 0.032),
  wood(GRIP.clone().add(at(0, 0.055, 0)), FORK, 0.032, 0.026),
  wood(FORK, at(-0.62, 1.56, -0.1), 0.02, 0.008),
  leaf(at(-0.6, 1.55, -0.1), at(-1, 0.5, -0.2), 0.14, 0),
  leaf(at(-0.55, 1.54, -0.08), at(-0.3, 1, 0.4), 0.13, 1),
  leaf(at(0.45, 1.48, -0.02), at(0.4, 1, 0.5), 0.14, 0),
  leaf(at(0.5, 1.48, -0.02), at(0.6, 0.8, -0.6), 0.13, 1),
];

/** Around the fork, which the whole branch turns about when it is pulled. */
const fruiting = (): Mesh[] => {
  const from = (p: Vector3) => p.clone().sub(FORK);
  const others = [
    [BEND.clone().lerp(END, 0.35), at(-0.34, 1.31, 0.3)],
    [END, at(-0.3, 1.23, 0.47)],
  ] as const;
  return [
    wood(from(FORK), from(BEND), 0.018, 0.013),
    wood(from(BEND), from(END), 0.013, 0.006),
    wood(from(END), from(FRUIT.clone().add(at(0, 0.045, 0))), 0.006, 0.005),
    ...others.flatMap(([top, p]) => [
      wood(from(top), from(p), 0.005, 0.004),
      solid(new IcosahedronGeometry(0.034, 1).translate(...from(p).toArray()), "#d9a03a"),
    ]),
    leaf(from(BEND), at(-1, 0.3, 0.3), 0.15, 0),
    leaf(from(BEND), at(0.6, 0.7, 0.3), 0.13, 1),
    leaf(from(END), at(0.5, 0.1, 1), 0.15, 0),
    leaf(from(END), at(-0.7, 0.3, 0.8), 0.14, 1),
    leaf(from(END).lerp(from(BEND), 0.5), at(0.9, 0.3, 0.5), 0.13, 0),
  ];
};

const fruit = (): Mesh[] => [
  solid(new IcosahedronGeometry(0.048, 1), FRUIT_COLOR),
  solid(new CylinderGeometry(0.014, 0.002, 0.012, 5).translate(0, 0.05, 0), "#5f8f3e"),
];

function body(p: Pose, rig: Rig, t: number): void {
  const time = t * SECONDS;
  const sway = wave(t, 0, 2);
  const drawn = track(time, [[1.6, 0], [2.2, 1], [4.0, 1], [4.6, 0]]);
  const reaching = track(time, [[0.4, 0], [1.3, 1], [1.5, 1], [2.2, 0]]);
  p.add("Hips", 0.08 * sway - 0.1 * drawn + 0.1 * reaching, 0.2 * sway - 0.3 * reaching, 0);
  p.add("Chest", 0.04 * drawn + 0.06 * reaching, -0.12 * reaching, -0.1 * reaching);
  const chewing = track(time, [[2.3, 0], [2.5, 1], [3.8, 1], [4.0, 0]]);
  const looking = track(time, [[0.2, 0], [0.7, 1], [1.5, 1], [2.1, 0]]);
  p.add("Head", 0.16 * drawn - 0.3 * looking + 0.07 * chewing * wave(time, 0, 3), -0.15 * looking, 0.08 * chewing * wave(time, 0.1, 1.5));
  for (const [side, s] of SIDES) {
    p.add("Thigh" + side, -0.75 + 0.2 * wave(t, 0.2 + 0.1 * s, 2) - 0.3 * drawn + 0.25 * s * reaching, 0, -0.22 * s);
    p.add("Shin" + side, 1.35 + 0.25 * wave(t, 0.35 + 0.1 * s, 2));
    p.add("Foot" + side, 0.25);
  }
  const swing = 0.09 * wave(t, 0.25, 2) + 0.1 * reaching;
  const shoulder = placed(rig, p)("ArmL", shoulderOf(rig, "L"));
  p.move = [GRIP.x - shoulder.x, GRIP.y - 0.49 * Math.cos(swing) - shoulder.y, GRIP.z + 0.49 * Math.sin(swing) - shoulder.z];
}

function picking(now: At, rig: Rig, time: number): Reach {
  const mouth = now("Muzzle", rig.bones.get("Muzzle")!.tail).add(at(-0.05, -0.075, 0.035));
  const hanging = now("ArmR", shoulderOf(rig, "R")).add(at(-0.07, -0.46, 0.06));
  const out = track(time, [[0.5, 0], [TAKEN_S, 1]]);
  const back = track(time, [[TAKEN_S + 0.1, 0], [2.3, 1]]);
  const down = track(time, [[EATEN_S, 0], [4.7, 1]]);
  const wrist = hanging.clone().lerp(FRUIT.clone().add(at(0, -0.06, -0.06)), out);
  wrist.lerp(mouth, back).lerp(hanging, down);
  wrist.add(at(0, -0.07, 0.06).multiplyScalar(Math.sin(Math.PI * back)));
  const bitten = flow(time, [[2.3, 0], [2.65, 1], [2.9, 0], [3.25, 1], [3.6, 0]]);
  wrist.add(at(0, -0.05, 0.03).multiplyScalar(bitten * (1 - down)));
  return {
    wrist,
    elbow: at(-0.7, -1, 0.1),
    fingers: at(0.35, 0.75, -0.2),
    turned: back * (1 - down),
  };
}

const HOLDING: Reach = { wrist: GRIP, elbow: at(1, 0, -0.3), fingers: at(0, 1, 0.35) };

export default defineMotion({
  name: { ja: "ぶら下がって実を食べる", en: "Hang and eat" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig: Rig) {
    const time = t * SECONDS;
    const p = posed(rig, {
      body: (p) => body(p, rig, t),
      arms: (now): Record<Side, Reach> => ({ L: HOLDING, R: picking(now, rig, time) }),
      hanging: true,
    });

    prop(rig, "bough", p, 1, bough);
    const branch = prop(rig, "branch", p, 1, fruiting);
    if (branch) {
      const since = time - TAKEN_S - 0.08;
      const pulled = track(time, [[1.1, 0], [TAKEN_S, 1]]);
      branch.position.copy(FORK);
      branch.rotation.x = since < 0 ? 0.1 * pulled : 0.16 * Math.cos(17 * since + 0.9) * Math.exp(-3 * since);
    }
    const food = prop(rig, "fruit", p, 1, fruit);
    if (food) {
      const hand = placed(rig, p)("HandR", rig.bones.get("HandR")!.tail);
      const held = time >= TAKEN_S && time < GROWS_S;
      const eaten = track(time, [[2.5, 0], [3.5, 0.45], [EATEN_S, 1]]);
      food.position.copy(held ? hand : FRUIT);
      food.scale.setScalar(Math.max(0.001, held ? 1 - eaten : time < TAKEN_S ? 1 : track(time, [[GROWS_S, 0], [SECONDS, 1]])));
    }
    return p;
  },
});
