import { defineCreature } from "../../lib/motion.ts";
import type { ExtraSpec } from "../../lib/rig.ts";
import type { TubeSpec } from "../../lib/skin.ts";

const FUR = "#3a322d";
const CHEST = "#574a40";
const PALE = "#e6d9c2";
const FACE = "#241c19";
const HAND = "#c7b59a";
const EYE = "#0c0908";

const eye = (side: "L" | "R", sign: number): ExtraSpec => ({
  name: "Eye" + side,
  parent: "Head",
  from: [0.028 * sign, 0.79, 0.072],
  to: [0.03 * sign, 0.791, 0.085],
});

/** A thumb stands off each hand, so that the hook of the fingers reads. */
const thumb = (side: "L" | "R", sign: number): ExtraSpec => ({
  name: "Thumb" + side,
  parent: "Hand" + side,
  from: [0.185 * sign, 0.115, 0.04],
  to: [0.165 * sign, 0.08, 0.07],
});

const finger = (ahead: number): TubeSpec => ({
  color: HAND,
  rings: [
    ["Hand", 0.01, 0.012, { along: 0.3, ahead }],
    ["Hand", 0.007, 0.008, { along: 1.15, ahead: 1.3 * ahead }],
  ],
});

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
      { name: "Muzzle", parent: "Head", from: [0, 0.762, 0.055], to: [0, 0.757, 0.1] },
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
        // Longer than the whole body: the hands reach the ground.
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
      color: FUR,
      rings: [
        ["Hips", 0.045, 0.042, { up: -0.045 }],
        ["Hips", 0.072, 0.062],
        ["Spine1", 0.068, 0.058],
        ["Chest", 0.105, 0.075],
        ["Neck1", 0.075, 0.05, { up: -0.015 }],
        ["Head", 0.04, 0.042],
      ],
    },
    { color: CHEST, rings: [["Spine1", 0.044, 0.014, { ahead: 0.05 }], ["Chest", 0.07, 0.018, { ahead: 0.063 }], ["Neck1", 0.03, 0.01, { ahead: 0.036 }]] },
    {
      color: FUR,
      rings: [
        ["Head", 0.04, 0.042, { along: -0.15 }],
        ["Head", 0.072, 0.075, { along: 0.35 }],
        ["Head", 0.062, 0.065, { along: 0.72 }],
      ],
      end: [0.028, 0.03],
    },
    // The pale ring of fur around a dark face.
    { color: PALE, rings: [["Head", 0.062, 0.062, { along: 0.33, ahead: 0.028 }], ["Head", 0.06, 0.06, { along: 0.33, ahead: 0.052 }]] },
    { color: FACE, rings: [["Head", 0.044, 0.044, { along: 0.33, ahead: 0.05 }], ["Head", 0.04, 0.04, { along: 0.33, ahead: 0.068 }]] },
    { color: FACE, rings: [["Muzzle", 0.026, 0.022], ["Muzzle", 0.019, 0.015, { along: 0.65 }]], end: [0.009, 0.006] },
    { color: EYE, rings: [["Eye", 0.0085, 0.0085]], end: [0.005, 0.005] },
    {
      color: FUR,
      rings: [
        ["Arm", 0.036, 0.038],
        ["Arm", 0.027, 0.028, { along: 0.6 }],
        ["Fore", 0.021, 0.022],
        ["Fore", 0.025, 0.026, { along: 0.35 }],
        ["Hand", 0.015, 0.017],
      ],
    },
    { color: HAND, rings: [["Hand", 0.014, 0.022], ["Hand", 0.012, 0.02, { along: 0.45 }]] },
    finger(0.012),
    finger(-0.012),
    { color: HAND, rings: [["Thumb", 0.009, 0.009]], end: [0.006, 0.006] },
    {
      color: FUR,
      rings: [
        ["Thigh", 0.037, 0.042],
        ["Shin", 0.025, 0.027],
        ["Foot", 0.017, 0.018],
      ],
    },
    {
      color: HAND,
      rings: [
        ["Foot", 0.018, 0.016, { along: 0.35 }],
        ["Toes", 0.026, 0.012],
      ],
      end: [0.018, 0.008],
    },
  ],
});
