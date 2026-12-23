import { defineCreature } from "../../lib/motion.ts";

const SHELL = "#56653a";
const SCUTES = "#414f2c";
const BELLY = "#d9cc96";
const SKIN = "#8c9c66";
const FLIPPER = "#74855a";
const EYE = "#15160e";
const Y = 2.4;

export default defineCreature({
  name: { ja: "ウミガメ", en: "Sea turtle" },
  rig: {
    spine: [
      ["Body", [0, Y, 0]],
      ["Neck1", [0, Y, 0.38]],
      ["Head", [0, Y + 0.01, 0.52]],
      [null, [0, Y, 0.74]],
    ],
    tail: [
      ["Tail1", [0, Y - 0.04, -0.42]],
      [null, [0, Y - 0.05, -0.55]],
    ],
    extra: [
      { name: "EyeL", parent: "Head", from: [0.074, Y + 0.04, 0.63], to: [0.096, Y + 0.04, 0.632] },
      { name: "EyeR", parent: "Head", from: [-0.074, Y + 0.04, 0.63], to: [-0.096, Y + 0.04, 0.632] },
    ],
    limbs: [
      {
        // The shoulder sits on the rim of the shell, in front of its widest part,
        // so a raised flipper stays clear of it.
        bones: ["Arm", "Fore", "Hand"],
        joints: [
          [0.27, Y + 0.005, 0.33],
          [0.46, Y - 0.005, 0.36],
          [0.68, Y - 0.015, 0.27],
          [0.88, Y - 0.025, 0.07],
        ],
        parent: "Body",
        steps: false,
      },
      {
        bones: ["Thigh", "Shin", "Foot"],
        joints: [
          [0.2, Y - 0.02, -0.34],
          [0.29, Y - 0.03, -0.43],
          [0.36, Y - 0.035, -0.55],
          [0.4, Y - 0.04, -0.7],
        ],
        parent: "Body",
        steps: false,
      },
    ],
  },
  skin: [
    {
      color: SHELL,
      rings: [
        ["Body", 0.02, 0.01, { ahead: -0.47, up: 0.01 }],
        ["Body", 0.17, 0.07, { ahead: -0.39, up: 0.03 }],
        ["Body", 0.29, 0.13, { ahead: -0.22, up: 0.04 }],
        ["Body", 0.35, 0.17, { up: 0.05 }],
        ["Body", 0.345, 0.16, { ahead: 0.2, up: 0.045 }],
        ["Body", 0.25, 0.11, { ahead: 0.36, up: 0.03 }],
        ["Body", 0.11, 0.05, { ahead: 0.43, up: 0.01 }],
      ],
    },
    {
      // The darker plates along the top of the shell.
      color: SCUTES,
      rings: [
        ["Body", 0.03, 0.02, { ahead: -0.36, up: 0.09 }],
        ["Body", 0.17, 0.07, { ahead: -0.2, up: 0.125 }],
        ["Body", 0.21, 0.08, { up: 0.15 }],
        ["Body", 0.19, 0.07, { ahead: 0.2, up: 0.14 }],
        ["Body", 0.05, 0.03, { ahead: 0.34, up: 0.1 }],
      ],
    },
    {
      color: BELLY,
      rings: [
        ["Body", 0.1, 0.03, { ahead: -0.4, up: -0.04 }],
        ["Body", 0.25, 0.07, { ahead: -0.2, up: -0.06 }],
        ["Body", 0.3, 0.08, { up: -0.065 }],
        ["Body", 0.28, 0.075, { ahead: 0.2, up: -0.06 }],
        ["Body", 0.1, 0.04, { ahead: 0.4, up: -0.03 }],
      ],
    },
    {
      color: SKIN,
      rings: [
        ["Neck1", 0.095, 0.075, { ahead: -0.08 }],
        ["Head", 0.08, 0.072],
        ["Head", 0.1, 0.088, { along: 0.35 }],
        ["Head", 0.08, 0.066, { along: 0.7 }],
        ["Head", 0.03, 0.026, { along: 1 }],
      ],
    },
    {
      color: SKIN,
      rings: [
        ["Tail1", 0.05, 0.03],
        ["Tail1", 0.01, 0.008, { along: 1 }],
      ],
    },
    {
      // Long, flat wings; the width runs from the leading to the trailing edge.
      color: FLIPPER,
      across: [0, 0, 1],
      rings: [
        ["Arm", 0.045, 0.03],
        ["Arm", 0.075, 0.028, { along: 0.6 }],
        ["Fore", 0.1, 0.022],
        ["Fore", 0.105, 0.018, { along: 0.6 }],
        ["Hand", 0.09, 0.014],
        ["Hand", 0.055, 0.01, { along: 0.6 }],
        ["Hand", 0.012, 0.005, { along: 1 }],
      ],
    },
    {
      color: FLIPPER,
      rings: [
        ["Thigh", 0.05, 0.03],
        ["Shin", 0.085, 0.02],
        ["Foot", 0.1, 0.014],
        ["Foot", 0.085, 0.01, { along: 0.55 }],
        ["Foot", 0.025, 0.005, { along: 1 }],
      ],
    },
    { color: EYE, rings: [["Eye", 0.02, 0.02]], end: [0.012, 0.012] },
  ],
});
