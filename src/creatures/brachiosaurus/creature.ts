import { defineCreature } from "../../lib/motion.ts";
import type { ExtraSpec } from "../../lib/rig.ts";
import type { TubeSpec } from "../../lib/skin.ts";

const BODY = "#6f7f6a";
const LEG = "#5c6a58";
const CREST = "#a8774e";
const NAIL = "#cdbf9c";
const EYE = "#15120f";

const eye = (side: "L" | "R", sign: number): ExtraSpec => ({
  name: "Eye" + side,
  parent: "Head",
  from: [0.17 * sign, 8.55, 3.85],
  to: [0.23 * sign, 8.54, 3.88],
});

/** A thick straight column standing on a broad round pad with three nails. */
const leg = (upper: string, lower: string, ankle: string, toes: string, top: number): TubeSpec[] => [
  {
    color: LEG,
    rings: [
      [upper, top * 0.75, top * 1.15, { along: -0.12 }],
      [upper, top, top * 1.3, { along: 0.25 }],
      [upper, top * 0.88, top * 1.0, { along: 0.7 }],
      [lower, 0.46, 0.5],
      [lower, 0.4, 0.43, { along: 0.55 }],
      [ankle, 0.41, 0.44],
      [toes, 0.42, 0.28],
    ],
  },
  {
    color: LEG,
    rings: [
      [toes, 0.42, 0.44, { along: 0.25, up: 0.2 }],
      [toes, 0.5, 0.52, { along: 0.25, up: -0.08 }],
      [toes, 0.52, 0.54, { along: 0.25, up: -0.21 }],
    ],
  },
  ...[-0.27, 0, 0.27].map(
    (out): TubeSpec => ({
      color: NAIL,
      rings: [
        [toes, 0.12, 0.11, { along: 0.25, out, up: -0.06, ahead: out ? 0.34 : 0.46 }],
        [toes, 0.09, 0.06, { along: 0.25, out, up: -0.15, ahead: out ? 0.52 : 0.64 }],
      ],
    }),
  ),
];

export default defineCreature({
  name: { ja: "ブラキオサウルス", en: "Brachiosaurus" },
  rig: {
    // The shoulders stand higher than the hips, and the neck goes on up from there.
    spine: [
      ["Hips", [0, 3.0, -1.5]],
      ["Spine1", [0, 3.18, -0.8]],
      ["Spine2", [0, 3.38, 0.0]],
      ["Chest", [0, 3.55, 0.8]],
      ["Neck1", [0, 3.95, 1.55]],
      ["Neck2", [0, 4.85, 2.15]],
      ["Neck3", [0, 5.8, 2.62]],
      ["Neck4", [0, 6.75, 3.0]],
      ["Neck5", [0, 7.65, 3.3]],
      ["Head", [0, 8.45, 3.55]],
      [null, [0, 8.2, 4.45]],
    ],
    tail: [
      ["Tail1", [0, 2.9, -2.2]],
      ["Tail2", [0, 2.62, -3.0]],
      ["Tail3", [0, 2.28, -3.8]],
      ["Tail4", [0, 1.92, -4.55]],
      ["Tail5", [0, 1.6, -5.3]],
      ["Tail6", [0, 1.35, -6.0]],
      [null, [0, 1.2, -6.8]],
    ],
    extra: [
      { name: "Jaw", parent: "Head", from: [0, 8.28, 3.7], to: [0, 8.06, 4.33] },
      { name: "Crest", parent: "Head", from: [0, 8.55, 3.85], to: [0, 8.92, 4.02] },
      eye("L", 1),
      eye("R", -1),
    ],
    limbs: [
      {
        bones: ["Thigh", "Shin", "Foot", "Toes"],
        joints: [
          [0.74, 2.95, -1.5],
          [0.86, 1.72, -1.28],
          [0.86, 0.55, -1.52],
          [0.86, 0.25, -1.4],
          [0.86, 0.13, -1.02],
        ],
        parent: "Hips",
        steps: true,
      },
      {
        bones: ["Arm", "Fore", "Hand", "Fingers"],
        joints: [
          [0.74, 3.25, 1.0],
          [0.9, 1.95, 0.76],
          [0.88, 0.6, 0.96],
          [0.88, 0.25, 1.04],
          [0.88, 0.13, 1.42],
        ],
        parent: "Chest",
        steps: true,
      },
    ],
  },
  skin: [
    {
      color: BODY,
      rings: [
        ["Tail6", 0.05, 0.06, { along: 1 }],
        ["Tail6", 0.12, 0.14],
        ["Tail5", 0.19, 0.22],
        ["Tail4", 0.28, 0.33],
        ["Tail3", 0.4, 0.47],
        ["Tail2", 0.56, 0.66],
        ["Tail1", 0.78, 0.88],
        ["Hips", 1.0, 1.0, { up: -0.05 }],
        ["Spine1", 1.2, 1.2, { up: -0.2 }],
        ["Spine2", 1.3, 1.34, { up: -0.28 }],
        ["Chest", 1.15, 1.25, { up: -0.18 }],
        ["Chest", 0.92, 1.02, { along: 0.6, up: -0.08 }],
        ["Neck1", 0.68, 0.78, { along: 0.1 }],
        ["Neck2", 0.48, 0.54],
        ["Neck3", 0.38, 0.42],
        ["Neck4", 0.31, 0.34],
        ["Neck5", 0.26, 0.28],
        ["Head", 0.2, 0.22],
      ],
    },
    {
      color: BODY,
      rings: [
        ["Head", 0.21, 0.24, { along: -0.12 }],
        ["Head", 0.25, 0.27, { along: 0.2 }],
        ["Head", 0.18, 0.18, { along: 0.6 }],
        ["Head", 0.19, 0.13, { along: 0.95 }],
      ],
      end: [0.09, 0.07],
    },
    {
      color: LEG,
      rings: [
        ["Jaw", 0.17, 0.09],
        ["Jaw", 0.15, 0.08, { along: 0.6 }],
      ],
      end: [0.09, 0.05],
    },
    { color: CREST, rings: [["Crest", 0.09, 0.22]], end: [0.04, 0.08] },
    { color: EYE, rings: [["Eye", 0.05, 0.06]], end: [0.03, 0.035] },
    ...leg("Thigh", "Shin", "Foot", "Toes", 0.62),
    ...leg("Arm", "Fore", "Hand", "Fingers", 0.56),
  ],
});
