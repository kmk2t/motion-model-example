import { defineCreature } from "../../lib/motion.ts";
import type { ExtraSpec } from "../../lib/rig.ts";
import type { TubeSpec } from "../../lib/skin.ts";

const COAT = "#b9a48c";
const BACK = "#8d7762";
const PALE = "#f4eee4";
const PINK = "#dd9d97";
const EYE = "#1a1210";

// A long upright ear in two joints, so the tip can flop.
const ear = (side: "L" | "R", sign: number): ExtraSpec[] => [
  { name: "Ear" + side, parent: "Head", from: [0.019 * sign, 0.258, 0.122], to: [0.032 * sign, 0.33, 0.1] },
  { name: "EarTip" + side, parent: "Ear" + side, from: [0.032 * sign, 0.33, 0.1], to: [0.04 * sign, 0.402, 0.084] },
];

const eye = (side: "L" | "R", sign: number): ExtraSpec => ({
  name: "Eye" + side,
  parent: "Head",
  from: [0.036 * sign, 0.236, 0.152],
  to: [0.046 * sign, 0.237, 0.156],
});

const paw = (bone: string, width: number): TubeSpec => ({ color: PALE, rings: [[bone, width, 0.012]], end: [width * 0.8, 0.008] });

export default defineCreature({
  name: { ja: "ウサギ", en: "Rabbit" },
  rig: {
    // A short round back that arches, and hind legs folded under it.
    spine: [
      ["Hips", [0, 0.165, -0.1]],
      ["Spine1", [0, 0.195, -0.052]],
      ["Spine2", [0, 0.192, 0.0]],
      ["Chest", [0, 0.165, 0.048]],
      ["Neck1", [0, 0.178, 0.084]],
      ["Neck2", [0, 0.2, 0.102]],
      ["Head", [0, 0.224, 0.117]],
      [null, [0, 0.2, 0.196]],
    ],
    tail: [
      ["Tail1", [0, 0.16, -0.15]],
      [null, [0, 0.205, -0.19]],
    ],
    extra: [
      { name: "Rump", parent: "Hips", from: [0, 0.15, -0.135], to: [0, 0.145, -0.15] },
      { name: "Nose", parent: "Head", from: [0, 0.211, 0.188], to: [0, 0.208, 0.202] },
      ...ear("L", 1),
      ...ear("R", -1),
      eye("L", 1),
      eye("R", -1),
    ],
    limbs: [
      {
        // The foot from the hock to the toes is long and lies along the ground.
        bones: ["Thigh", "Shin", "Foot", "Toes"],
        joints: [
          [0.045, 0.165, -0.095],
          [0.068, 0.11, 0.0],
          [0.062, 0.046, -0.11],
          [0.062, 0.018, 0.002],
          [0.062, 0.013, 0.042],
        ],
        parent: "Hips",
        steps: true,
      },
      {
        bones: ["Arm", "Fore", "Hand", "Fingers"],
        joints: [
          [0.03, 0.135, 0.075],
          [0.036, 0.08, 0.043],
          [0.036, 0.032, 0.085],
          [0.036, 0.012, 0.096],
          [0.036, 0.01, 0.12],
        ],
        parent: "Chest",
        steps: true,
      },
    ],
  },
  skin: [
    {
      color: COAT,
      rings: [
        ["Rump", 0.028, 0.03, { along: 1 }],
        ["Rump", 0.052, 0.054],
        ["Hips", 0.074, 0.078],
        ["Spine1", 0.077, 0.081, { up: -0.006 }],
        ["Spine2", 0.067, 0.075, { up: -0.01 }],
        ["Chest", 0.056, 0.063, { up: -0.008 }],
        ["Chest", 0.05, 0.058, { along: 0.6, up: -0.002 }],
        ["Neck1", 0.045, 0.05, { along: 0.3 }],
        ["Neck2", 0.038, 0.04],
        ["Head", 0.03, 0.03, { along: 0.05 }],
      ],
    },
    {
      color: COAT,
      rings: [
        ["Head", 0.03, 0.031, { along: -0.16 }],
        ["Head", 0.047, 0.045, { along: 0.12 }],
        ["Head", 0.045, 0.042, { along: 0.45 }],
        ["Head", 0.031, 0.031, { along: 0.78 }],
      ],
      end: [0.017, 0.018],
    },
    { color: PINK, rings: [["Nose", 0.01, 0.008]], end: [0.004, 0.004] },
    { color: EYE, rings: [["Eye", 0.009, 0.01]], end: [0.005, 0.006] },
    { color: BACK, rings: [["Ear", 0.014, 0.008], ["EarTip", 0.019, 0.007]], end: [0.007, 0.003] },
    { color: PINK, rings: [["Ear", 0.007, 0.004, { ahead: 0.007 }], ["EarTip", 0.01, 0.004, { ahead: 0.006 }]], end: [0.002, 0.002] },
    { color: PALE, rings: [["Tail1", 0.022, 0.022], ["Tail1", 0.031, 0.031, { along: 0.55 }]], end: [0.014, 0.014] },
    {
      color: COAT,
      rings: [
        // The narrow top lies inside the trunk, so that the haunch swells out of it.
        ["Thigh", 0.014, 0.03, { along: -0.35 }],
        ["Thigh", 0.027, 0.05, { along: 0.05 }],
        ["Thigh", 0.032, 0.056, { along: 0.45 }],
        ["Thigh", 0.027, 0.042, { along: 0.85 }],
        ["Shin", 0.021, 0.029, { along: 0.15 }],
        ["Shin", 0.015, 0.019, { along: 0.65 }],
        ["Foot", 0.015, 0.018],
        ["Toes", 0.019, 0.014],
      ],
    },
    paw("Toes", 0.019),
    {
      color: COAT,
      rings: [
        ["Arm", 0.012, 0.022, { along: -0.35 }],
        ["Arm", 0.019, 0.031, { along: 0.2 }],
        ["Fore", 0.016, 0.02],
        ["Hand", 0.013, 0.013],
        ["Fingers", 0.014, 0.011],
      ],
    },
    paw("Fingers", 0.014),
  ],
});
