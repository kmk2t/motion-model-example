import { defineCreature } from "../../lib/motion.ts";
import type { ExtraSpec } from "../../lib/rig.ts";
import type { TubeSpec } from "../../lib/skin.ts";

const WHITE = "#e9e8e2";
const GREY = "#8d98a3";
const TIP = "#2b2d31";
const PALE = "#bcc3ca";
const BILL = "#e0a92e";
const LEG = "#d98c6a";
const EYE = "#17130f";

/** The chord of a wing or tail feather sheet runs from front to back. */
const CHORD = [0, 0, 1] as const;

const eye = (side: "L" | "R", sign: number): ExtraSpec => ({
  name: "Eye" + side,
  parent: "Head",
  from: [0.022 * sign, 0.345, 0.168],
  to: [0.031 * sign, 0.345, 0.17],
});

const toe = (out: number): TubeSpec => ({
  color: LEG,
  rings: [
    ["Toes", 0.008, 0.006],
    ["Toes", 0.004, 0.003, { along: 0.95, out, up: -0.002 }],
  ],
});

const WING = [
  [0.055, 0.262, 0.055],
  [0.175, 0.262, 0.005],
  [0.33, 0.262, 0.062],
  [0.62, 0.262, -0.03],
] as const;

function on(bone: string, index: number, along: number, w: number, h: number, ahead = 0, up = 0): TubeSpec["rings"][number] {
  const head = WING[index]!;
  const tail = WING[index + 1]!;
  const past = along - 0.25;
  return [bone, w, h, { along: 0.25, out: past * (tail[0] - head[0]), ahead: past * (tail[2] - head[2]) + ahead, up }];
}

function feathers(bone: string, index: number, color: string, rows: [number, number, number, number][], under = WHITE): TubeSpec[] {
  return [
    { color, across: CHORD, rings: rows.map(([along, w, h, ahead]) => on(bone, index, along, w, h, ahead)) },
    { color: under, across: CHORD, rings: rows.map(([along, w, h, ahead]) => on(bone, index, along, 0.96 * w, h, ahead, -0.5 * h)) },
  ];
}

export default defineCreature({
  name: { ja: "カモメ", en: "Gull" },
  rig: {
    spine: [
      ["Hips", [0, 0.212, -0.05]],
      ["Chest", [0, 0.225, 0.035]],
      ["Neck1", [0, 0.25, 0.1]],
      ["Neck2", [0, 0.292, 0.13]],
      ["Head", [0, 0.335, 0.14]],
      [null, [0, 0.325, 0.205]],
    ],
    tail: [
      ["Tail1", [0, 0.212, -0.13]],
      [null, [0, 0.2, -0.275]],
    ],
    extra: [
      { name: "Bill", parent: "Head", from: [0, 0.332, 0.195], to: [0, 0.318, 0.255] },
      { name: "Jaw", parent: "Head", from: [0, 0.32, 0.185], to: [0, 0.31, 0.243] },
      eye("L", 1),
      eye("R", -1),
    ],
    limbs: [
      {
        bones: ["Thigh", "Shin", "Foot", "Toes"],
        joints: [
          [0.035, 0.195, -0.035],
          [0.045, 0.155, 0.035],
          [0.042, 0.085, -0.025],
          [0.042, 0.011, -0.002],
          [0.044, 0.006, 0.055],
        ],
        parent: "Hips",
        steps: true,
      },
      {
        // Spread for flight; the motions fold it against the side.
        bones: ["Arm", "Fore", "Hand"],
        joints: WING.map((joint) => [...joint]),
        parent: "Chest",
        steps: false,
      },
    ],
  },
  skin: [
    {
      color: WHITE,
      rings: [
        ["Tail1", 0.026, 0.016],
        ["Hips", 0.056, 0.052],
        ["Chest", 0.068, 0.07, { up: -0.006 }],
        ["Neck1", 0.045, 0.05],
        ["Neck2", 0.027, 0.03],
        ["Head", 0.026, 0.028],
      ],
    },
    {
      color: WHITE,
      rings: [
        ["Head", 0.022, 0.024, { along: -0.3 }],
        ["Head", 0.033, 0.033, { along: 0.2 }],
        ["Head", 0.027, 0.027, { along: 0.6 }],
      ],
      end: [0.012, 0.012],
    },
    { color: BILL, rings: [["Bill", 0.011, 0.01], ["Bill", 0.007, 0.007, { along: 0.65 }]], end: [0.002, 0.003] },
    { color: BILL, rings: [["Jaw", 0.008, 0.005]], end: [0.002, 0.002] },
    { color: EYE, rings: [["Eye", 0.007, 0.007]], end: [0.004, 0.004] },
    {
      color: WHITE,
      rings: [
        ["Tail1", 0.03, 0.015],
        ["Tail1", 0.052, 0.009, { along: 0.6 }],
      ],
      end: [0.062, 0.005],
    },
    // The wing: three stiff sheets behind the bones, grey above, white below and black at the tip.
    ...feathers("Arm", 0, GREY, [[-0.06, 0.045, 0.014, -0.025], [0.6, 0.055, 0.011, -0.038], [1.06, 0.064, 0.01, -0.045]]),
    ...feathers("Fore", 1, GREY, [[-0.06, 0.064, 0.01, -0.045], [0.6, 0.062, 0.009, -0.045], [1.06, 0.056, 0.007, -0.04]]),
    ...feathers("Hand", 2, GREY, [[-0.04, 0.056, 0.007, -0.04], [0.5, 0.042, 0.005, -0.025]], PALE),
    {
      color: TIP,
      across: CHORD,
      rings: [
        ["Hand", 0.043, 0.0055, { along: 0.48, ahead: -0.026 }],
        ["Hand", 0.026, 0.004, { along: 0.8, ahead: -0.014 }],
        ["Hand", 0.006, 0.002, { along: 1.04, ahead: -0.01 }],
      ],
    },
    // The leading edge that the muscles fill: white at the shoulder, grey further out.
    { color: WHITE, rings: [on("Arm", 0, -0.05, 0.022, 0.022), on("Arm", 0, 1, 0.017, 0.017)] },
    { color: GREY, rings: [on("Fore", 1, 0, 0.013, 0.012), on("Fore", 1, 1, 0.01, 0.009)] },
    { color: GREY, rings: [on("Hand", 2, 0, 0.01, 0.009), on("Hand", 2, 0.45, 0.004, 0.004)] },
    {
      color: WHITE,
      rings: [
        ["Thigh", 0.022, 0.028],
        ["Shin", 0.016, 0.02],
        ["Shin", 0.008, 0.009, { along: 0.55 }],
      ],
    },
    {
      color: LEG,
      rings: [
        ["Shin", 0.006, 0.006, { along: 0.45 }],
        ["Foot", 0.006, 0.006],
        ["Toes", 0.007, 0.007],
      ],
    },
    toe(0.028),
    toe(0),
    toe(-0.022),
  ],
});
