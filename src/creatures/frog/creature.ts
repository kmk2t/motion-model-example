import { defineCreature } from "../../lib/motion.ts";
import type { ExtraSpec } from "../../lib/rig.ts";

const BACK = "#5c8f3a";
const DARK = "#3f6b2a";
const BELLY = "#d9d79a";
const EYE = "#e0b53c";
const PUPIL = "#14130c";

const sides = [["L", 1], ["R", -1]] as const;

export default defineCreature({
  name: { ja: "カエル", en: "Frog" },
  rig: {
    spine: [
      ["Hips", [0, 0.066, -0.07]],
      ["Spine1", [0, 0.084, -0.025]],
      ["Chest", [0, 0.1, 0.02]],
      ["Head", [0, 0.115, 0.06]],
      [null, [0, 0.11, 0.135]],
    ],
    extra: [
      { name: "Rump", parent: "Hips", from: [0, 0.055, -0.1], to: [0, 0.062, -0.085] },
      { name: "Throat", parent: "Head", from: [0, 0.09, 0.122], to: [0, 0.078, 0.062] },
      ...sides.map(([side, s]): ExtraSpec => ({ name: "Eye" + side, parent: "Head", from: [0.03 * s, 0.118, 0.04], to: [0.034 * s, 0.14, 0.084] })),
      ...sides.map(([side, s]): ExtraSpec => ({ name: "Pupil" + side, parent: "Eye" + side, from: [0.047 * s, 0.14, 0.09], to: [0.052 * s, 0.14, 0.093] })),
    ],
    limbs: [
      {
        bones: ["Thigh", "Shin", "Foot", "Toes"],
        joints: [
          [0.035, 0.062, -0.075],
          [0.095, 0.072, 0.005],
          [0.07, 0.024, -0.08],
          [0.105, 0.008, -0.025],
          [0.13, 0.006, 0.035],
        ],
        parent: "Hips",
        steps: true,
      },
      {
        bones: ["Arm", "Fore", "Hand"],
        joints: [
          [0.042, 0.082, 0.028],
          [0.08, 0.05, 0.012],
          [0.064, 0.014, 0.048],
          [0.062, 0.006, 0.085],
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
        ["Rump", 0.018, 0.014],
        ["Hips", 0.045, 0.034],
        ["Spine1", 0.058, 0.042],
        ["Chest", 0.056, 0.04],
        ["Head", 0.052, 0.03],
        ["Head", 0.042, 0.022, { along: 0.55 }],
        ["Head", 0.012, 0.008, { along: 1 }],
      ],
    },
    {
      color: BELLY,
      rings: [
        ["Hips", 0.03, 0.018, { up: -0.022 }],
        ["Spine1", 0.047, 0.024, { up: -0.026 }],
        ["Chest", 0.046, 0.022, { up: -0.024 }],
        ["Throat", 0.036, 0.017, { along: 0.8 }],
        ["Throat", 0.03, 0.014, { along: 0.35 }],
        ["Head", 0.01, 0.006, { along: 0.9, up: -0.012 }],
      ],
    },
    {
      color: DARK,
      rings: [
        ["Eye", 0.02, 0.02, { along: 1, out: -0.006, up: -0.011 }],
        ["Eye", 0.022, 0.022, { along: 1 }],
        ["Eye", 0.012, 0.012, { along: 1, out: 0.006, up: 0.009 }],
      ],
    },
    { color: EYE, rings: [["Pupil", 0.014, 0.014, { along: -1.2 }]], end: [0.011, 0.011] },
    { color: PUPIL, rings: [["Pupil", 0.008, 0.004, { along: -0.1 }]], end: [0.006, 0.003] },
    {
      color: BACK,
      rings: [
        ["Thigh", 0.022, 0.022],
        ["Thigh", 0.026, 0.027, { along: 0.35 }],
        ["Shin", 0.012, 0.012],
        ["Shin", 0.015, 0.015, { along: 0.35 }],
        ["Foot", 0.009, 0.008],
        ["Toes", 0.012, 0.006],
        ["Toes", 0.027, 0.003, { along: 0.65 }],
      ],
      end: [0.012, 0.002],
    },
    {
      color: DARK,
      rings: [
        ["Arm", 0.015, 0.016],
        ["Fore", 0.01, 0.01],
        ["Hand", 0.008, 0.007],
      ],
      end: [0.018, 0.003],
    },
  ],
});
