import { defineCreature } from "../../lib/motion.ts";
import type { ExtraSpec, LimbSpec, Point } from "../../lib/rig.ts";
import type { TubeSpec } from "../../lib/skin.ts";

const SHELL = "#4677a3";
const MARK = "#a5d3e6";
const MOUTH = "#dccdb4";
const LEGS_COLORS = ["#a9553a", "#d98a5c"] as const;
const TIP = "#4f2619";
const CLAW = "#f09d2e";
const PINCER = "#fbe6b4";
const SMALL = "#f3bd6c";
const EYE = "#14100f";
const STALK = "#d8c39c";

/** The motions go along +Z with the face to +X: a crab walks sideways. */
export const FRONT_RAD = Math.PI / 2;

const LEGS: readonly (readonly [Point, Point, Point, Point])[] = [
  [[0.05, 0.044, 0.008], [0.083, 0.078, 0.026], [0.108, 0.04, 0.038], [0.117, 0.004, 0.043]],
  [[0.052, 0.044, -0.004], [0.088, 0.08, -0.004], [0.114, 0.041, -0.004], [0.124, 0.004, -0.004]],
  [[0.05, 0.044, -0.016], [0.083, 0.08, -0.032], [0.105, 0.041, -0.045], [0.113, 0.004, -0.05]],
  [[0.042, 0.044, -0.028], [0.064, 0.075, -0.058], [0.079, 0.039, -0.081], [0.084, 0.004, -0.089]],
];

const LEG_BONES = LEGS.map((_, i) => ["Femur", "Tibia", "Tarsus"].map((b) => b + (i + 1)));

const limb = (joints: readonly Point[], i: number): LimbSpec => ({
  bones: LEG_BONES[i]!,
  joints,
  parent: "Hips",
  steps: true,
});

const claw = (name: string, joints: readonly Point[], finger: readonly [Point, Point]): ExtraSpec[] => {
  const parts = ["Arm", "Fore", "Palm"].map((part) => name + part);
  return [
    ...parts.map((part, i) => ({ name: part, parent: i ? parts[i - 1]! : "Hips", from: joints[i]!, to: joints[i + 1]! })),
    { name: name + "Top", parent: name + "Palm", from: finger[0], to: finger[1] },
  ];
};

const eye = (side: "L" | "R", sign: number): ExtraSpec => ({
  name: "Eye" + side,
  parent: "Head",
  from: [0.014 * sign, 0.066, 0.03],
  to: [0.022 * sign, 0.106, 0.036],
});

const legSkin = (bones: string[], i: number): TubeSpec[] => {
  const [femur, tibia, tarsus] = bones as [string, string, string];
  return [
    {
      color: LEGS_COLORS[i % 2]!,
      rings: [
        [femur, 0.008, 0.008],
        [femur, 0.0105, 0.0105, { along: 0.5 }],
        [tibia, 0.0075, 0.0075],
        [tibia, 0.0075, 0.0075, { along: 0.5 }],
        [tarsus, 0.0055, 0.0055],
        [tarsus, 0.0045, 0.0045, { along: 0.35 }],
      ],
    },
    { color: TIP, rings: [[tarsus, 0.005, 0.005, { along: 0.3 }], [tarsus, 0.0016, 0.0016, { along: 1.1 }]] },
  ];
};

export default defineCreature({
  name: { ja: "シオマネキ", en: "Fiddler crab" },
  front: FRONT_RAD,
  rig: {
    spine: [
      ["Hips", [0, 0.048, -0.018]],
      ["Head", [0, 0.052, 0.008]],
      [null, [0, 0.048, 0.034]],
    ],
    extra: [
      ...claw("Big", [[0.04, 0.044, 0.028], [0.08, 0.05, 0.046], [0.084, 0.05, 0.068], [0.04, 0.05, 0.096]], [[0.046, 0.066, 0.094], [-0.026, 0.052, 0.104]]),
      ...claw("Small", [[-0.036, 0.04, 0.028], [-0.058, 0.036, 0.048], [-0.046, 0.031, 0.069], [-0.03, 0.026, 0.08]], [[-0.029, 0.03, 0.079], [-0.014, 0.022, 0.09]]),
      eye("L", 1),
      eye("R", -1),
    ],
    limbs: LEGS.map(limb),
  },
  skin: [
    {
      color: SHELL,
      rings: [
        ["Hips", 0.034, 0.013, { ahead: -0.022 }],
        ["Hips", 0.053, 0.023],
        ["Head", 0.065, 0.027],
        ["Head", 0.061, 0.022, { along: 0.65 }],
      ],
      end: [0.05, 0.015],
    },
    { color: MARK, rings: [["Hips", 0.014, 0.004, { up: 0.021 }], ["Head", 0.034, 0.006, { up: 0.0235 }], ["Head", 0.014, 0.004, { along: 0.5, up: 0.0225 }]] },
    { color: MOUTH, rings: [["Head", 0.02, 0.013, { along: 0.8, up: -0.006 }], ["Head", 0.017, 0.011, { along: 1.18, up: -0.006 }]] },
    { color: STALK, rings: [["Eye", 0.0038, 0.0038]], end: [0.0032, 0.0032] },
    {
      color: EYE,
      rings: [
        ["Eye", 0.004, 0.004, { along: 0.74 }],
        ["Eye", 0.0078, 0.0078, { along: 0.86 }],
        ["Eye", 0.0078, 0.0078, { along: 1.02 }],
        ["Eye", 0.004, 0.004, { along: 1.14 }],
      ],
    },
    {
      color: CLAW,
      rings: [
        ["BigArm", 0.011, 0.011],
        ["BigFore", 0.012, 0.013],
        ["BigPalm", 0.012, 0.018],
        ["BigPalm", 0.015, 0.03, { along: 0.45 }],
        ["BigPalm", 0.011, 0.025, { along: 0.95 }],
      ],
    },
    { color: PINCER, rings: [["BigPalm", 0.009, 0.011, { along: 0.88, up: -0.014 }], ["BigPalm", 0.007, 0.008, { along: 1.5, up: -0.016 }], ["BigPalm", 0.002, 0.002, { along: 2.15, up: -0.006 }]] },
    { color: PINCER, rings: [["BigTop", 0.009, 0.01], ["BigTop", 0.007, 0.008, { along: 0.55, up: 0.005 }]], end: [0.0015, 0.0015] },
    {
      color: SMALL,
      rings: [
        ["SmallArm", 0.0075, 0.0075],
        ["SmallFore", 0.0075, 0.0075],
        ["SmallPalm", 0.0085, 0.0095],
        ["SmallPalm", 0.008, 0.009, { along: 0.7 }],
      ],
      end: [0.005, 0.006],
    },
    { color: PINCER, rings: [["SmallPalm", 0.0035, 0.0035, { along: 0.9, up: -0.004 }], ["SmallPalm", 0.003, 0.0025, { along: 1.9, up: -0.002 }]] },
    { color: PINCER, rings: [["SmallTop", 0.004, 0.004]], end: [0.003, 0.0025] },
    ...LEG_BONES.flatMap(legSkin),
  ],
});
