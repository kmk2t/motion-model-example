import { defineCreature } from "../../lib/motion.ts";
import type { ExtraSpec, Point } from "../../lib/rig.ts";
import type { Ring, TubeSpec } from "../../lib/skin.ts";

const BACK = "#7f9140";
const SADDLE = "#4d5a28";
const FLANK = "#d9cf7c";
const TAIL = "#66762f";
const LIMB = "#6d7f35";
const CLAW = "#3f4a22";
const BELLY = "#e0d9a6";
const DEWLAP = "#e0642c";
const MOUTH = "#c4625f";
const EYE = "#14130c";

const eye = (side: "L" | "R", sign: number): ExtraSpec => {
  const at = (x: number): Point => [x * sign, 0.0665, 0.115];
  return { name: "Eye" + side, parent: "Head", from: at(0.013), to: at(0.0218) };
};

/** A pale line along one flank: it shows from the side how the trunk bends. */
const flank = (sign: 1 | -1): TubeSpec => {
  const at = (bone: string, out: number, up: number, along = 0, size = 0.004): Ring => [bone, size, size, { out: sign * out, up, along }];
  return {
    color: FLANK,
    rings: [
      at("Tail1", 0.0125, 0.003, 0.7, 0.001),
      at("Hips", 0.0232, 0.005),
      at("Spine1", 0.0297, 0.005),
      at("Spine2", 0.0317, 0.005),
      at("Chest", 0.0268, 0.006),
      at("Neck1", 0.0172, 0.005),
      at("Head", 0.0215, 0.004, 0.2, 0.002),
    ],
  };
};

/** Fingers of a foot, fanned out from the first joint of `bone`: [out, ahead] of each tip from the tip of the bone. */
const toes = (bone: string, along: number, tips: readonly (readonly [number, number])[]): TubeSpec[] =>
  tips.map(([out, ahead]) => ({
    color: CLAW,
    across: [1, 0, 0],
    rings: [
      [bone, 0.0036, 0.0026, { along }],
      [bone, 0.0016, 0.0014, { along: 1, out, ahead }],
    ],
  }));

