import { defineCreature } from "../../lib/motion.ts";
import type { TubeSpec } from "../../lib/skin.ts";

const BODY = "#8c6f4e";
const LEG = "#7a6249";
const FRILL = "#a0623c";
const BEAK = "#5d5145";
const HORN = "#cbb990";
const EYE = "#1d1712";

const eye = (out: number): TubeSpec => ({
  color: EYE,
  rings: [
    ["Head", 0.04, 0.04, { along: 0.36, out, up: 0.3 }],
    ["Head", 0.06, 0.07, { along: 0.39, out, up: 0.3 }],
    ["Head", 0.04, 0.04, { along: 0.42, out, up: 0.3 }],
  ],
});

/** Starts a little below its bone, inside the head. */
const horn = (bone: string, radius: number): TubeSpec => ({
  color: HORN,
  rings: [
    [bone, radius * 1.1, radius * 1.1, { along: -0.2 }],
    [bone, radius * 0.7, radius * 0.7, { along: 0.45 }],
  ],
  end: [0.012, 0.012],
});

export default defineCreature({
  name: { ja: "トリケラトプス", en: "Triceratops" },
  rig: {
    spine: [
      ["Hips", [0, 2.32, -1.3]],
      ["Spine1", [0, 2.32, -0.7]],
      ["Spine2", [0, 2.25, 0]],
      ["Chest", [0, 2.16, 0.7]],
      ["Neck1", [0, 2.02, 1.35]],
      ["Neck2", [0, 2.06, 1.72]],
      ["Head", [0, 2.08, 2.08]],
      [null, [0, 1.79, 3.73]],
    ],
    tail: [
      ["Tail1", [0, 2.0, -1.95]],
      ["Tail2", [0, 1.85, -2.35]],
      ["Tail3", [0, 1.69, -2.75]],
      ["Tail4", [0, 1.52, -3.15]],
      ["Tail5", [0, 1.36, -3.55]],
      [null, [0, 1.13, -4.1]],
    ],
    extra: [
      // The rest pose has the mouth closed: positive pitch opens it.
      { name: "Jaw", parent: "Head", from: [0, 2.0, 2.34], to: [0, 1.44, 3.59] },
      { name: "Frill", parent: "Head", from: [0, 2.45, 2.35], to: [0, 3.5, 1.72] },
      { name: "NoseHorn", parent: "Head", from: [0, 2.26, 3.42], to: [0, 2.62, 3.8] },
    ],
    limbs: [
      {
        bones: ["Thigh", "Shin", "Foot", "Toes"],
        joints: [
          [0.46, 2.2, -1.32],
          [0.66, 1.45, -0.92],
          [0.62, 0.55, -1.36],
          [0.62, 0.163, -1.14],
          [0.62, 0.1, -0.88],
        ],
        parent: "Hips",
        steps: true,
      },
      {
        bones: ["Arm", "Fore", "Hand", "Fingers"],
        joints: [
          [0.56, 1.67, 1.24],
          [0.8, 1.225, 0.8],
          [0.7, 0.413, 1.1],
          [0.7, 0.15, 1.18],
          [0.7, 0.1, 1.4],
        ],
        parent: "Chest",
        steps: true,
      },
      {
        bones: ["Horn"],
        joints: [
          [0.23, 2.55, 2.81],
          [0.4, 3.14, 3.66],
        ],
        parent: "Head",
        steps: false,
      },
    ],
  },
  skin: [
    {
      // From the tip of the tail to the back of the head in one piece.
      color: BODY,
      rings: [
        ["Tail5", 0.03, 0.04, { along: 1 }],
        ["Tail5", 0.13, 0.16],
        ["Tail4", 0.21, 0.25],
        ["Tail3", 0.31, 0.36],
        ["Tail2", 0.45, 0.51, { up: 0.05 }],
        ["Tail1", 0.6, 0.68, { up: 0.1 }],
        ["Hips", 0.84, 0.86],
        ["Spine1", 1.02, 0.96],
        ["Spine2", 1.13, 1.01, { up: -0.03 }],
        ["Chest", 1.0, 0.94],
        ["Neck1", 0.74, 0.75],
        ["Neck2", 0.58, 0.62],
        ["Head", 0.5, 0.54],
      ],
    },
    {
      color: BODY,
      rings: [
        ["Head", 0.51, 0.54, { along: -0.12 }],
        ["Head", 0.51, 0.54, { along: 0.04 }],
        ["Head", 0.48, 0.52, { along: 0.2, up: 0.1 }],
        ["Head", 0.43, 0.49, { along: 0.4, up: 0.17 }],
        ["Head", 0.32, 0.42, { along: 0.6, up: 0.11 }],
        ["Head", 0.21, 0.35, { along: 0.8 }],
      ],
    },
    {
      color: BEAK,
      rings: [
        ["Head", 0.2, 0.33, { along: 0.79 }],
        ["Head", 0.13, 0.27, { along: 0.92, up: -0.06 }],
        ["Head", 0.03, 0.1, { along: 1.02, up: -0.17 }],
      ],
    },
    eye(0.42),
    eye(-0.42),
    {
      color: LEG,
      rings: [
        ["Jaw", 0.34, 0.2],
        ["Jaw", 0.26, 0.19, { along: 0.5 }],
        ["Jaw", 0.13, 0.12, { along: 0.85 }],
      ],
      end: [0.05, 0.05],
    },
    {
      // A rounded shield that leans back over the neck.
      color: FRILL,
      rings: [
        ["Frill", 0.5, 0.2, { along: -0.2 }],
        ["Frill", 0.76, 0.15, { along: 0.15 }],
        ["Frill", 0.95, 0.1, { along: 0.45 }],
        ["Frill", 0.93, 0.08, { along: 0.75 }],
        ["Frill", 0.7, 0.06, { along: 0.95 }],
      ],
      end: [0.36, 0.04],
    },
    horn("NoseHorn", 0.12),
    horn("Horn", 0.14),
    {
      color: LEG,
      rings: [
        ["Thigh", 0.34, 0.5, { up: 0.2, out: 0.02 }],
        ["Thigh", 0.42, 0.62, { along: 0.35, out: 0.06 }],
        ["Thigh", 0.33, 0.44, { along: 0.8 }],
        ["Shin", 0.28, 0.34],
        ["Shin", 0.22, 0.25, { along: 0.6 }],
        ["Foot", 0.22, 0.23],
        ["Toes", 0.27, 0.19, { up: -0.01 }],
      ],
      end: [0.22, 0.09],
    },
    {
      color: LEG,
      rings: [
        ["Arm", 0.32, 0.36, { up: 0.12 }],
        ["Arm", 0.31, 0.38, { along: 0.5 }],
        ["Fore", 0.25, 0.29],
        ["Fore", 0.18, 0.2, { along: 0.65 }],
        ["Hand", 0.18, 0.19],
        ["Fingers", 0.23, 0.17, { up: -0.01 }],
      ],
      end: [0.19, 0.08],
    },
  ],
});
