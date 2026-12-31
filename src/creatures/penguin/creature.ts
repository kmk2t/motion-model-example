import { defineCreature } from "../../lib/motion.ts";
import type { ExtraSpec, Point } from "../../lib/rig.ts";

const BLACK = "#1f2630";
const WHITE = "#eef0ea";
const YELLOW = "#f0b63a";
const ORANGE = "#e27a2e";
const EYE = "#0d0d10";

const eye = (side: "L" | "R", sign: number): ExtraSpec => {
  const at = (x: number): Point => [x * sign, 0.775, 0.075];
  return { name: "Eye" + side, parent: "Head", from: at(0.055), to: at(0.08) };
};

export default defineCreature({
  name: { ja: "ペンギン", en: "Penguin" },
  rig: {
    spine: [
      ["Hips", [0, 0.23, -0.01]],
      ["Spine1", [0, 0.36, 0]],
      ["Chest", [0, 0.52, 0.005]],
      ["Neck1", [0, 0.66, 0.01]],
      ["Head", [0, 0.755, 0.02]],
      [null, [0, 0.765, 0.11]],
    ],
    tail: [
      ["Tail1", [0, 0.19, -0.11]],
      [null, [0, 0.1, -0.22]],
    ],
    extra: [
      { name: "Beak", parent: "Head", from: [0, 0.762, 0.095], to: [0, 0.75, 0.22] },
      { name: "BeakLow", parent: "Head", from: [0, 0.74, 0.095], to: [0, 0.74, 0.195] },
      eye("L", 1),
      eye("R", -1),
    ],
    limbs: [
      {
        bones: ["Thigh", "Shin", "Foot", "Toes"],
        joints: [
          [0.07, 0.21, -0.01],
          [0.08, 0.145, 0.065],
          [0.085, 0.055, -0.012],
          [0.09, 0.016, 0.035],
          [0.105, 0.012, 0.14],
        ],
        parent: "Hips",
        steps: true,
      },
      {
        bones: ["Arm", "Fore", "Hand"],
        joints: [
          [0.14, 0.56, 0],
          [0.185, 0.43, -0.035],
          [0.205, 0.32, -0.02],
          [0.21, 0.23, -0.02],
        ],
        parent: "Chest",
        steps: false,
      },
    ],
  },
  skin: [
    {
      color: BLACK,
      rings: [
        ["Hips", 0.07, 0.07, { up: -0.09 }],
        ["Hips", 0.15, 0.13],
        ["Spine1", 0.175, 0.15],
        ["Chest", 0.14, 0.12],
        ["Neck1", 0.085, 0.08],
        ["Head", 0.08, 0.082],
        ["Head", 0.066, 0.068, { along: 0.6 }],
        ["Head", 0.022, 0.024, { along: 1 }],
      ],
    },
    {
      color: WHITE,
      rings: [
        ["Hips", 0.06, 0.03, { ahead: 0.07, up: -0.07 }],
        ["Hips", 0.12, 0.05, { ahead: 0.095 }],
        ["Spine1", 0.14, 0.055, { ahead: 0.11 }],
        ["Chest", 0.11, 0.045, { ahead: 0.09 }],
        ["Neck1", 0.055, 0.025, { ahead: 0.068 }],
      ],
    },
    { color: YELLOW, rings: [["Neck1", 0.092, 0.03, { up: 0.015 }], ["Neck1", 0.086, 0.04, { up: 0.055 }]] },
    { color: BLACK, rings: [["Beak", 0.028, 0.02]], end: [0.005, 0.004] },
    { color: ORANGE, rings: [["BeakLow", 0.022, 0.009]], end: [0.004, 0.003] },
    { color: WHITE, rings: [["Eye", 0.014, 0.014]], end: [0.01, 0.01] },
    { color: EYE, rings: [["Eye", 0.007, 0.007, { along: 0.9 }]], end: [0.004, 0.004] },
    { color: BLACK, rings: [["Tail1", 0.07, 0.03]], end: [0.015, 0.006] },
    {
      color: BLACK,
      across: [0, 0, 1],
      rings: [
        ["Arm", 0.045, 0.022],
        ["Fore", 0.055, 0.016],
        ["Hand", 0.038, 0.01],
      ],
      end: [0.008, 0.004],
    },
    {
      color: ORANGE,
      rings: [
        ["Shin", 0.03, 0.03],
        ["Foot", 0.026, 0.022],
        ["Toes", 0.042, 0.014],
      ],
      end: [0.055, 0.008],
    },
  ],
});
