import { defineCreature } from "../../lib/motion.ts";
import type { TubeSpec } from "../../lib/skin.ts";

const BODY = "#b9a26c";
const LEG = "#9a8257";
const BEAK = "#6f6252";
const EYE = "#1d1712";

const eye = (out: number): TubeSpec => ({
  color: EYE,
  rings: [
    ["Head", 0.012, 0.014, { along: 0.2, out, up: 0.035 }],
    ["Head", 0.02, 0.028, { along: 0.29, out, up: 0.035 }],
    ["Head", 0.012, 0.014, { along: 0.38, out: out * 0.93, up: 0.03 }],
  ],
});

/** One of the three toes; `out` is how far its tip is spread, `along` how long it is. */
const toe = (out: number, along: number): TubeSpec => ({
  color: LEG,
  rings: [
    ["Toes", 0.036, 0.04, { out: out * 0.25 }],
    ["Toes", 0.032, 0.03, { along: along * 0.6, out: out * 0.75 }],
    ["Toes", 0.01, 0.01, { along, out, up: -0.02 }],
  ],
});

export default defineCreature({
  name: { ja: "ガリミムス", en: "Gallimimus" },
  rig: {
    spine: [
      ["Hips", [0, 1.62, -0.05]],
      ["Spine1", [0, 1.57, 0.425]],
      ["Chest", [0, 1.5, 0.85]],
      ["Neck1", [0, 1.57, 1.28]],
      ["Neck2", [0, 1.72, 1.51]],
      ["Neck3", [0, 1.91, 1.65]],
      ["Neck4", [0, 2.12, 1.72]],
      ["Neck5", [0, 2.34, 1.785]],
      ["Neck6", [0, 2.515, 1.87]],
      ["Head", [0, 2.64, 1.995]],
      [null, [0, 2.52, 2.445]],
    ],
    tail: [
      ["Tail1", [0, 1.625, -0.375]],
      ["Tail2", [0, 1.63, -0.725]],
      ["Tail3", [0, 1.62, -1.075]],
      ["Tail4", [0, 1.605, -1.425]],
      ["Tail5", [0, 1.595, -1.8]],
      ["Tail6", [0, 1.585, -2.2]],
      ["Tail7", [0, 1.575, -2.6]],
      ["Tail8", [0, 1.57, -3.0]],
      [null, [0, 1.568, -3.45]],
    ],
    extra: [{ name: "Jaw", parent: "Head", from: [0, 2.565, 2.01], to: [0, 2.47, 2.41] }],
    limbs: [
      {
        bones: ["Thigh", "Shin", "Foot", "Toes"],
        joints: [
          [0.16, 1.68, 0],
          [0.24, 1.23, 0.43],
          [0.2, 0.62, -0.05],
          [0.19, 0.08, 0.12],
          [0.2, 0.04, 0.46],
        ],
        parent: "Hips",
        steps: true,
      },
      {
        bones: ["Arm", "Fore", "Hand"],
        joints: [
          [0.23, 1.41, 1.16],
          [0.31, 1.06, 0.86],
          [0.28, 0.9, 1.18],
          [0.26, 0.76, 1.36],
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
        ["Tail8", 0.012, 0.012, { along: 1 }],
        ["Tail8", 0.033, 0.035],
        ["Tail7", 0.048, 0.055],
        ["Tail6", 0.066, 0.08],
        ["Tail5", 0.09, 0.11],
        ["Tail4", 0.115, 0.15],
        ["Tail3", 0.145, 0.195],
        ["Tail2", 0.175, 0.25],
        ["Tail1", 0.2, 0.31],
        ["Hips", 0.22, 0.36],
        ["Spine1", 0.26, 0.4, { up: -0.02 }],
        ["Chest", 0.26, 0.38],
        ["Neck1", 0.17, 0.23],
        ["Neck2", 0.12, 0.155],
        ["Neck3", 0.095, 0.12],
        ["Neck4", 0.083, 0.1],
        ["Neck5", 0.076, 0.09],
        ["Neck6", 0.072, 0.084],
        ["Head", 0.074, 0.084],
      ],
    },
    {
      color: BODY,
      rings: [
        ["Head", 0.066, 0.076, { along: -0.18 }],
        ["Head", 0.076, 0.086, { along: 0.05 }],
        ["Head", 0.09, 0.098, { along: 0.25, up: 0.02 }],
        ["Head", 0.068, 0.075, { along: 0.5, up: 0.008 }],
      ],
    },
    {
      color: BEAK,
      rings: [
        ["Head", 0.066, 0.072, { along: 0.48, up: 0.008 }],
        ["Head", 0.047, 0.045, { along: 0.75 }],
      ],
      end: [0.02, 0.016],
    },
    eye(0.082),
    eye(-0.082),
    {
      color: BEAK,
      rings: [
        ["Jaw", 0.06, 0.036],
        ["Jaw", 0.048, 0.03, { along: 0.5 }],
      ],
      end: [0.018, 0.012],
    },
    {
      color: LEG,
      rings: [
        ["Thigh", 0.09, 0.17, { up: 0.08, out: -0.02 }],
        ["Thigh", 0.135, 0.24, { along: 0.35, ahead: -0.04 }],
        ["Thigh", 0.1, 0.16, { along: 0.8 }],
        ["Shin", 0.08, 0.11],
        ["Shin", 0.082, 0.12, { along: 0.22, ahead: -0.03 }],
        ["Shin", 0.05, 0.062, { along: 0.65 }],
        ["Foot", 0.045, 0.054],
        ["Foot", 0.037, 0.042, { along: 0.5 }],
        ["Toes", 0.055, 0.045],
      ],
      end: [0.025, 0.02],
    },
    toe(0.09, 0.8),
    toe(0, 1.05),
    toe(-0.09, 0.8),
    {
      color: LEG,
      rings: [
        ["Arm", 0.05, 0.065],
        ["Fore", 0.034, 0.04],
        ["Hand", 0.026, 0.028],
      ],
      end: [0.01, 0.01],
    },
  ],
});
