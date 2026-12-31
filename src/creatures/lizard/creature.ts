import { defineCreature } from "../../lib/motion.ts";
import type { ExtraSpec, Point } from "../../lib/rig.ts";

const BACK = "#8a9a45";
const DARK = "#5c6a30";
const BELLY = "#d8d29a";
const DEWLAP = "#e0642c";
const EYE = "#14130c";

const eye = (side: "L" | "R", sign: number): ExtraSpec => {
  const at = (x: number): Point => [x * sign, 0.076, 0.122];
  return { name: "Eye" + side, parent: "Head", from: at(0.018), to: at(0.026) };
};

export default defineCreature({
  name: { ja: "トカゲ", en: "Lizard" },
  rig: {
    spine: [
      ["Hips", [0, 0.05, -0.06]],
      ["Spine1", [0, 0.052, -0.022]],
      ["Chest", [0, 0.053, 0.025]],
      ["Neck1", [0, 0.058, 0.066]],
      ["Head", [0, 0.066, 0.095]],
      [null, [0, 0.06, 0.165]],
    ],
    tail: [
      ["Tail1", [0, 0.048, -0.092]],
      ["Tail2", [0, 0.04, -0.14]],
      ["Tail3", [0, 0.03, -0.19]],
      ["Tail4", [0, 0.021, -0.24]],
      ["Tail5", [0, 0.015, -0.288]],
      [null, [0, 0.012, -0.335]],
    ],
    extra: [
      { name: "Jaw", parent: "Head", from: [0, 0.056, 0.098], to: [0, 0.052, 0.158] },
      // Lies along the throat at rest; a negative pitch lets it down.
      { name: "Dewlap", parent: "Head", from: [0, 0.052, 0.098], to: [0, 0.046, 0.05] },
      eye("L", 1),
      eye("R", -1),
    ],
    limbs: [
      {
        bones: ["Thigh", "Shin", "Foot", "Toes"],
        joints: [
          [0.022, 0.048, -0.06],
          [0.078, 0.06, -0.032],
          [0.094, 0.016, -0.07],
          [0.11, 0.006, -0.052],
          [0.128, 0.004, -0.032],
        ],
        parent: "Hips",
        steps: true,
      },
      {
        bones: ["Arm", "Fore", "Hand"],
        joints: [
          [0.022, 0.048, 0.035],
          [0.074, 0.052, 0.01],
          [0.088, 0.014, 0.042],
          [0.1, 0.004, 0.074],
        ],
        parent: "Chest",
        steps: true,
      },
    ],
  },
  skin: [
    {
      color: BACK,
      rings: [
        ["Tail1", 0.022, 0.02],
        ["Hips", 0.029, 0.023],
        ["Spine1", 0.035, 0.026],
        ["Chest", 0.031, 0.025],
        ["Neck1", 0.021, 0.02],
        ["Head", 0.027, 0.02],
        ["Head", 0.024, 0.015, { along: 0.45 }],
        ["Head", 0.007, 0.005, { along: 1 }],
      ],
    },
    {
      color: BELLY,
      rings: [
        ["Hips", 0.018, 0.012, { up: -0.013 }],
        ["Spine1", 0.028, 0.015, { up: -0.014 }],
        ["Chest", 0.024, 0.014, { up: -0.013 }],
        ["Neck1", 0.013, 0.01, { up: -0.01 }],
      ],
    },
    {
      color: DARK,
      rings: [
        ["Tail1", 0.02, 0.018],
        ["Tail2", 0.015, 0.014],
        ["Tail3", 0.01, 0.01],
        ["Tail4", 0.007, 0.007],
        ["Tail5", 0.0045, 0.0045],
      ],
      end: [0.0015, 0.0015],
    },
    { color: BELLY, rings: [["Jaw", 0.018, 0.006], ["Jaw", 0.013, 0.005, { along: 0.6 }]], end: [0.004, 0.002] },
    { color: DEWLAP, rings: [["Dewlap", 0.002, 0.003], ["Dewlap", 0.003, 0.014, { along: 0.55 }]], end: [0.001, 0.002] },
    { color: EYE, rings: [["Eye", 0.007, 0.007]], end: [0.004, 0.004] },
    {
      color: DARK,
      rings: [
        ["Thigh", 0.012, 0.012],
        ["Shin", 0.008, 0.008],
        ["Foot", 0.0055, 0.0055],
        ["Toes", 0.008, 0.004],
      ],
      end: [0.008, 0.0015],
    },
    {
      color: DARK,
      rings: [
        ["Arm", 0.01, 0.01],
        ["Fore", 0.007, 0.007],
        ["Hand", 0.006, 0.004],
      ],
      end: [0.009, 0.0015],
    },
  ],
});
