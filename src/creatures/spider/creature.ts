import { defineCreature } from "../../lib/motion.ts";
import type { ExtraSpec, LimbSpec, Point } from "../../lib/rig.ts";
import type { TubeSpec } from "../../lib/skin.ts";

const CARAPACE = "#7a583c";
const COXA = "#9a7450";
const ABDOMEN = "#6b4a32";
const STRIPE = "#d8a457";
const LEG = "#5a402d";
const JOINT = "#b98650";
const JAW = "#3a2820";
const FANG = "#b8382c";
const EYE = "#0a0908";

const sides = [["L", 1], ["R", -1]] as const;

const mirrored = (name: string, parent: string, from: Point, to: Point): ExtraSpec[] =>
  sides.map(([side, s]) => ({
    name: name + side,
    parent,
    from: [from[0] * s, from[1], from[2]],
    to: [to[0] * s, to[1], to[2]],
  }));

const CHEST: Point = [0, 0.06, 0.004];

/** From the front to the back: where the leg leaves the body, the knee, the ankle and the tip. */
const LEGS: readonly (readonly [Point, Point, Point, Point])[] = [
  [[0.03, 0.055, 0.036], [0.08, 0.11, 0.094], [0.107, 0.046, 0.144], [0.122, 0.004, 0.184]],
  [[0.039, 0.055, 0.015], [0.11, 0.108, 0.046], [0.154, 0.044, 0.066], [0.182, 0.004, 0.08]],
  [[0.039, 0.055, -0.006], [0.106, 0.104, -0.03], [0.148, 0.044, -0.052], [0.174, 0.004, -0.068]],
  [[0.03, 0.055, -0.026], [0.078, 0.11, -0.092], [0.102, 0.046, -0.152], [0.116, 0.004, -0.196]],
];

const limb = (joints: readonly Point[], i: number): LimbSpec => ({
  bones: [`Femur${i + 1}`, `Tibia${i + 1}`, `Tarsus${i + 1}`],
  joints,
  parent: "Chest",
  steps: true,
});

/** One leg as separate segments, each thick in the middle and thin at the joints. */
const legSkin = ([hip]: readonly Point[], i: number): TubeSpec[] => {
  const [femur, tibia, tarsus] = [`Femur${i + 1}`, `Tibia${i + 1}`, `Tarsus${i + 1}`];
  const inside = { out: 0.55 * hip![0], up: hip![1] - CHEST[1] - 0.002, ahead: 0.62 * (hip![2] - CHEST[2]) };
  return [
    { color: COXA, rings: [["Chest", 0.009, 0.009, inside], [femur, 0.0098, 0.0098, { along: 0.02 }]] },
    {
      color: LEG,
      rings: [
        [femur, 0.0072, 0.0072, { along: 0.05 }],
        [femur, 0.0108, 0.0108, { along: 0.36 }],
        [femur, 0.0068, 0.0068, { along: 0.95 }],
      ],
    },
    {
      color: JOINT,
      rings: [
        [femur, 0.0072, 0.0072, { along: 0.88 }],
        [tibia, 0.0094, 0.0094],
        [tibia, 0.0072, 0.0072, { along: 0.17 }],
      ],
    },
    {
      color: LEG,
      rings: [
        [tibia, 0.0064, 0.0064, { along: 0.14 }],
        [tibia, 0.0086, 0.0086, { along: 0.42 }],
        [tibia, 0.0054, 0.0054, { along: 0.96 }],
      ],
    },
    { color: JOINT, rings: [[tibia, 0.0058, 0.0058, { along: 0.86 }], [tarsus, 0.0056, 0.0056, { along: 0.12 }]] },
    { color: LEG, rings: [[tarsus, 0.0046, 0.0046, { along: 0.1 }], [tarsus, 0.0046, 0.0046, { along: 0.5 }]], end: [0.0016, 0.0016] },
  ];
};

export default defineCreature({
  name: { ja: "クモ", en: "Spider" },
  rig: {
    spine: [
      ["Hips", [0, 0.06, -0.022]],
      ["Chest", CHEST],
      ["Head", [0, 0.063, 0.032]],
      [null, [0, 0.058, 0.06]],
    ],
    tail: [
      ["Abdomen1", [0, 0.064, -0.038]],
      ["Abdomen2", [0, 0.084, -0.088]],
      [null, [0, 0.068, -0.146]],
    ],
    extra: [
      ...mirrored("Fang", "Head", [0.0105, 0.056, 0.054], [0.011, 0.034, 0.064]),
      ...mirrored("Palp", "Head", [0.024, 0.053, 0.044], [0.034, 0.032, 0.09]),
      ...mirrored("Eye", "Head", [0.008, 0.069, 0.05], [0.0095, 0.071, 0.0625]),
    ],
    limbs: LEGS.map(limb),
  },
  skin: [
    {
      color: CARAPACE,
      rings: [
        ["Hips", 0.012, 0.01, { ahead: -0.014 }],
        ["Hips", 0.032, 0.018],
        ["Chest", 0.044, 0.023],
        ["Chest", 0.042, 0.026, { along: 0.55 }],
        ["Head", 0.03, 0.024],
        ["Head", 0.024, 0.018, { along: 0.75 }],
      ],
      end: [0.014, 0.01],
    },
    {
      color: ABDOMEN,
      rings: [
        ["Abdomen1", 0.01, 0.01],
        ["Abdomen1", 0.034, 0.029, { along: 0.35 }],
        ["Abdomen2", 0.052, 0.044, { up: -0.004 }],
        ["Abdomen2", 0.048, 0.041, { along: 0.38 }],
        ["Abdomen2", 0.028, 0.025, { along: 0.78 }],
      ],
      end: [0.007, 0.007],
    },
    {
      color: STRIPE,
      rings: [
        ["Abdomen1", 0.004, 0.004, { along: 0.4, up: 0.026 }],
        ["Abdomen2", 0.017, 0.007, { up: 0.034 }],
        ["Abdomen2", 0.008, 0.006, { along: 0.4, up: 0.036 }],
        ["Abdomen2", 0.003, 0.003, { along: 0.85, up: 0.018 }],
      ],
    },
    { color: JAW, rings: [["Fang", 0.0095, 0.0095], ["Fang", 0.0085, 0.0085, { along: 0.55 }]] },
    { color: FANG, rings: [["Fang", 0.0052, 0.0052, { along: 0.5 }]], end: [0.0012, 0.0012] },
    { color: LEG, rings: [["Palp", 0.0062, 0.0062], ["Palp", 0.0058, 0.0058, { along: 0.55 }], ["Palp", 0.0078, 0.0078, { along: 0.8 }]], end: [0.003, 0.003] },
    { color: EYE, rings: [["Eye", 0.0066, 0.0066]], end: [0.004, 0.004] },
    ...LEGS.flatMap(legSkin),
  ],
});
