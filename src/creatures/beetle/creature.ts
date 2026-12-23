import { defineCreature } from "../../lib/motion.ts";
import type { ExtraSpec, LimbSpec, Point } from "../../lib/rig.ts";
import type { TubeSpec } from "../../lib/skin.ts";

const SHELL = "#7a3420";
const THORAX = "#5a2718";
const DARK = "#2c1810";
const BELLY = "#4a2a1a";
const EYE = "#0c0806";

const sides = [["L", 1], ["R", -1]] as const;

const mirrored = (name: string, parent: string, from: Point, to: Point): ExtraSpec[] =>
  sides.map(([side, s]) => ({
    name: name + side,
    parent: parent.endsWith("*") ? parent.slice(0, -1) + side : parent,
    from: [from[0] * s, from[1], from[2]],
    to: [to[0] * s, to[1], to[2]],
  }));

const leg = (pair: "F" | "M" | "H", parent: string, joints: Point[]): LimbSpec => ({
  bones: ["Femur" + pair, "Tibia" + pair, "Tarsus" + pair],
  joints,
  parent,
  steps: true,
});

const legSkin = (pair: string): TubeSpec => ({
  color: DARK,
  rings: [
    ["Femur" + pair, 0.011, 0.011],
    ["Femur" + pair, 0.013, 0.012, { along: 0.55 }],
    ["Tibia" + pair, 0.008, 0.008],
    ["Tibia" + pair, 0.0105, 0.008, { along: 0.8 }],
    ["Tarsus" + pair, 0.0055, 0.0055],
  ],
  end: [0.003, 0.003],
});

export default defineCreature({
  name: { ja: "カブトムシ", en: "Rhinoceros beetle" },
  rig: {
    spine: [
      ["Hips", [0, 0.055, -0.025]],
      ["Chest", [0, 0.06, 0.02]],
      ["Head", [0, 0.052, 0.07]],
      [null, [0, 0.046, 0.098]],
    ],
    extra: [
      { name: "Horn1", parent: "Head", from: [0, 0.054, 0.09], to: [0, 0.078, 0.14] },
      { name: "Horn2", parent: "Horn1", from: [0, 0.078, 0.14], to: [0, 0.118, 0.158] },
      ...mirrored("Fork", "Horn2", [0, 0.116, 0.157], [0.022, 0.138, 0.152]),
      { name: "Prong", parent: "Chest", from: [0, 0.092, 0.042], to: [0, 0.108, 0.078] },
      ...mirrored("Eye", "Head", [0.018, 0.056, 0.08], [0.028, 0.058, 0.084]),
      ...mirrored("Feeler", "Head", [0.012, 0.05, 0.092], [0.038, 0.058, 0.11]),
      ...mirrored("Club", "Feeler*", [0.038, 0.058, 0.11], [0.05, 0.048, 0.122]),
    ],
    limbs: [
      leg("F", "Chest", [
        [0.026, 0.045, 0.045],
        [0.082, 0.068, 0.07],
        [0.108, 0.018, 0.088],
        [0.134, 0.004, 0.108],
      ]),
      leg("M", "Chest", [
        [0.03, 0.043, 0.008],
        [0.09, 0.07, 0.008],
        [0.118, 0.018, 0],
        [0.152, 0.004, -0.004],
      ]),
      leg("H", "Hips", [
        [0.03, 0.043, -0.028],
        [0.08, 0.072, -0.07],
        [0.098, 0.02, -0.116],
        [0.118, 0.004, -0.152],
      ]),
    ],
  },
  skin: [
    ...[1, -1].map((s): TubeSpec => ({
      color: SHELL,
      rings: [
        ["Hips", 0.008, 0.008, { out: 0.012 * s, ahead: -0.115, up: 0.004 }],
        ["Hips", 0.026, 0.026, { out: 0.026 * s, ahead: -0.085, up: 0.012 }],
        ["Hips", 0.032, 0.033, { out: 0.031 * s, ahead: -0.042, up: 0.017 }],
        ["Hips", 0.029, 0.031, { out: 0.029 * s, ahead: 0, up: 0.018 }],
        ["Hips", 0.02, 0.022, { out: 0.022 * s, ahead: 0.028, up: 0.015 }],
      ],
    })),
    {
      color: BELLY,
      rings: [
        ["Hips", 0.012, 0.008, { ahead: -0.108, up: -0.008 }],
        ["Hips", 0.046, 0.022, { ahead: -0.055, up: -0.008 }],
        ["Hips", 0.04, 0.022, { up: -0.01 }],
        ["Chest", 0.03, 0.018, { up: -0.014 }],
      ],
    },
    {
      color: THORAX,
      rings: [
        ["Chest", 0.042, 0.026, { ahead: -0.006, up: 0.004 }],
        ["Chest", 0.05, 0.036, { ahead: 0.012, up: 0.008 }],
        ["Chest", 0.04, 0.028, { ahead: 0.034, up: 0.004 }],
        ["Chest", 0.024, 0.016, { ahead: 0.05 }],
      ],
    },
    { color: DARK, rings: [["Head", 0.022, 0.018], ["Head", 0.022, 0.016, { along: 0.5 }]], end: [0.009, 0.006] },
    { color: DARK, rings: [["Horn1", 0.012, 0.01], ["Horn2", 0.008, 0.008]], end: [0.006, 0.006] },
    { color: DARK, rings: [["Fork", 0.006, 0.006]], end: [0.0015, 0.0015] },
    { color: DARK, rings: [["Prong", 0.012, 0.01]], end: [0.003, 0.003] },
    { color: EYE, rings: [["Eye", 0.009, 0.009]], end: [0.006, 0.006] },
    { color: DARK, rings: [["Feeler", 0.0028, 0.0028]], end: [0.0022, 0.0022] },
    { color: SHELL, rings: [["Club", 0.003, 0.003], ["Club", 0.006, 0.004, { along: 0.6 }]], end: [0.003, 0.002] },
    legSkin("F"),
    legSkin("M"),
    legSkin("H"),
  ],
});
