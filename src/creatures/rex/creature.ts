import { defineCreature } from "../../lib/motion.ts";
import type { TubeSpec } from "../../lib/skin.ts";

const BODY = "#9c805c";
const LEG = "#8a7050";
const JAW = "#7d5f4a";
const CLAW = "#4a4038";
const EYE = "#1d1712";

const eye = (out: number): TubeSpec => ({
  color: EYE,
  rings: [
    ["Head", 0.05, 0.05, { along: 0.2, out, up: 0.2 }],
    ["Head", 0.08, 0.08, { along: 0.24, out, up: 0.2 }],
    ["Head", 0.04, 0.05, { along: 0.29, out: out * 0.95, up: 0.19 }],
  ],
});

/** One of the three toes; `out` is how far its tip is spread, `along` how long it is. */
const toe = (out: number, along: number): TubeSpec => ({
  color: LEG,
  rings: [
    ["Toes", 0.13, 0.13, { out: out * 0.25 }],
    ["Toes", 0.12, 0.1, { along: along * 0.6, out: out * 0.75, up: -0.01 }],
    ["Toes", 0.03, 0.03, { along, out, up: -0.05 }],
  ],
});

export default defineCreature({
  name: { ja: "ティラノサウルス", en: "Tyrannosaurus" },
  rig: {
    spine: [
      ["Hips", [0, 3.68, -0.1]],
      ["Spine1", [0, 3.55, 0.75]],
      ["Chest", [0, 3.3, 1.55]],
      ["Neck1", [0, 3.34, 2.3]],
      ["Neck2", [0, 3.58, 2.75]],
      ["Neck3", [0, 3.85, 3.15]],
      ["Neck4", [0, 4.08, 3.5]],
      ["Neck5", [0, 4.26, 3.8]],
      ["Head", [0, 4.52, 4.04]],
      [null, [0, 4.33, 5.8]],
    ],
    tail: [
      ["Tail1", [0, 3.59, -0.75]],
      ["Tail2", [0, 3.49, -1.4]],
      ["Tail3", [0, 3.41, -2.05]],
      ["Tail4", [0, 3.37, -2.7]],
      ["Tail5", [0, 3.34, -3.35]],
      ["Tail6", [0, 3.31, -4.0]],
      ["Tail7", [0, 3.3, -4.6]],
      ["Tail8", [0, 3.29, -5.2]],
      ["Tail9", [0, 3.29, -5.8]],
      [null, [0, 3.32, -6.45]],
    ],
    extra: [{ name: "Jaw", parent: "Head", from: [0, 4.16, 4.2], to: [0, 3.99, 5.66] }],
    limbs: [
      {
        bones: ["Thigh", "Shin", "Foot", "Toes"],
        joints: [
          [0.61, 3.64, 0],
          [0.83, 2.244, 0.86],
          [0.7, 1.103, -0.08],
          [0.67, 0.17, 0.36],
          [0.69, 0.1, 1.16],
        ],
        parent: "Hips",
        steps: true,
      },
      {
        bones: ["Arm", "Fore", "Hand"],
        joints: [
          [0.72, 3.06, 2.5],
          [0.86, 2.556, 2.2],
          [0.82, 2.292, 2.52],
          [0.78, 2.163, 2.7],
        ],
        parent: "Chest",
        steps: false,
      },
    ],
  },
  skin: [
    {
      // From the tip of the tail to the back of the head in one piece.
      color: BODY,
      rings: [
        ["Tail9", 0.05, 0.05, { along: 1 }],
        ["Tail9", 0.13, 0.12],
        ["Tail8", 0.2, 0.19],
        ["Tail7", 0.27, 0.27],
        ["Tail6", 0.34, 0.36],
        ["Tail5", 0.41, 0.45],
        ["Tail4", 0.48, 0.55],
        ["Tail3", 0.54, 0.66],
        ["Tail2", 0.59, 0.77],
        ["Tail1", 0.63, 0.86],
        ["Hips", 0.66, 0.92],
        ["Spine1", 0.8, 0.98, { up: -0.04 }],
        ["Chest", 0.9, 1.02],
        ["Neck1", 0.72, 0.88],
        ["Neck2", 0.55, 0.74],
        ["Neck3", 0.48, 0.64],
        ["Neck4", 0.44, 0.57],
        ["Neck5", 0.43, 0.53],
        ["Head", 0.4, 0.42],
      ],
    },
    {
      color: BODY,
      rings: [
        ["Head", 0.36, 0.36, { along: -0.12, up: -0.12 }],
        ["Head", 0.45, 0.43, { along: 0.12, up: 0.03 }],
        ["Head", 0.46, 0.45, { along: 0.25, up: 0.06 }],
        ["Head", 0.36, 0.4, { along: 0.45, up: 0.03 }],
        ["Head", 0.29, 0.34, { along: 0.75 }],
        ["Head", 0.23, 0.27, { along: 0.94 }],
      ],
      end: [0.13, 0.15],
    },
    eye(0.375),
    eye(-0.375),
    {
      color: JAW,
      rings: [
        ["Jaw", 0.36, 0.25],
        ["Jaw", 0.31, 0.23, { along: 0.35, up: -0.03 }],
        ["Jaw", 0.23, 0.14, { along: 0.8 }],
      ],
      end: [0.13, 0.07],
    },
    {
      color: LEG,
      rings: [
        ["Thigh", 0.3, 0.5, { up: 0.2, out: -0.08 }],
        ["Thigh", 0.42, 0.72, { along: 0.3, ahead: -0.1 }],
        ["Thigh", 0.34, 0.5, { along: 0.75 }],
        ["Shin", 0.27, 0.34],
        ["Shin", 0.28, 0.38, { along: 0.25, ahead: -0.08 }],
        ["Shin", 0.19, 0.23, { along: 0.7 }],
        ["Foot", 0.17, 0.2],
        ["Foot", 0.15, 0.16, { along: 0.5 }],
        ["Toes", 0.22, 0.16],
      ],
      end: [0.1, 0.07],
    },
    toe(0.34, 0.9),
    toe(0, 1.1),
    toe(-0.32, 0.9),
    {
      color: LEG,
      rings: [
        ["Arm", 0.16, 0.2],
        ["Fore", 0.11, 0.12],
        ["Hand", 0.08, 0.09],
      ],
      end: [0.03, 0.03],
    },
    { color: CLAW, rings: [["Hand", 0.03, 0.04, { along: 0.9 }], ["Hand", 0.008, 0.01, { along: 1.7, ahead: -0.03 }]] },
  ],
});