export default defineCreature({
  name: { ja: "トカゲ", en: "Lizard" },
  rig: {
    spine: [
      ["Hips", [0, 0.044, -0.066]],
      ["Spine1", [0, 0.046, -0.036]],
      ["Spine2", [0, 0.047, -0.005]],
      ["Chest", [0, 0.047, 0.027]],
      ["Neck1", [0, 0.051, 0.062]],
      ["Head", [0, 0.058, 0.09]],
      [null, [0, 0.051, 0.16]],
    ],
    tail: [
      ["Tail1", [0, 0.042, -0.094]],
      ["Tail2", [0, 0.036, -0.138]],
      ["Tail3", [0, 0.028, -0.184]],
      ["Tail4", [0, 0.02, -0.23]],
      ["Tail5", [0, 0.014, -0.276]],
      ["Tail6", [0, 0.01, -0.32]],
      [null, [0, 0.007, -0.366]],
    ],
    extra: [
      { name: "Jaw", parent: "Head", from: [0, 0.049, 0.092], to: [0, 0.044, 0.154] },
      { name: "Dewlap", parent: "Head", from: [0, 0.045, 0.1], to: [0, 0.041, 0.048] },
      eye("L", 1),
      eye("R", -1),
    ],
    limbs: [
      {
        bones: ["Thigh", "Shin", "Foot", "Toes"],
        joints: [
          [0.018, 0.044, -0.064],
          [0.07, 0.064, -0.034],
          [0.094, 0.015, -0.072],
          [0.108, 0.006, -0.054],
          [0.126, 0.003, -0.03],
        ],
        parent: "Hips",
        steps: true,
      },
      {
        bones: ["Arm", "Fore", "Hand"],
        joints: [
          [0.02, 0.046, 0.036],
          [0.066, 0.061, 0.01],
          [0.084, 0.013, 0.036],
          [0.098, 0.003, 0.062],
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
        ["Tail1", 0.019, 0.018],
        ["Hips", 0.026, 0.021],
        ["Spine1", 0.033, 0.024],
        ["Spine2", 0.035, 0.025],
        ["Chest", 0.03, 0.023],
        ["Neck1", 0.0195, 0.018],
        ["Head", 0.026, 0.019],
        ["Head", 0.0245, 0.017, { along: 0.25 }],
        ["Head", 0.016, 0.011, { along: 0.65 }],
        ["Head", 0.006, 0.0045, { along: 1 }],
      ],
    },
    {
      color: SADDLE,
      rings: [
        ["Tail1", 0.007, 0.004, { up: 0.0155 }],
        ["Hips", 0.011, 0.005, { up: 0.018 }],
        ["Spine1", 0.014, 0.005, { up: 0.021 }],
        ["Spine2", 0.014, 0.005, { up: 0.022 }],
        ["Chest", 0.011, 0.005, { up: 0.02 }],
        ["Neck1", 0.006, 0.004, { up: 0.0155 }],
      ],
    },
    flank(1),
    flank(-1),
    {
      color: BELLY,
      rings: [
        ["Hips", 0.018, 0.012, { up: -0.011 }],
        ["Spine1", 0.026, 0.014, { up: -0.012 }],
        ["Spine2", 0.028, 0.014, { up: -0.013 }],
        ["Chest", 0.023, 0.013, { up: -0.012 }],
        ["Neck1", 0.013, 0.01, { up: -0.01 }],
      ],
    },
    {
      color: TAIL,
      rings: [
        ["Tail1", 0.0185, 0.0175],
        ["Tail2", 0.0145, 0.014],
        ["Tail3", 0.011, 0.0105],
        ["Tail4", 0.008, 0.0075],
        ["Tail5", 0.0055, 0.005],
        ["Tail6", 0.0035, 0.0035],
      ],
      end: [0.001, 0.001],
    },
    { color: BELLY, rings: [["Jaw", 0.022, 0.0085], ["Jaw", 0.015, 0.0075, { along: 0.6 }]], end: [0.006, 0.004] },
    { color: MOUTH, rings: [["Jaw", 0.017, 0.002, { along: 0.1, up: 0.0085 }], ["Jaw", 0.0115, 0.002, { along: 0.62, up: 0.007 }], ["Jaw", 0.004, 0.0015, { along: 0.95, up: 0.004 }]] },
    {
      // Wide at the throat: swung down, it opens as a fan that stays joined to the neck.
      color: DEWLAP,
      rings: [
        ["Dewlap", 0.003, 0.014, { up: 0.014 }],
        ["Dewlap", 0.0028, 0.013, { along: 0.45, up: 0.009 }],
        ["Dewlap", 0.0022, 0.008, { along: 0.8, up: 0.003 }],
      ],
      end: [0.001, 0.002],
    },
    { color: EYE, rings: [["Eye", 0.0062, 0.006], ["Eye", 0.006, 0.0058, { along: 0.6 }]], end: [0.0032, 0.0032] },
    {
      color: LIMB,
      rings: [
        ["Thigh", 0.014, 0.014],
        ["Thigh", 0.0145, 0.0145, { along: 0.5 }],
        ["Shin", 0.0095, 0.0095],
        ["Shin", 0.0095, 0.0095, { along: 0.35 }],
        ["Foot", 0.0058, 0.0055],
        ["Toes", 0.0075, 0.0038],
      ],
      end: [0.004, 0.0016],
    },
    {
      color: LIMB,
      rings: [
        ["Arm", 0.0115, 0.0115],
        ["Arm", 0.0115, 0.0115, { along: 0.5 }],
        ["Fore", 0.0078, 0.0078],
        ["Fore", 0.0078, 0.0078, { along: 0.35 }],
        ["Hand", 0.0052, 0.0045],
        ["Hand", 0.007, 0.0034, { along: 0.45 }],
      ],
      end: [0.004, 0.0016],
    },
    ...toes("Toes", 0.1, [[-0.018, 0.008], [-0.004, 0.012], [0.011, 0.003], [0.016, -0.014]]),
    ...toes("Hand", 0.45, [[-0.016, 0.001], [-0.004, 0.009], [0.009, 0.004], [0.014, -0.01]]),
  ],
});
