import { defineCreature } from "../../lib/motion.ts";
import type { ExtraSpec, LimbSpec, Point } from "../../lib/rig.ts";
import type { TubeSpec } from "../../lib/skin.ts";

const BODY = "#4a3628";
const ABDOMEN = "#6b4a32";
const STRIPE = "#d8a457";
const LEG = "#2f231b";
const FANG = "#a8342a";
const EYE = "#0a0908";

const sides = [["L", 1], ["R", -1]] as const;

const mirrored = (name: string, parent: string, from: Point, to: Point): ExtraSpec[] =>
  sides.map(([side, s]) => ({
    name: name + side,
    parent,
    from: [from[0] * s, from[1], from[2]],
    to: [to[0] * s, to[1], to[2]],
  }));

/** Pairs are numbered from the front. */
const leg = (pair: number, joints: Point[]): LimbSpec => ({
  bones: [`Femur${pair}`, `Tibia${pair}`, `Tarsus${pair}`],
  joints,
  parent: "Chest",
  steps: true,
});

const legSkin = (pair: number): TubeSpec => ({
  color: LEG,
  rings: [
    [`Femur${pair}`, 0.009, 0.009],
    [`Femur${pair}`, 0.0085, 0.0085, { along: 0.75 }],
    [`Tibia${pair}`, 0.0075, 0.0075],
    [`Tarsus${pair}`, 0.0045, 0.0045],
  ],
  end: [0.0025, 0.0025],
});

export default defineCreature({
  name: { ja: "クモ", en: "Spider" },
  rig: {
    spine: [
      ["Hips", [0, 0.06, -0.022]],
      ["Chest", [0, 0.06, 0.004]],
      ["Head", [0, 0.064, 0.03]],
      [null, [0, 0.058, 0.055]],
    ],
    tail: [
      ["Abdomen1", [0, 0.064, -0.036]],
      ["Abdomen2", [0, 0.084, -0.085]],
      [null, [0, 0.07, -0.135]],
    ],
    extra: [
      ...mirrored("Fang", "Head", [0.011, 0.056, 0.052], [0.012, 0.03, 0.058]),
      ...mirrored("Palp", "Head", [0.022, 0.054, 0.045], [0.036, 0.03, 0.082]),
      ...mirrored("Eye", "Head", [0.009, 0.072, 0.045], [0.012, 0.075, 0.057]),
    ],
    limbs: [
      leg(1, [
        [0.022, 0.06, 0.028],
        [0.07, 0.13, 0.082],
        [0.108, 0.042, 0.132],
        [0.124, 0.004, 0.168],
      ]),
      leg(2, [
        [0.026, 0.06, 0.012],
        [0.096, 0.124, 0.036],
        [0.148, 0.042, 0.054],
        [0.176, 0.004, 0.07],
      ]),
      leg(3, [
        [0.026, 0.06, -0.004],
        [0.094, 0.12, -0.028],
        [0.142, 0.042, -0.052],
        [0.168, 0.004, -0.07],
      ]),
      leg(4, [
        [0.022, 0.06, -0.018],
        [0.064, 0.128, -0.075],
        [0.094, 0.042, -0.134],
        [0.11, 0.004, -0.176],
      ]),
    ],
  },
  skin: [
    {
      color: BODY,
      rings: [
        ["Hips", 0.012, 0.01, { ahead: -0.008 }],
        ["Hips", 0.028, 0.018],
        ["Chest", 0.034, 0.024],
        ["Head", 0.027, 0.022],
        ["Head", 0.016, 0.014, { along: 1 }],
      ],
    },
    {
      color: ABDOMEN,
      rings: [
        ["Abdomen1", 0.012, 0.012],
        ["Abdomen1", 0.042, 0.036, { along: 0.5 }],
        ["Abdomen2", 0.05, 0.043],
        ["Abdomen2", 0.032, 0.028, { along: 0.65 }],
      ],
      end: [0.006, 0.006],
    },
    {
      color: STRIPE,
      rings: [
        ["Abdomen1", 0.006, 0.004, { along: 0.45, up: 0.033 }],
        ["Abdomen2", 0.015, 0.006, { up: 0.04 }],
        ["Abdomen2", 0.004, 0.003, { along: 0.75, up: 0.022 }],
      ],
    },
    { color: FANG, rings: [["Fang", 0.008, 0.008]], end: [0.002, 0.002] },
    { color: LEG, rings: [["Palp", 0.006, 0.006], ["Palp", 0.007, 0.007, { along: 0.75 }]], end: [0.004, 0.004] },
    { color: EYE, rings: [["Eye", 0.008, 0.008]], end: [0.005, 0.005] },
    legSkin(1),
    legSkin(2),
    legSkin(3),
    legSkin(4),
  ],
});
