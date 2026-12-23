import { defineCreature } from "../../lib/motion.ts";
import type { ExtraSpec } from "../../lib/rig.ts";
import type { TubeSpec } from "../../lib/skin.ts";
import { armBones, armSpecs, AZIMUTHS, RADII } from "./shape.ts";

const SKIN = "#c2563f";
const LIGHT_SKIN = "#cc6248";
const MANTLE = "#b04a37";
const FUNNEL = "#d9866c";
const FUNNEL_INSIDE = "#5a2418";
const EYE = "#f0d060";
const PUPIL = "#181008";

const sides = [["L", 1], ["R", -1]] as const;

const parts: ExtraSpec[] = [
  { name: "Mantle1", parent: "Body", from: [0, 0.15, -0.025], to: [0, 0.205, -0.12] },
  { name: "Mantle2", parent: "Mantle1", from: [0, 0.205, -0.12], to: [0, 0.225, -0.22] },
  ...sides.map(([side, s]): ExtraSpec => ({ name: "Side" + side, parent: "Mantle1", from: [0.018 * s, 0.16, -0.04], to: [0.03 * s, 0.215, -0.19] })),
  { name: "Siphon", parent: "Body", from: [0.05, 0.123, -0.037], to: [0.088, 0.104, -0.012] },
  ...sides.map(([side, s]): ExtraSpec => ({ name: "Eye" + side, parent: "Head", from: [0.038 * s, 0.19, 0.018], to: [0.062 * s, 0.2, 0.024] })),
  ...sides.map(([side, s]): ExtraSpec => ({ name: "Pupil" + side, parent: "Head", from: [0.06 * s, 0.199, 0.024], to: [0.069 * s, 0.203, 0.026] })),
];

const arm = (i: number): TubeSpec => {
  const names = armBones(i);
  return {
    color: i % 2 ? SKIN : LIGHT_SKIN,
    across: [Math.cos(AZIMUTHS[i]!), 0, -Math.sin(AZIMUTHS[i]!)],
    rings: [
      ...names.map((name, k) => [name, RADII[k]!, RADII[k]!] as const),
      [names.at(-1)!, RADII.at(-1)!, RADII.at(-1)!, { along: 1 }],
    ],
  };
};

export default defineCreature({
  name: { ja: "タコ", en: "Octopus" },
  rig: {
    spine: [
      ["Body", [0, 0.11, 0]],
      ["Head", [0, 0.14, 0.005]],
      [null, [0, 0.21, 0.02]],
    ],
    extra: [...parts, ...armSpecs],
  },
  skin: [
    ...AZIMUTHS.map((_, i) => arm(i)),
    {
      color: SKIN,
      rings: [
        ["Body", 0.07, 0.07, { up: -0.01 }],
        ["Body", 0.078, 0.078, { up: 0.015 }],
        ["Head", 0.058, 0.055, { up: 0.015 }],
        ["Head", 0.042, 0.042, { up: 0.045 }],
        ["Head", 0.018, 0.018, { up: 0.07 }],
      ],
    },
    {
      color: MANTLE,
      rings: [
        ["Mantle1", 0.035, 0.035, { along: -0.1 }],
        ["Mantle1", 0.062, 0.062, { along: 0.55 }],
        ["Mantle2", 0.078, 0.074, { along: 0.25 }],
        ["Mantle2", 0.062, 0.06, { along: 0.8 }],
        ["Mantle2", 0.024, 0.024, { along: 1.2 }],
      ],
    },
    {
      color: MANTLE,
      rings: [
        ["Side", 0.02, 0.026],
        ["Side", 0.046, 0.055, { along: 0.45 }],
        ["Side", 0.05, 0.056, { along: 0.75 }],
        ["Side", 0.015, 0.018, { along: 1.05 }],
      ],
    },
    { color: FUNNEL, rings: [["Siphon", 0.024, 0.02], ["Siphon", 0.021, 0.018, { along: 0.6 }]], end: [0.014, 0.012] },
    { color: FUNNEL_INSIDE, rings: [["Siphon", 0.01, 0.009, { along: 0.85 }], ["Siphon", 0.01, 0.009, { along: 1.08 }]] },
    { color: EYE, rings: [["Eye", 0.022, 0.022]], end: [0.014, 0.014] },
    { color: PUPIL, rings: [["Pupil", 0.014, 0.005]], end: [0.008, 0.003] },
  ],
});
