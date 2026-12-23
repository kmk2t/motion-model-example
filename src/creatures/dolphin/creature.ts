import { defineCreature } from "../../lib/motion.ts";

const BODY = "#71879c";
const FIN = "#4f6275";
const EYE = "#16191d";
// The dolphin floats at twice its length above the ground.
const Y = 4.8;

export default defineCreature({
  name: { ja: "イルカ", en: "Dolphin" },
  rig: {
    spine: [
      ["Body", [0, Y, 0]],
      ["Chest", [0, Y, 0.32]],
      ["Head", [0, Y, 0.62]],
      [null, [0, Y - 0.1, 1.1]],
    ],
    tail: [
      ["Tail1", [0, Y, -0.28]],
      ["Tail2", [0, Y, -0.54]],
      ["Tail3", [0, Y, -0.77]],
      ["Tail4", [0, Y, -0.96]],
      ["Tail5", [0, Y, -1.12]],
      [null, [0, Y, -1.3]],
    ],
    extra: [
      { name: "FinL", parent: "Chest", from: [0.19, Y - 0.17, 0.46], to: [0.48, Y - 0.36, 0.16] },
      { name: "FinR", parent: "Chest", from: [-0.19, Y - 0.17, 0.46], to: [-0.48, Y - 0.36, 0.16] },
      { name: "Dorsal", parent: "Body", from: [0, Y + 0.24, 0.02], to: [0, Y + 0.52, -0.25] },
      { name: "FlukeL", parent: "Tail5", from: [0.01, Y, -1.14], to: [0.31, Y, -1.3] },
      { name: "FlukeR", parent: "Tail5", from: [-0.01, Y, -1.14], to: [-0.31, Y, -1.3] },
      { name: "EyeL", parent: "Head", from: [0.12, Y - 0.03, 0.83], to: [0.155, Y - 0.03, 0.835] },
      { name: "EyeR", parent: "Head", from: [-0.12, Y - 0.03, 0.83], to: [-0.155, Y - 0.03, 0.835] },
    ],
  },
  skin: [
    {
      color: BODY,
      rings: [
        // The beak, the step up to the forehead, then the trunk.
        ["Head", 0.025, 0.018, { along: 1 }],
        ["Head", 0.045, 0.032, { along: 0.92 }],
        ["Head", 0.06, 0.045, { along: 0.76 }],
        ["Head", 0.105, 0.11, { along: 0.66 }],
        ["Head", 0.155, 0.172, { along: 0.4 }],
        ["Head", 0.205, 0.23],
        ["Chest", 0.25, 0.285],
        ["Body", 0.26, 0.3],
        ["Tail1", 0.225, 0.265],
        ["Tail2", 0.16, 0.21],
        ["Tail3", 0.1, 0.15],
        ["Tail4", 0.06, 0.1],
        ["Tail5", 0.045, 0.055],
        ["Tail5", 0.03, 0.015, { along: 0.45 }],
      ],
    },
    {
      color: FIN,
      rings: [
        ["Fin", 0.075, 0.03],
        ["Fin", 0.07, 0.02, { along: 0.5 }],
        ["Fin", 0.02, 0.008, { along: 1 }],
      ],
    },
    {
      color: FIN,
      rings: [
        ["Dorsal", 0.028, 0.17],
        ["Dorsal", 0.016, 0.095, { along: 0.5 }],
        ["Dorsal", 0.005, 0.02, { along: 1 }],
      ],
    },
    {
      color: FIN,
      rings: [
        ["Fluke", 0.075, 0.022],
        ["Fluke", 0.08, 0.014, { along: 0.4 }],
        ["Fluke", 0.015, 0.005, { along: 1 }],
      ],
    },
    { color: EYE, rings: [["Eye", 0.02, 0.02]], end: [0.012, 0.012] },
  ],
});
