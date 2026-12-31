import { defineCreature } from "../../lib/motion.ts";
import type { ExtraSpec, Point } from "../../lib/rig.ts";
import type { TubeSpec } from "../../lib/skin.ts";

const BLACK = "#1f2630";
const BACK = "#2c3643";
const WHITE = "#eef0ea";
const YELLOW = "#f0b63a";
const CREAM = "#f3dc9a";
const ORANGE = "#e27a2e";
const EYE_RING = "#dfe3e0";
const EYE = "#0d0d10";

const eye = (side: "L" | "R", sign: number): ExtraSpec => {
  const at = (x: number): Point => [x * sign, 0.777, 0.062];
  return { name: "Eye" + side, parent: "Head", from: at(0.05), to: at(0.0665) };
};

/** The yellow patch behind the cheek, running down to the chest. It lies 3 mm over the neck: a marking, not a strap. */
const cheek = (sign: 1 | -1): TubeSpec => ({
  color: YELLOW,
  rings: [
    ["Head", 0.004, 0.007, { out: 0.0643 * sign, up: 0.027, ahead: -0.004 }],
    ["Head", 0.008, 0.02, { out: 0.0684 * sign, up: 0.002, ahead: -0.006 }],
    ["Neck1", 0.008, 0.022, { out: 0.0665 * sign, along: 0.75 }],
    ["Neck1", 0.008, 0.02, { out: 0.064 * sign, along: 0.45, ahead: 0.008 }],
    ["Neck1", 0.008, 0.015, { out: 0.0678 * sign, along: 0.2, ahead: 0.02 }],
    ["Neck1", 0.004, 0.006, { out: 0.0733 * sign, ahead: 0.032 }],
  ],
});

