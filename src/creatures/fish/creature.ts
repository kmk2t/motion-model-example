import { defineCreature } from "../../lib/motion.ts";

const BODY = "#e08a3c";
const FIN = "#b8632a";
const EYE = "#1d1a18";
// The fish floats at twice its length above the ground.
const Y = 0.6;

export default defineCreature({
  name: { ja: "魚", en: "Fish" },
  rig: {
    spine: [
      ["Body", [0, Y, 0]],
      ["Chest", [0, Y, 0.035]],
      ["Head", [0, Y, 0.07]],
      [null, [0, Y - 0.004, 0.13]],
    ],
    tail: [
      ["Tail1", [0, Y, -0.03]],
      ["Tail2", [0, Y, -0.058]],
      ["Tail3", [0, Y, -0.083]],
      ["Tail4", [0, Y, -0.105]],
      ["Tail5", [0, Y, -0.125]],
      [null, [0, Y, -0.17]],
    ],
    extra: [
      { name: "FinL", parent: "Chest", from: [0.024, Y - 0.018, 0.048], to: [0.056, Y - 0.036, 0.012] },
      { name: "FinR", parent: "Chest", from: [-0.024, Y - 0.018, 0.048], to: [-0.056, Y - 0.036, 0.012] },
      { name: "Dorsal", parent: "Body", from: [0, Y + 0.046, 0.034], to: [0, Y + 0.04, -0.05] },
      { name: "Anal", parent: "Tail2", from: [0, Y - 0.032, -0.056], to: [0, Y - 0.026, -0.098] },
      { name: "TailFinUp", parent: "Tail5", from: [0, Y + 0.003, -0.127], to: [0, Y + 0.052, -0.17] },
      { name: "TailFinLow", parent: "Tail5", from: [0, Y - 0.003, -0.127], to: [0, Y - 0.052, -0.17] },
      { name: "EyeL", parent: "Head", from: [0.014, Y + 0.009, 0.102], to: [0.019, Y + 0.009, 0.103] },
      { name: "EyeR", parent: "Head", from: [-0.014, Y + 0.009, 0.102], to: [-0.019, Y + 0.009, 0.103] },
    ],
  },
  skin: [
    {
      color: BODY,
      rings: [
        ["Head", 0.006, 0.008, { along: 1 }],
        ["Head", 0.013, 0.019, { along: 0.85 }],
        ["Head", 0.021, 0.033, { along: 0.45 }],
        ["Head", 0.026, 0.045],
        ["Chest", 0.029, 0.053],
        ["Body", 0.028, 0.053],
        ["Tail1", 0.024, 0.046],
        ["Tail2", 0.018, 0.035],
        ["Tail3", 0.012, 0.024],
        ["Tail4", 0.008, 0.015],
        ["Tail5", 0.005, 0.012],
        ["Tail5", 0.002, 0.011, { along: 0.35 }],
      ],
    },
    {
      color: FIN,
      rings: [
        ["TailFinUp", 0.003, 0.012],
        ["TailFinUp", 0.002, 0.021, { along: 0.5 }],
        ["TailFinUp", 0.001, 0.008, { along: 1 }],
      ],
    },
    {
      color: FIN,
      rings: [
        ["TailFinLow", 0.003, 0.012],
        ["TailFinLow", 0.002, 0.021, { along: 0.5 }],
        ["TailFinLow", 0.001, 0.008, { along: 1 }],
      ],
    },
    {
      color: FIN,
      rings: [
        ["Dorsal", 0.002, 0.006],
        ["Dorsal", 0.002, 0.03, { along: 0.35 }],
        ["Dorsal", 0.0015, 0.024, { along: 0.7 }],
        ["Dorsal", 0.001, 0.012, { along: 1 }],
      ],
    },
    {
      color: FIN,
      rings: [
        ["Anal", 0.002, 0.005],
        ["Anal", 0.0015, 0.018, { along: 0.45 }],
        ["Anal", 0.001, 0.007, { along: 1 }],
      ],
    },
    {
      color: FIN,
      rings: [
        ["Fin", 0.007, 0.002],
        ["Fin", 0.013, 0.0015, { along: 0.6 }],
        ["Fin", 0.007, 0.001, { along: 1 }],
      ],
    },
    { color: EYE, rings: [["Eye", 0.007, 0.007]], end: [0.004, 0.004] },
  ],
});
