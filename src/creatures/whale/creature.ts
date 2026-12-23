import { defineCreature } from "../../lib/motion.ts";
import type { Ring } from "../../lib/skin.ts";

const BODY = "#44546a";
const BELLY = "#cfd6dc";
const FIN = "#38465a";
const MOUTH = "#1d2530";
const EYE = "#0e1014";
const DEPTH_CLEARANCE = 12;
const Y = DEPTH_CLEARANCE;

/** [bone, how far along it, half width, half height] from the snout to the flukes. */
const TRUNK = [
  ["Head", 1, 0.38, 0.24],
  ["Head", 0.88, 0.82, 0.52],
  ["Head", 0.6, 1.12, 0.88],
  ["Head", 0.3, 1.3, 1.16],
  ["Head", 0, 1.42, 1.38],
  ["Chest", 0, 1.58, 1.6],
  ["Body", 0, 1.55, 1.62],
  ["Tail1", 0, 1.3, 1.4],
  ["Tail2", 0, 0.9, 1.05],
  ["Tail3", 0, 0.52, 0.72],
  ["Tail4", 0, 0.28, 0.46],
  ["Tail5", 0, 0.2, 0.26],
  ["Tail5", 0.7, 0.14, 0.08],
] as const;

const body: Ring[] = TRUNK.map(([bone, along, w, h]) => [bone, w, h, { along }]);

/** The pale underside: a little wider than the trunk, so it shows from the flank down. */
const belly: Ring[] = TRUNK.slice(1, 10).map(([bone, along, w, h], i, all) => {
  const end = i === 0 || i === all.length - 1 ? 0.55 : 1;
  return [bone, 1.03 * w * end, (0.52 * h + 0.04) * end, { along, up: -0.5 * h }];
});

/** A dark slab that pokes out of the head as the line of the mouth, dropping towards the eye. */
const MOUTH_DROP = [0.06, 0.1, 0.18, 0.25, 0.31];
const mouth: Ring[] = TRUNK.slice(0, 5).map(([bone, along, w, h], i) => [
  bone,
  1.06 * w,
  0.2,
  { along, up: -MOUTH_DROP[i]! * h },
]);

export default defineCreature({
  name: { ja: "クジラ", en: "Whale" },
  rig: {
    spine: [
      ["Body", [0, Y, 0]],
      ["Chest", [0, Y, 2]],
      ["Head", [0, Y, 4]],
      [null, [0, Y - 0.4, 7]],
    ],
    tail: [
      ["Tail1", [0, Y, -1.6]],
      ["Tail2", [0, Y, -3]],
      ["Tail3", [0, Y, -4.3]],
      ["Tail4", [0, Y, -5.4]],
      ["Tail5", [0, Y, -6.3]],
      [null, [0, Y, -7]],
    ],
    extra: [
      { name: "FinL", parent: "Chest", from: [0.95, Y - 0.95, 2.9], to: [2.7, Y - 1.75, 1.7] },
      { name: "FinR", parent: "Chest", from: [-0.95, Y - 0.95, 2.9], to: [-2.7, Y - 1.75, 1.7] },
      { name: "FinTipL", parent: "FinL", from: [2.7, Y - 1.75, 1.7], to: [4.1, Y - 2.25, -0.3] },
      { name: "FinTipR", parent: "FinR", from: [-2.7, Y - 1.75, 1.7], to: [-4.1, Y - 2.25, -0.3] },
      { name: "Dorsal", parent: "Tail1", from: [0, Y + 1.1, -2], to: [0, Y + 1.65, -2.7] },
      { name: "FlukeL", parent: "Tail5", from: [0.05, Y, -6.55], to: [2.2, Y, -7.3] },
      { name: "FlukeR", parent: "Tail5", from: [-0.05, Y, -6.55], to: [-2.2, Y, -7.3] },
      { name: "EyeL", parent: "Head", from: [1.2, Y - 0.2, 4.5], to: [1.33, Y - 0.2, 4.5] },
      { name: "EyeR", parent: "Head", from: [-1.2, Y - 0.2, 4.5], to: [-1.33, Y - 0.2, 4.5] },
    ],
  },
  skin: [
    { color: BODY, rings: body },
    { color: BELLY, rings: belly },
    { color: MOUTH, rings: mouth },
    {
      color: FIN,
      across: [0, 0, 1],
      rings: [
        ["Fin", 0.36, 0.13],
        ["Fin", 0.56, 0.11, { along: 0.55 }],
        ["FinTip", 0.54, 0.09],
        ["FinTip", 0.38, 0.06, { along: 0.6 }],
        ["FinTip", 0.07, 0.02, { along: 1 }],
      ],
    },
    {
      color: FIN,
      rings: [
        ["Dorsal", 0.1, 0.5],
        ["Dorsal", 0.05, 0.25, { along: 0.55 }],
        ["Dorsal", 0.02, 0.05, { along: 1 }],
      ],
    },
    {
      color: FIN,
      across: [0, 0, 1],
      rings: [
        ["Fluke", 0.5, 0.13],
        ["Fluke", 0.62, 0.09, { along: 0.4 }],
        ["Fluke", 0.4, 0.05, { along: 0.75 }],
        ["Fluke", 0.07, 0.02, { along: 1 }],
      ],
    },
    { color: EYE, rings: [["Eye", 0.13, 0.13]], end: [0.08, 0.08] },
  ],
});
