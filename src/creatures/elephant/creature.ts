import { defineCreature } from "../../lib/motion.ts";
import type { ExtraSpec, Point } from "../../lib/rig.ts";
import type { TubeSpec } from "../../lib/skin.ts";

const HIDE = "#85807c";
const LIMB = "#78736f";
const EAR = "#928a86";
const TUSK = "#e8e0cc";
const NAIL = "#c9c0ae";
const EYE = "#16110e";

const sides = [["L", 1], ["R", -1]] as const;

const mirrored = (name: string, parent: string, from: Point, to: Point): ExtraSpec[] =>
  sides.map(([side, s]) => ({
    name: name + side,
    parent,
    from: [from[0] * s, from[1], from[2]],
    to: [to[0] * s, to[1], to[2]],
  }));

/** From the face down to the tip of the trunk. */
const TRUNK: readonly Point[] = [
  [0, 2.1, 1.65],
  [0, 1.75, 1.83],
  [0, 1.4, 1.91],
  [0, 1.06, 1.93],
  [0, 0.74, 1.93],
  [0, 0.47, 1.96],
  [0, 0.27, 2.07],
];

export const TRUNK_BONES = TRUNK.slice(1).map((_, i) => "Trunk" + (i + 1));

const trunk: ExtraSpec[] = TRUNK_BONES.map((name, i) => ({
  name,
  parent: i ? "Trunk" + i : "Head",
  from: TRUNK[i]!,
  to: TRUNK[i + 1]!,
}));

const leg = (bones: readonly string[]): TubeSpec => ({
  color: LIMB,
  rings: [
    [bones[0]!, 0.26, 0.34, { up: 0.12 }],
    [bones[0]!, 0.25, 0.3, { along: 0.55 }],
    [bones[1]!, 0.2, 0.22],
    [bones[1]!, 0.17, 0.18, { along: 0.6 }],
    [bones[2]!, 0.18, 0.18],
    [bones[3]!, 0.22, 0.14, { up: -0.01 }],
  ],
  end: [0.2, 0.09],
});

const toenail = (bone: string, out: number): TubeSpec => ({
  color: NAIL,
  rings: [
    [bone, 0.05, 0.05, { along: 0.7, out, up: -0.02 }],
    [bone, 0.045, 0.04, { along: 1.15, out, up: -0.035 }],
  ],
});

export default defineCreature({
  name: { ja: "ゾウ", en: "Elephant" },
  rig: {
    spine: [
      ["Hips", [0, 2.2, -0.95]],
      ["Spine1", [0, 2.28, -0.35]],
      ["Chest", [0, 2.3, 0.35]],
      ["Neck1", [0, 2.34, 0.9]],
      ["Head", [0, 2.42, 1.25]],
      [null, [0, 2.15, 1.7]],
    ],
    tail: [
      ["Tail1", [0, 2.3, -1.35]],
      ["Tail2", [0, 1.85, -1.52]],
      ["Tail3", [0, 1.4, -1.58]],
      [null, [0, 1.0, -1.6]],
    ],
    extra: [
      ...trunk,
      // The ears lie back along the neck; turning them outwards spreads them.
      ...mirrored("Ear", "Head", [0.4, 2.52, 1.22], [0.66, 2.33, 0.55]),
      ...mirrored("Tusk", "Head", [0.22, 2.04, 1.55], [0.3, 1.5, 2.25]),
      ...mirrored("Eye", "Head", [0.37, 2.4, 1.5], [0.43, 2.4, 1.52]),
    ],
    limbs: [
      {
        bones: ["Thigh", "Shin", "Foot", "Toes"],
        joints: [
          [0.42, 1.9, -0.98],
          [0.45, 1.1, -0.84],
          [0.45, 0.38, -1.0],
          [0.45, 0.14, -0.92],
          [0.45, 0.1, -0.72],
        ],
        parent: "Hips",
        steps: true,
      },
      {
        bones: ["Arm", "Fore", "Hand", "Fingers"],
        joints: [
          [0.45, 1.92, 0.62],
          [0.47, 1.1, 0.49],
          [0.47, 0.38, 0.62],
          [0.47, 0.14, 0.68],
          [0.47, 0.1, 0.88],
        ],
        parent: "Chest",
        steps: true,
      },
    ],
  },
  skin: [
    {
      color: HIDE,
      rings: [
        ["Hips", 0.3, 0.35, { ahead: -0.5, up: 0.05 }],
        ["Hips", 0.68, 0.72, { ahead: -0.22 }],
        ["Spine1", 0.86, 0.86, { up: -0.1 }],
        ["Chest", 0.8, 0.86, { up: -0.08 }],
        ["Neck1", 0.52, 0.6],
        ["Head", 0.4, 0.5],
      ],
    },
    {
      // A high domed head that runs into the root of the trunk.
      color: HIDE,
      rings: [
        ["Head", 0.38, 0.46, { along: -0.4 }],
        ["Head", 0.46, 0.56, { along: 0, up: 0.04 }],
        ["Head", 0.4, 0.46, { along: 0.45, up: 0.04 }],
        ["Head", 0.22, 0.25, { along: 0.95 }],
      ],
    },
    {
      color: HIDE,
      rings: [
        ["Trunk1", 0.23, 0.22, { along: -0.2 }],
        ["Trunk2", 0.165, 0.16],
        ["Trunk3", 0.13, 0.125],
        ["Trunk4", 0.105, 0.1],
        ["Trunk5", 0.085, 0.08],
        ["Trunk6", 0.07, 0.065],
      ],
      end: [0.065, 0.055],
    },
    {
      color: EAR,
      across: [0, 1, 0],
      rings: [
        ["Ear", 0.26, 0.05, { along: -0.1 }],
        ["Ear", 0.52, 0.035, { along: 0.35, up: -0.03 }],
        ["Ear", 0.56, 0.025, { along: 0.7, up: -0.1 }],
      ],
      end: [0.3, 0.02],
    },
    { color: TUSK, rings: [["Tusk", 0.08, 0.08], ["Tusk", 0.062, 0.062, { along: 0.5, up: -0.08 }]], end: [0.015, 0.015] },
    { color: EYE, rings: [["Eye", 0.05, 0.045]], end: [0.03, 0.028] },
    {
      color: HIDE,
      rings: [
        ["Tail1", 0.11, 0.11],
        ["Tail2", 0.06, 0.06],
        ["Tail3", 0.04, 0.04],
      ],
      end: [0.03, 0.03],
    },
    { color: "#3f3934", rings: [["Tail3", 0.06, 0.06, { along: 0.65 }], ["Tail3", 0.09, 0.09, { along: 1 }]], end: [0.02, 0.02] },
    leg(["Thigh", "Shin", "Foot", "Toes"]),
    leg(["Arm", "Fore", "Hand", "Fingers"]),
    ...["Toes", "Fingers"].flatMap((bone) => [toenail(bone, -0.11), toenail(bone, 0.02), toenail(bone, 0.13)]),
  ],
});
