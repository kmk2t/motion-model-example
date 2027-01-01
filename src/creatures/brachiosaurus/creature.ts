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

/** A column of a leg ending in a broad round foot. */
const leg = (upper: string, lower: string, ankle: string, toes: string, top: number): TubeSpec[] => [
  {
    color: LEG,
    rings: [
      [upper, top * 0.8, top * 1.2, { along: -0.1 }],
      [upper, top, top * 1.35, { along: 0.3 }],
      [lower, 0.33, 0.4],
      [lower, 0.27, 0.3, { along: 0.6 }],
      [ankle, 0.28, 0.3],
      [toes, 0.34, 0.26],
    ],
    end: [0.35, 0.11],
  },
  { color: NAIL, rings: [[toes, 0.16, 0.09, { along: 0.75, up: -0.02 }]], end: [0.09, 0.05] },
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
      // The bony arch over the nose.
      { name: "Crest", parent: "Head", from: [0, 8.55, 3.85], to: [0, 8.92, 4.02] },
      eye("L", 1),
      eye("R", -1),
    ],
    limbs: [
      {
        bones: ["Thigh", "Shin", "Foot", "Toes"],
        joints: [
          [0.65, 2.9, -1.5],
          [0.82, 1.75, -1.17],
          [0.82, 0.55, -1.58],
          [0.82, 0.25, -1.48],
          [0.82, 0.13, -1.12],
        ],
        parent: "Hips",
        steps: true,
      },
      {
        bones: ["Arm", "Fore", "Hand", "Fingers"],
        joints: [
          [0.68, 3.1, 1.05],
          [0.85, 1.9, 0.65],
          [0.82, 0.58, 1.02],
          [0.82, 0.25, 1.08],
          [0.82, 0.13, 1.42],
        ],
        parent: "Chest",
        steps: true,
      },
    ],
  },
  skin: [
    {
      // From the tip of the tail to the back of the head in one piece.
      color: BODY,
      rings: [
        ["Tail6", 0.04, 0.05, { along: 1 }],
        ["Tail6", 0.09, 0.11],
        ["Tail5", 0.15, 0.18],
        ["Tail4", 0.23, 0.28],
        ["Tail3", 0.34, 0.41],
        ["Tail2", 0.48, 0.58],
        ["Tail1", 0.68, 0.8],
        ["Hips", 0.9, 0.92],
        ["Spine1", 1.08, 1.05, { up: -0.1 }],
        ["Spine2", 1.18, 1.18, { up: -0.15 }],
        ["Chest", 1.0, 1.1, { up: -0.1 }],
        ["Neck1", 0.58, 0.68],
        ["Neck2", 0.4, 0.45],
        ["Neck3", 0.33, 0.36],
        ["Neck4", 0.28, 0.3],
        ["Neck5", 0.23, 0.25],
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
    ...leg("Thigh", "Shin", "Foot", "Toes", 0.5),
    ...leg("Arm", "Fore", "Hand", "Fingers", 0.42),
  ],
});
