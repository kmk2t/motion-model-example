import { defineCreature } from "../../lib/motion.ts";
import type { Chain, ExtraSpec } from "../../lib/rig.ts";
import type { Ring, TubeSpec } from "../../lib/skin.ts";

const SKIN = "#5d7a3a";
const SADDLE = "#465c2a";
const BELLY = "#d8cf8e";
const EYE = "#e3b32c";
const PUPIL = "#14110c";

/** Height of the middle of the lying body. */
const Y = 0.036;
/** The back of the neck, where the body is put together from. */
const NECK = 0.32;
/** Length of each bone behind it. */
export const LINK = 0.04;
export const LINKS = 30;

const TAIL: Chain = [
  ...Array.from({ length: LINKS }, (_, i) => ["Tail" + (i + 1), [0, Y, NECK - LINK * i]] as const),
  [null, [0, Y - 0.028, NECK - LINK * LINKS]],
];

const GIRTH = [
  [0.025, 0.023],
  [0.027, 0.026],
  [0.031, 0.029],
  [0.036, 0.033],
  [0.04, 0.035],
  [0.041, 0.035],
  [0.041, 0.035],
  [0.04, 0.034],
  [0.037, 0.032],
  [0.033, 0.029],
  [0.029, 0.025],
  [0.024, 0.021],
  [0.019, 0.017],
  [0.014, 0.013],
  [0.009, 0.008],
  [0.003, 0.003],
] as const;

type Shape = (w: number, h: number) => readonly [w: number, h: number, up: number];

function girth(i: number): [number, number] {
  const at = (i * LINK) / 0.08;
  const k = Math.min(GIRTH.length - 2, Math.floor(at));
  const [a, b] = [GIRTH[k]!, GIRTH[k + 1]!];
  return [a[0] + (b[0] - a[0]) * (at - k), a[1] + (b[1] - a[1]) * (at - k)];
}

const drop = (i: number) => (girth(i)[1] - GIRTH[4][1]) * Math.min(1, i / 5);

function ring(i: number, shape: Shape): Ring {
  const [w, h, up] = shape(...girth(i));
  const last = i === LINKS;
  return ["Tail" + (last ? LINKS : i + 1), w, h, { along: last ? 1 : 0, up: up + drop(i) }];
}

const rings = (from: number, to: number, shape: Shape): Ring[] =>
  Array.from({ length: to - from + 1 }, (_, k) => ring(to - k, shape));

const saddle = (i: number): TubeSpec => ({
  color: SADDLE,
  rings: [0, 1, 2].map((k) => ring(i + k, (w, h) => [w * (k === 1 ? 0.74 : 0.42), 0.3 * h, 0.76 * h])),
});

const eyes = (side: "L" | "R", sign: number): ExtraSpec[] => [
  { name: "Eye" + side, parent: "Head", from: [0.022 * sign, Y + 0.018, 0.438], to: [0.033 * sign, Y + 0.019, 0.44] },
  { name: "Pupil" + side, parent: "Head", from: [0.03 * sign, Y + 0.019, 0.44], to: [0.035 * sign, Y + 0.019, 0.4405] },
];

// The root is the neck, so the head rides steadily on it and the whole body
// trails behind as one chain.
export default defineCreature({
  name: { ja: "ヘビ", en: "Snake" },
  rig: {
    spine: [
      ["Neck", [0, Y, NECK]],
      ["Head", [0, Y + 0.002, 0.4]],
      [null, [0, Y - 0.002, 0.49]],
    ],
    tail: TAIL,
    extra: [{ name: "Jaw", parent: "Head", from: [0, Y - 0.012, 0.405], to: [0, Y - 0.016, 0.475] }, ...eyes("L", 1), ...eyes("R", -1)],
  },
  skin: [
    { color: SKIN, rings: [...rings(0, LINKS, (w, h) => [w, h, 0]), ["Head", 0.025, 0.022]] },
    {
      color: SKIN,
      rings: [
        ["Head", 0.025, 0.022],
        ["Head", 0.042, 0.024, { along: 0.25, up: 0.003 }],
        ["Head", 0.031, 0.019, { along: 0.65, up: 0.002 }],
      ],
      end: [0.012, 0.009],
    },
    {
      color: BELLY,
      rings: [
        ["Jaw", 0.029, 0.01],
        ["Jaw", 0.023, 0.008, { along: 0.6 }],
      ],
      end: [0.009, 0.004],
    },
    // The paler underside, which shows along the flank and when the front rears up.
    { color: BELLY, rings: [...rings(0, LINKS - 2, (w, h) => [0.74 * w, 0.4 * h, -0.62 * h]), ["Head", 0.018, 0.008, { up: -0.015 }]] },
    ...[2, 5, 8, 11, 14, 17, 20, 23].map(saddle),
    { color: EYE, rings: [["Eye", 0.008, 0.008]], end: [0.005, 0.005] },
    { color: PUPIL, rings: [["Pupil", 0.0025, 0.006]], end: [0.0015, 0.004] },
  ],
});
