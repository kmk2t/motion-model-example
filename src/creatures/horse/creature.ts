import { defineCreature } from "../../lib/motion.ts";
import type { ExtraSpec } from "../../lib/rig.ts";
import type { TubeSpec } from "../../lib/skin.ts";

const COAT = "#8a4b2a";
const MANE = "#241712";
const LEG = "#3a241a";
const HOOF = "#1c1714";
const MUZZLE = "#4a2e22";
const EYE = "#120d0a";

const ear = (side: "L" | "R", sign: number): ExtraSpec => ({
  name: "Ear" + side,
  parent: "Head",
  from: [0.06 * sign, 2.04, 1.04],
  to: [0.095 * sign, 2.2, 1.02],
});

const eye = (side: "L" | "R", sign: number): ExtraSpec => ({
  name: "Eye" + side,
  parent: "Head",
  from: [0.085 * sign, 1.92, 1.17],
  to: [0.108 * sign, 1.91, 1.19],
});

/** The dark lower leg on a hoof that widens towards the ground. */
const lower = (cannon: string, toes: string): TubeSpec[] => [
  {
    color: LEG,
    rings: [
      [cannon, 0.054, 0.066],
      [cannon, 0.041, 0.05, { along: 0.35 }],
      [cannon, 0.042, 0.052, { along: 0.75 }],
      [toes, 0.056, 0.062],
      [toes, 0.052, 0.054, { along: 0.75 }],
    ],
  },
  {
    color: HOOF,
    rings: [
      [toes, 0.058, 0.06, { along: 0.55 }],
      [toes, 0.078, 0.084, { along: 0.95, up: 0.005 }],
      [toes, 0.088, 0.1, { along: 0.95, up: -0.046, ahead: 0.014 }],
    ],
  },
];

export default defineCreature({
  name: { ja: "馬", en: "Horse" },
  rig: {
    spine: [
      ["Hips", [0, 1.42, -0.55]],
      ["Spine1", [0, 1.43, -0.3]],
      ["Spine2", [0, 1.38, 0.0]],
      ["Chest", [0, 1.35, 0.3]],
      ["Neck1", [0, 1.44, 0.6]],
      ["Neck2", [0, 1.72, 0.85]],
      ["Head", [0, 1.98, 1.05]],
      [null, [0, 1.52, 1.4]],
    ],
    tail: [
      ["Tail1", [0, 1.5, -0.74]],
      ["Tail2", [0, 1.4, -0.93]],
      ["Tail3", [0, 1.15, -1.04]],
      ["Tail4", [0, 0.88, -1.07]],
      [null, [0, 0.56, -1.05]],
    ],
    extra: [
      { name: "Rump", parent: "Hips", from: [0, 1.38, -0.72], to: [0, 1.36, -0.76] },
      ear("L", 1),
      ear("R", -1),
      eye("L", 1),
      eye("R", -1),
    ],
    limbs: [
      {
        bones: ["Thigh", "Shin", "Foot", "Toes"],
        joints: [
          [0.15, 1.33, -0.55],
          [0.18, 0.95, -0.34],
          [0.17, 0.59, -0.72],
          [0.17, 0.16, -0.67],
          [0.17, 0.05, -0.56],
        ],
        parent: "Hips",
        steps: true,
      },
      {
        bones: ["Arm", "Fore", "Hand", "Fingers"],
        joints: [
          [0.15, 1.19, 0.46],
          [0.17, 0.94, 0.25],
          [0.16, 0.54, 0.34],
          [0.16, 0.16, 0.34],
          [0.16, 0.05, 0.45],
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
        ["Rump", 0.1, 0.12, { along: 1 }],
        ["Rump", 0.19, 0.21],
        ["Hips", 0.255, 0.27],
        ["Spine1", 0.25, 0.265, { up: -0.01 }],
        ["Spine2", 0.275, 0.32, { up: -0.02 }],
        ["Chest", 0.265, 0.35, { up: -0.02 }],
        ["Chest", 0.215, 0.33, { along: 0.55, up: -0.02 }],
        ["Neck1", 0.15, 0.27],
        ["Neck2", 0.095, 0.18],
        ["Head", 0.08, 0.12],
      ],
    },
    {
      // A long face that tapers to a blunt muzzle.
      color: COAT,
      rings: [
        ["Head", 0.09, 0.11, { along: -0.08 }],
        ["Head", 0.105, 0.125, { along: 0.2 }],
        ["Head", 0.07, 0.085, { along: 0.6 }],
        ["Head", 0.065, 0.075, { along: 0.8 }],
      ],
    },
    {
      color: MUZZLE,
      rings: [
        ["Head", 0.068, 0.078, { along: 0.78 }],
        ["Head", 0.065, 0.065, { along: 0.94 }],
      ],
      end: [0.04, 0.035],
    },
    {
      // The mane runs along the top of the neck and ends in a forelock.
      color: MANE,
      rings: [
        ["Chest", 0.02, 0.04, { up: 0.28, ahead: 0.12 }],
        ["Neck1", 0.035, 0.09, { up: 0.21, ahead: -0.14 }],
        ["Neck2", 0.035, 0.09, { up: 0.13, ahead: -0.13 }],
        ["Head", 0.035, 0.07, { up: 0.1, ahead: -0.04 }],
        ["Head", 0.03, 0.03, { along: 0.25, up: 0.1, ahead: 0.06 }],
      ],
    },
    { color: COAT, rings: [["Ear", 0.035, 0.028]], end: [0.004, 0.004] },
    { color: EYE, rings: [["Eye", 0.022, 0.024]], end: [0.012, 0.014] },
    {
      color: MANE,
      rings: [
        ["Tail1", 0.055, 0.06],
        ["Tail2", 0.09, 0.09],
        ["Tail3", 0.105, 0.095],
        ["Tail4", 0.085, 0.075],
      ],
      end: [0.025, 0.02],
    },
    {
      color: COAT,
      rings: [
        // The narrow top lies inside the trunk, so that the thigh swells out of it without a step.
        ["Thigh", 0.05, 0.13, { along: -0.28 }],
        ["Thigh", 0.095, 0.2, { along: 0.05 }],
        ["Thigh", 0.108, 0.21, { along: 0.4 }],
        ["Thigh", 0.096, 0.165, { along: 0.78 }],
        ["Shin", 0.084, 0.125, { along: 0.1 }],
        ["Shin", 0.062, 0.085, { along: 0.5 }],
        ["Shin", 0.047, 0.06, { along: 0.8 }],
        ["Foot", 0.054, 0.072],
      ],
    },
    {
      color: COAT,
      rings: [
        ["Arm", 0.05, 0.11, { along: -0.5 }],
        ["Arm", 0.085, 0.165],
        ["Arm", 0.098, 0.16, { along: 0.5 }],
        ["Fore", 0.082, 0.115],
        ["Fore", 0.066, 0.085, { along: 0.35 }],
        ["Fore", 0.048, 0.058, { along: 0.8 }],
        ["Hand", 0.054, 0.066],
      ],
    },
    ...lower("Foot", "Toes"),
    ...lower("Hand", "Fingers"),
  ],
});
