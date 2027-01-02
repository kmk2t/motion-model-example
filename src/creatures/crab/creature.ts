import { defineCreature } from "../../lib/motion.ts";
import type { ExtraSpec, LimbSpec, Point } from "../../lib/rig.ts";
import type { TubeSpec } from "../../lib/skin.ts";

const SHELL = "#34506e";
const MARK = "#6fa3c4";
const LEG = "#8a4a3a";
const CLAW = "#e8a23a";
const PINCER = "#f2d9a0";
const SMALL = "#b5654a";
const EYE = "#0d0b0a";
const STALK = "#c8b08a";

/** From the front to the back, left side: where the leg leaves the body, the knee, the ankle and the tip. */
const LEGS: readonly (readonly [Point, Point, Point, Point])[] = [
  [[0.038, 0.046, 0.014], [0.07, 0.076, 0.036], [0.094, 0.042, 0.048], [0.104, 0.004, 0.056]],
  [[0.04, 0.046, 0.0], [0.078, 0.08, 0.006], [0.106, 0.042, 0.009], [0.118, 0.004, 0.011]],
  [[0.04, 0.046, -0.014], [0.076, 0.08, -0.026], [0.102, 0.042, -0.035], [0.113, 0.004, -0.041]],
  [[0.036, 0.046, -0.028], [0.064, 0.074, -0.056], [0.084, 0.04, -0.076], [0.094, 0.004, -0.088]],
];

const LEG_BONES = LEGS.map((_, i) => ["Femur", "Tibia", "Tarsus"].map((b) => b + (i + 1)));

const limb = (joints: readonly Point[], i: number): LimbSpec => ({
  bones: LEG_BONES[i]!,
  joints,
  parent: "Hips",
  steps: true,
});

/** A claw: a chain from the shell out to the hand, and the finger that closes on it. */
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
  from: [0.012 * sign, 0.062, 0.03],
  to: [0.019 * sign, 0.104, 0.038],
});

const legSkin = (bones: string[]): TubeSpec => {
  const [femur, tibia, tarsus] = bones as [string, string, string];
  return {
    color: LEG,
    rings: [
      [femur, 0.008, 0.008],
      [femur, 0.0095, 0.0095, { along: 0.5 }],
      [tibia, 0.007, 0.007],
      [tibia, 0.0068, 0.0068, { along: 0.5 }],
      [tarsus, 0.005, 0.005],
    ],
    end: [0.0015, 0.0015],
  };
};

export default defineCreature({
  name: { ja: "シオマネキ", en: "Fiddler crab" },
  rig: {
    spine: [
      ["Hips", [0, 0.048, -0.018]],
      ["Head", [0, 0.052, 0.008]],
      [null, [0, 0.048, 0.034]],
    ],
    extra: [
      // The left claw is the large one.
      ...claw("Big", [[0.03, 0.044, 0.026], [0.072, 0.05, 0.044], [0.074, 0.048, 0.066], [0.03, 0.048, 0.09]], [[0.034, 0.063, 0.09], [-0.028, 0.05, 0.096]]),
      ...claw("Small", [[-0.03, 0.044, 0.026], [-0.052, 0.042, 0.044], [-0.042, 0.036, 0.062], [-0.028, 0.029, 0.072]], [[-0.027, 0.033, 0.072], [-0.012, 0.022, 0.084]]),
      eye("L", 1),
      eye("R", -1),
    ],
    limbs: LEGS.map(limb),
  },
  skin: [
    {
      color: SHELL,
      rings: [
        ["Hips", 0.028, 0.012, { ahead: -0.016 }],
        ["Hips", 0.046, 0.019],
        ["Head", 0.056, 0.022],
        ["Head", 0.052, 0.018, { along: 0.65 }],
      ],
      end: [0.03, 0.01],
    },
    { color: MARK, rings: [["Hips", 0.012, 0.004, { up: 0.018 }], ["Head", 0.028, 0.006, { up: 0.019 }], ["Head", 0.01, 0.004, { along: 0.5, up: 0.019 }]] },
    { color: STALK, rings: [["Eye", 0.0035, 0.0035]], end: [0.003, 0.003] },
    { color: EYE, rings: [["Eye", 0.0055, 0.0055, { along: 0.75 }], ["Eye", 0.0062, 0.0062, { along: 1 }]], end: [0.003, 0.003] },
    {
      color: CLAW,
      rings: [
        ["BigArm", 0.011, 0.011],
        ["BigFore", 0.012, 0.013],
        ["BigPalm", 0.012, 0.018],
        ["BigPalm", 0.013, 0.027, { along: 0.5 }],
        ["BigPalm", 0.01, 0.022, { along: 0.95 }],
      ],
    },
    // The finger of the palm that does not move, and the one that closes on it.
    { color: PINCER, rings: [["BigPalm", 0.008, 0.01, { along: 0.9, up: -0.013 }], ["BigPalm", 0.006, 0.006, { along: 1.6, up: -0.012 }]], end: [0.0015, 0.0015] },
    { color: PINCER, rings: [["BigTop", 0.008, 0.009], ["BigTop", 0.006, 0.007, { along: 0.6, up: 0.003 }]], end: [0.0015, 0.0015] },
    {
      color: SMALL,
      rings: [
        ["SmallArm", 0.0065, 0.0065],
        ["SmallFore", 0.006, 0.006],
        ["SmallPalm", 0.007, 0.008],
      ],
      end: [0.0035, 0.0035],
    },
    { color: PINCER, rings: [["SmallTop", 0.0038, 0.0038]], end: [0.003, 0.0025] },
    ...LEG_BONES.map(legSkin),
  ],
});
