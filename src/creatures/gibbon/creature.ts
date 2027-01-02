import { defineCreature } from "../../lib/motion.ts";
import type { ExtraSpec } from "../../lib/rig.ts";
import type { TubeSpec } from "../../lib/skin.ts";

const BODY = "#6e4a30";
const CHEST = "#a67a52";
const ARM = "#d9ad74";
const LEG = "#a8764a";
const CROWN = "#543825";
const PALE = "#f4ead6";
const FACE = "#54413a";
const MUZZLE = "#8f725e";
const IRIS = "#e2a04a";
const HAND = "#f0e2c8";
const EYE = "#0c0908";

const eye = (side: "L" | "R", sign: number): ExtraSpec => ({
  name: "Eye" + side,
  parent: "Head",
  from: [0.0195 * sign, 0.797, 0.095],
  to: [0.0205 * sign, 0.797, 0.108],
});

const thumb = (side: "L" | "R", sign: number): ExtraSpec => ({
  name: "Thumb" + side,
  parent: "Hand" + side,
  from: [0.185 * sign, 0.115, 0.04],
  to: [0.165 * sign, 0.08, 0.07],
});

const finger = (ahead: number): TubeSpec => ({
  color: HAND,
  rings: [
    ["Hand", 0.011, 0.013, { along: 0.3, ahead }],
    ["Hand", 0.008, 0.009, { along: 1.15, ahead: 1.3 * ahead }],
  ],
});

/**
 * A ring `back` of the upper arm behind a quarter of it. From there on a ring
 * moves with the arm alone; shared with the chest it would collapse in a raised arm.
 */
const shoulder = (halfWidth: number, halfHeight: number, back: number): TubeSpec["rings"][number] =>
  ["Arm", halfWidth, halfHeight, { along: 0.25, out: -0.05 * back, up: 0.265 * back }];

export default defineCreature({
  name: { ja: "テナガザル", en: "Gibbon" },
  rig: {
    spine: [
      ["Hips", [0, 0.4, -0.01]],
      ["Spine1", [0, 0.49, 0]],
      ["Chest", [0, 0.59, 0.005]],
      ["Neck1", [0, 0.69, 0.01]],
      ["Head", [0, 0.755, 0.02]],
      [null, [0, 0.855, 0.02]],
    ],
    extra: [
      { name: "Muzzle", parent: "Head", from: [0, 0.768, 0.075], to: [0, 0.763, 0.124] },
      eye("L", 1),
      eye("R", -1),
      thumb("L", 1),
      thumb("R", -1),
    ],
    limbs: [
      {
        bones: ["Thigh", "Shin", "Foot", "Toes"],
        joints: [
          [0.055, 0.38, -0.01],
          [0.08, 0.22, 0.045],
          [0.068, 0.058, -0.02],
          [0.07, 0.016, 0.028],
          [0.072, 0.012, 0.08],
        ],
        parent: "Hips",
        steps: true,
      },
      {
        bones: ["Arm", "Fore", "Hand"],
        joints: [
          [0.11, 0.655, 0],
          [0.16, 0.39, -0.012],
          [0.185, 0.14, 0.022],
          [0.19, 0.045, 0.042],
        ],
        parent: "Chest",
        steps: false,
      },
    ],
  },
  skin: [
    {
      color: BODY,
      rings: [
        ["Hips", 0.045, 0.045, { up: -0.05 }],
        ["Hips", 0.076, 0.068, { up: -0.01 }],
        ["Spine1", 0.074, 0.064],
        ["Chest", 0.104, 0.08],
        ["Chest", 0.112, 0.078, { along: 0.55 }],
        ["Neck1", 0.07, 0.056],
        ["Head", 0.05, 0.05],
      ],
    },
    {
      color: CHEST,
      rings: [
        ["Hips", 0.03, 0.012, { up: -0.02, ahead: 0.058 }],
        ["Spine1", 0.05, 0.016, { ahead: 0.054 }],
        ["Chest", 0.074, 0.02, { ahead: 0.066 }],
        ["Chest", 0.07, 0.02, { along: 0.6, ahead: 0.062 }],
        ["Neck1", 0.03, 0.012, { ahead: 0.045 }],
      ],
    },
    {
      color: CROWN,
      rings: [
        ["Head", 0.05, 0.052, { along: -0.2 }],
        ["Head", 0.078, 0.078, { along: 0.2, ahead: -0.004 }],
        ["Head", 0.078, 0.08, { along: 0.55, ahead: -0.004 }],
        ["Head", 0.054, 0.058, { along: 0.88, ahead: -0.004 }],
      ],
      end: [0.024, 0.026],
    },
    { color: PALE, rings: [["Head", 0.068, 0.068, { along: 0.34, ahead: 0.03 }], ["Head", 0.062, 0.062, { along: 0.34, ahead: 0.066 }]] },
    { color: FACE, rings: [["Head", 0.046, 0.046, { along: 0.34, ahead: 0.06 }], ["Head", 0.04, 0.04, { along: 0.34, ahead: 0.08 }]] },
    { color: MUZZLE, rings: [["Muzzle", 0.029, 0.022], ["Muzzle", 0.022, 0.016, { along: 0.7 }]], end: [0.011, 0.008] },
    { color: IRIS, rings: [["Eye", 0.0135, 0.0135], ["Eye", 0.011, 0.011, { along: 0.6 }]] },
    { color: EYE, rings: [["Eye", 0.0075, 0.0075, { along: 0.5 }]], end: [0.005, 0.005] },
    {
      color: ARM,
      rings: [
        shoulder(0.027, 0.029, 0.32),
        shoulder(0.041, 0.043, 0.2),
        ["Arm", 0.036, 0.038, { along: 0.3 }],
        ["Arm", 0.027, 0.028, { along: 0.65 }],
        ["Fore", 0.023, 0.024],
        ["Fore", 0.028, 0.029, { along: 0.3 }],
        ["Hand", 0.016, 0.018],
      ],
    },
    { color: HAND, rings: [["Hand", 0.015, 0.023], ["Hand", 0.013, 0.021, { along: 0.45 }]] },
    finger(0.012),
    finger(-0.012),
    { color: HAND, rings: [["Thumb", 0.009, 0.009]], end: [0.006, 0.006] },
    {
      color: LEG,
      rings: [
        ["Thigh", 0.042, 0.05],
        ["Thigh", 0.036, 0.04, { along: 0.55 }],
        ["Shin", 0.028, 0.029],
        ["Shin", 0.026, 0.028, { along: 0.35 }],
        ["Foot", 0.019, 0.02],
        ["Foot", 0.018, 0.018, { along: 0.2 }],
      ],
    },
    {
      color: HAND,
      rings: [
        ["Foot", 0.0195, 0.0195, { along: 0.05 }],
        ["Foot", 0.02, 0.0175, { along: 0.35 }],
        ["Toes", 0.028, 0.013],
      ],
      end: [0.019, 0.009],
    },
  ],
});
