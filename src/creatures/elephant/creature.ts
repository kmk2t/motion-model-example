import { defineCreature } from "../../lib/motion.ts";
import type { ExtraSpec, Point } from "../../lib/rig.ts";
import type { TubeSpec } from "../../lib/skin.ts";

const HIDE = "#8f8984";
const BELLY = "#c9c0b7";
const LIMB = "#85807b";
const EAR = "#87807c";
const INNER_EAR = "#958681";
const MOUTH = "#b57f78";
const TUSK = "#efe7d3";
const NAIL = "#d6cdba";
const EYE = "#16110e";

const ON_EDGE = [Math.cos(Math.PI / 8), Math.sin(Math.PI / 8), 0] as const;

const sides = [["L", 1], ["R", -1]] as const;

const mirrored = (name: string, parent: string, from: Point, to: Point): ExtraSpec[] =>
  sides.map(([side, s]) => ({
    name: name + side,
    parent: parent === "Ear" ? parent + side : parent,
    from: [from[0] * s, from[1], from[2]],
    to: [to[0] * s, to[1], to[2]],
  }));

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

/** The belly in radii of the body: it comes out of the lowest two faces of the body only. */
const UNDERSIDE = { wide: 0.715, high: 0.454, below: 0.542 } as const;

/** [bone, radius, ahead, up] of the rings of the body. */
const BODY: readonly (readonly [string, number, number, number])[] = [
  ["Hips", 0.34, -0.56, 0.02],
  ["Hips", 0.7, -0.3, -0.02],
  ["Hips", 0.83, 0.15, -0.02],
  ["Spine1", 0.88, 0.1, -0.06],
  ["Chest", 0.83, 0, -0.04],
  ["Neck1", 0.56, -0.05, 0],
  ["Head", 0.42, 0, 0],
];

const leg = (bones: readonly string[], thick: number): TubeSpec => ({
  color: LIMB,
  rings: [
    [bones[0]!, 0.24 * thick, 0.36 * thick, { up: 0.16 }],
    [bones[0]!, 0.26 * thick, 0.32 * thick, { along: 0.4 }],
    [bones[1]!, 0.205, 0.225],
    [bones[1]!, 0.175, 0.185, { along: 0.55 }],
    [bones[2]!, 0.19, 0.19],
    [bones[3]!, 0.235, 0.15, { up: -0.01 }],
  ],
  end: [0.21, 0.09],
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
      ["Tail1", [0, 2.3, -1.45]],
      ["Tail2", [0, 1.85, -1.66]],
      ["Tail3", [0, 1.4, -1.72]],
      [null, [0, 1.0, -1.74]],
    ],
    extra: [
      ...trunk,
      { name: "Jaw", parent: "Head", from: [0, 2.02, 1.4], to: [0, 1.8, 1.72] },
      ...mirrored("Ear", "Head", [0.38, 2.5, 1.2], [0.68, 2.46, 0.95]),
      ...mirrored("EarTip", "Ear", [0.68, 2.46, 0.95], [0.9, 2.36, 0.55]),
      ...mirrored("Tusk", "Head", [0.22, 2.04, 1.55], [0.3, 1.56, 2.16]),
      ...mirrored("Eye", "Head", [0.37, 2.42, 1.48], [0.43, 2.42, 1.51]),
    ],
    limbs: [
      {
        bones: ["Thigh", "Shin", "Foot", "Toes"],
        joints: [
          [0.42, 1.94, -0.98],
          [0.45, 1.12, -0.87],
          [0.45, 0.37, -1.0],
          [0.45, 0.14, -0.92],
          [0.45, 0.1, -0.72],
        ],
        parent: "Hips",
        steps: true,
      },
      {
        bones: ["Arm", "Fore", "Hand", "Fingers"],
        joints: [
          [0.45, 1.94, 0.6],
          [0.47, 1.12, 0.49],
          [0.47, 0.37, 0.61],
          [0.47, 0.14, 0.68],
          [0.47, 0.1, 0.88],
        ],
        parent: "Chest",
        steps: true,
      },
    ],
  },
  skin: [
    { color: HIDE, across: ON_EDGE, rings: BODY.map(([bone, r, ahead, up]) => [bone, r, r, { ahead, up }]) },
    { color: BELLY, rings: BODY.map(([bone, r, ahead, up]) => [bone, UNDERSIDE.wide * r, UNDERSIDE.high * r, { ahead, up: up - UNDERSIDE.below * r }]) },
    {
      color: HIDE,
      rings: [
        ["Head", 0.34, 0.42, { along: -0.45, up: 0.02 }],
        ["Head", 0.46, 0.6, { along: -0.05, up: 0.08 }],
        ["Head", 0.42, 0.5, { along: 0.42, up: 0.09 }],
        ["Head", 0.25, 0.27, { along: 0.9, up: 0.03 }],
      ],
    },
    { color: LIMB, rings: [["Jaw", 0.17, 0.12, { along: -0.3 }], ["Jaw", 0.13, 0.08, { along: 0.4 }]], end: [0.06, 0.035] },
    { color: MOUTH, rings: [["Jaw", 0.12, 0.05, { up: 0.1 }], ["Jaw", 0.09, 0.04, { along: 0.5, up: 0.06 }]], end: [0.03, 0.02] },
    {
      color: HIDE,
      rings: [
        ["Trunk1", 0.25, 0.25, { along: -0.25 }],
        ["Trunk1", 0.215, 0.205, { along: 0.5 }],
        ["Trunk2", 0.175, 0.17],
        ["Trunk3", 0.14, 0.135],
        ["Trunk4", 0.112, 0.107],
        ["Trunk5", 0.09, 0.085],
        ["Trunk6", 0.075, 0.07],
      ],
      end: [0.075, 0.06],
    },
    {
      color: EAR,
      across: [0, 1, 0],
      rings: [
        ["Ear", 0.24, 0.05, { along: -0.1 }],
        ["Ear", 0.46, 0.045, { along: 0.5, up: -0.06 }],
        ["EarTip", 0.57, 0.035, { up: -0.15 }],
        ["EarTip", 0.48, 0.03, { along: 0.6, up: -0.14 }],
        ["EarTip", 0.28, 0.02, { along: 1, up: -0.08 }],
      ],
    },
    {
      color: INNER_EAR,
      across: [0, 1, 0],
      rings: [
        ["Ear", 0.18, 0.02, { along: 0.3, up: -0.04, out: 0.03, ahead: 0.035 }],
        ["EarTip", 0.47, 0.02, { up: -0.15, out: 0.022, ahead: 0.018 }],
        ["EarTip", 0.38, 0.015, { along: 0.6, up: -0.14, out: 0.022, ahead: 0.012 }],
      ],
    },
    {
      color: TUSK,
      rings: [["Tusk", 0.08, 0.08], ["Tusk", 0.066, 0.066, { along: 0.35, up: -0.07 }], ["Tusk", 0.045, 0.045, { along: 0.72, up: -0.07 }]],
      end: [0.012, 0.012],
    },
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
    { color: "#3f3934", rings: [["Tail3", 0.05, 0.05, { along: 0.65 }], ["Tail3", 0.08, 0.08, { along: 1 }]], end: [0.02, 0.02] },
    leg(["Thigh", "Shin", "Foot", "Toes"], 1.1),
    leg(["Arm", "Fore", "Hand", "Fingers"], 1),
    ...["Toes", "Fingers"].flatMap((bone) => [toenail(bone, -0.12), toenail(bone, 0.02), toenail(bone, 0.15)]),
  ],
});