export default defineCreature({
  name: { ja: "ペンギン", en: "Penguin" },
  rig: {
    spine: [
      ["Hips", [0, 0.2, -0.01]],
      ["Spine1", [0, 0.34, 0]],
      ["Chest", [0, 0.5, 0.005]],
      ["Neck1", [0, 0.655, 0.01]],
      ["Head", [0, 0.755, 0.018]],
      [null, [0, 0.765, 0.1]],
    ],
    tail: [
      ["Tail1", [0, 0.15, -0.1]],
      [null, [0, 0.05, -0.2]],
    ],
    extra: [
      { name: "Beak", parent: "Head", from: [0, 0.764, 0.085], to: [0, 0.75, 0.205] },
      { name: "BeakLow", parent: "Head", from: [0, 0.746, 0.085], to: [0, 0.742, 0.185] },
      eye("L", 1),
      eye("R", -1),
    ],
    limbs: [
      {
        bones: ["Thigh", "Shin", "Foot", "Toes"],
        joints: [
          [0.066, 0.195, -0.005],
          [0.078, 0.135, 0.06],
          [0.082, 0.052, 0],
          [0.088, 0.018, 0.042],
          [0.1, 0.012, 0.118],
        ],
        parent: "Hips",
        steps: true,
      },
      {
        bones: ["Arm", "Fore", "Hand"],
        joints: [
          [0.098, 0.575, 0],
          [0.166, 0.45, -0.02],
          [0.192, 0.33, -0.024],
          [0.2, 0.225, -0.03],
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
        ["Hips", 0.06, 0.055, { up: -0.115, ahead: -0.01 }],
        ["Hips", 0.125, 0.11, { up: -0.075 }],
        ["Hips", 0.162, 0.14],
        ["Spine1", 0.178, 0.152],
        ["Chest", 0.152, 0.128],
        ["Chest", 0.118, 0.105, { along: 0.55 }],
        ["Neck1", 0.082, 0.08],
        ["Neck1", 0.074, 0.074, { along: 0.45 }],
        ["Head", 0.079, 0.083],
        ["Head", 0.069, 0.071, { along: 0.55 }],
        ["Head", 0.026, 0.028, { along: 1 }],
      ],
    },
    {
      // A lighter sheen down the back, so that turns of the body show from behind.
      color: BACK,
      rings: [
        ["Hips", 0.05, 0.02, { up: -0.06, ahead: -0.1 }],
        ["Hips", 0.1, 0.03, { ahead: -0.118 }],
        ["Spine1", 0.112, 0.03, { ahead: -0.13 }],
        ["Chest", 0.09, 0.03, { ahead: -0.106 }],
        ["Neck1", 0.03, 0.02, { ahead: -0.064 }],
      ],
    },
    {
      color: WHITE,
      rings: [
        ["Hips", 0.05, 0.03, { ahead: 0.05, up: -0.112 }],
        ["Hips", 0.108, 0.05, { ahead: 0.078, up: -0.07 }],
        ["Hips", 0.138, 0.055, { ahead: 0.1 }],
        ["Spine1", 0.15, 0.058, { ahead: 0.112 }],
        ["Chest", 0.126, 0.05, { ahead: 0.094 }],
        ["Chest", 0.094, 0.04, { ahead: 0.08, along: 0.55 }],
      ],
      end: [0.05, 0.02],
    },
    {
      // Follows the shape of the chest and the neck, a little ahead of them.
      color: CREAM,
      rings: [
        ["Chest", 0.07, 0.034, { ahead: 0.084, along: 0.28 }],
        ["Chest", 0.082, 0.04, { ahead: 0.083, along: 0.55 }],
        ["Neck1", 0.074, 0.072, { ahead: 0.012 }],
        ["Neck1", 0.058, 0.066, { ahead: 0.011, along: 0.45 }],
      ],
    },
    cheek(1),
    cheek(-1),
    { color: BLACK, rings: [["Beak", 0.026, 0.019], ["Beak", 0.015, 0.013, { along: 0.55 }]], end: [0.004, 0.004] },
    { color: ORANGE, rings: [["BeakLow", 0.021, 0.01], ["BeakLow", 0.012, 0.007, { along: 0.55 }]], end: [0.003, 0.003] },
    { color: EYE_RING, rings: [["Eye", 0.0125, 0.0125]], end: [0.0105, 0.0105] },
    { color: EYE, rings: [["Eye", 0.0085, 0.0085, { along: 0.9 }], ["Eye", 0.007, 0.007, { along: 1.12 }]] },
    { color: BLACK, rings: [["Tail1", 0.065, 0.035], ["Tail1", 0.045, 0.016, { along: 0.5 }]], end: [0.018, 0.005] },
    {
      // Starts well inside the chest, so that no gap opens when the flipper lifts.
      color: BLACK,
      across: [0, 0, 1],
      rings: [
        ["Arm", 0.046, 0.034],
        ["Arm", 0.054, 0.026, { along: 0.45 }],
        ["Fore", 0.058, 0.017],
        ["Hand", 0.046, 0.011],
        ["Hand", 0.03, 0.008, { along: 0.6 }],
      ],
      end: [0.01, 0.004],
    },
    {
      // Feathers over the thigh and the shin: only the feet stick out.
      color: BLACK,
      rings: [
        ["Thigh", 0.058, 0.06],
        ["Shin", 0.05, 0.05, { ahead: -0.018, out: 0.004 }],
        ["Shin", 0.042, 0.042, { along: 0.55 }],
        ["Shin", 0.03, 0.03, { along: 0.85 }],
      ],
    },
    {
      color: ORANGE,
      rings: [
        ["Shin", 0.021, 0.021, { along: 0.7 }],
        ["Foot", 0.022, 0.021],
        ["Toes", 0.038, 0.014],
      ],
      end: [0.05, 0.007],
    },
    ...[-0.036, 0, 0.036].map((out): TubeSpec => ({
      color: ORANGE,
      rings: [["Toes", 0.012, 0.008, { along: 0.45, out: 0.5 * out }], ["Toes", 0.011, 0.008, { along: 1, out }], ["Toes", 0.003, 0.003, { along: 1.22, out: 1.15 * out }]],
    })),
  ],
});
