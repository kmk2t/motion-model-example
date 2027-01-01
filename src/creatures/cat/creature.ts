import { defineCreature } from "../../lib/motion.ts";
import type { Chain, ExtraSpec, Point } from "../../lib/rig.ts";
import type { TubeSpec } from "../../lib/skin.ts";

const COAT = "#d68a3c";
const BACK = "#a65f27";
const PALE = "#f2e4cc";
const PINK = "#d98f86";
const EYE = "#6c8f2a";
const PUPIL = "#15120f";

const ear = (side: "L" | "R", sign: number): ExtraSpec => ({
  name: "Ear" + side,
  parent: "Head",
  from: [0.03 * sign, 0.362, 0.205],
  to: [0.052 * sign, 0.418, 0.2],
});

const eyes = (side: "L" | "R", sign: number): ExtraSpec[] => [
  { name: "Eye" + side, parent: "Head", from: [0.024 * sign, 0.338, 0.24], to: [0.028 * sign, 0.338, 0.256] },
  { name: "Pupil" + side, parent: "Head", from: [0.0265 * sign, 0.338, 0.25], to: [0.029 * sign, 0.338, 0.2595] },
];

/** The shoulder blade, which shows over the back while the fore leg carries weight. */
const blade = (side: "L" | "R", sign: number): ExtraSpec => ({
  name: "Blade" + side,
  parent: "Chest",
  from: [0.012 * sign, 0.25, 0.085],
  to: [0.034 * sign, 0.29, 0.075],
});

const paw = (bone: string): TubeSpec => ({ color: PALE, rings: [[bone, 0.022, 0.015]], end: [0.02, 0.009] });

const SPINE: Chain = [
  ["Hips", [0, 0.255, -0.13]],
  ["Spine1", [0, 0.26, -0.065]],
  ["Spine2", [0, 0.255, 0.0]],
  ["Chest", [0, 0.245, 0.065]],
  ["Neck1", [0, 0.265, 0.13]],
  ["Neck2", [0, 0.295, 0.165]],
  ["Head", [0, 0.325, 0.19]],
  [null, [0, 0.31, 0.285]],
];
const TAIL: Chain = [
  ["Tail1", [0, 0.27, -0.165]],
  ["Tail2", [0, 0.27, -0.225]],
  ["Tail3", [0, 0.285, -0.283]],
  ["Tail4", [0, 0.317, -0.333]],
  ["Tail5", [0, 0.365, -0.364]],
  ["Tail6", [0, 0.42, -0.37]],
  [null, [0, 0.47, -0.352]],
];

// Fur that stands on end. At rest every tuft lies inside the body, and its own
// bone is a mere point at a joint that is there anyway.
export const MANE = ["Hips", "Spine1", "Spine2", "Chest", "Neck1"];
export const BRUSH = ["Tail2", "Tail3", "Tail4", "Tail5", "Tail6"];
/** How far the bones of the mane turn to raise it (rad). */
export const RAISED = 1.15;
const tuft = (prefix: string, parent: string, [x, y, z]: Point): ExtraSpec => ({
  name: prefix + parent,
  parent,
  from: [x, y, z],
  to: [x, y, z - 0.001],
});
const jointOf = (chain: Chain, name: string) => chain.find(([n]) => n === name)![1];
const nextTo = (bone: string): Point => SPINE[SPINE.findIndex(([n]) => n === bone) + 1]![1];

/** A row of tufts over a bone of the spine, given as it stands when raised and turned down around the next joint. */
const mane = (bone: string): TubeSpec[] => {
  const [, y, z] = nextTo(bone);
  const back = jointOf(SPINE, bone);
  const lain = (high: number, ahead: number) => ({
    along: 0.25,
    up: high * Math.cos(RAISED) + ahead * Math.sin(RAISED),
    ahead: ahead * Math.cos(RAISED) - high * Math.sin(RAISED),
  });
  return [0.15, 0.5, 0.85].map((way, i) => {
    const ahead = (back[2] - z) * way;
    const top = (bone === "Neck1" ? 0.322 : 0.316) - y;
    const out = [0.007, -0.008, 0.002][i]!;
    return {
      color: BACK,
      rings: [
        ["Fur" + bone, 0.021, 0.014, { ...lain(top - 0.018, ahead + 0.012), out }],
        ["Fur" + bone, 0.002, 0.001, { ...lain(top + 0.024, ahead - 0.01), out: 1.5 * out }],
      ],
    };
  });
};

/** A double tuft through the tail: turned across, it shows on both sides. */
const brush = (bone: string): TubeSpec[] => {
  const i = TAIL.findIndex(([n]) => n === bone);
  const [[, y0, z0], [, y1, z1]] = [TAIL[i - 1]![1], TAIL[i + 1]![1]];
  const length = Math.hypot(y1 - y0, z1 - z0);
  const [up, ahead] = [(y1 - y0) / length, (z1 - z0) / length];
  const long = bone === "Tail6" ? 0.039 : 0.045;
  const ring = (prefix: string, at: number, size: number) =>
    [prefix + bone, size, size, { along: 0.25, up: up * at, ahead: ahead * at }] as const;
  return ["Fur", "Side"].map((prefix) => ({
    color: BACK,
    rings: [ring(prefix, -long, 0.002), ring(prefix, -0.32 * long, 0.0116), ring(prefix, 0.32 * long, 0.0116), ring(prefix, long, 0.002)],
  }));
};

export default defineCreature({
  name: { ja: "猫", en: "Cat" },
  rig: {
    spine: SPINE,
    tail: TAIL,
    extra: [
      { name: "Rump", parent: "Hips", from: [0, 0.25, -0.175], to: [0, 0.25, -0.19] },
      { name: "Muzzle", parent: "Head", from: [0, 0.31, 0.235], to: [0, 0.308, 0.268] },
      { name: "Nose", parent: "Head", from: [0, 0.317, 0.263], to: [0, 0.315, 0.272] },
      { name: "Jaw", parent: "Head", from: [0, 0.295, 0.215], to: [0, 0.29, 0.258] },
      ear("L", 1),
      ear("R", -1),
      ...eyes("L", 1),
      ...eyes("R", -1),
      blade("L", 1),
      blade("R", -1),
      ...MANE.map((bone) => tuft("Fur", bone, nextTo(bone))),
      ...BRUSH.flatMap((bone) => ["Fur", "Side"].map((prefix) => tuft(prefix, bone, jointOf(TAIL, bone)))),
    ],
    limbs: [
      {
        bones: ["Thigh", "Shin", "Foot", "Toes"],
        joints: [
          [0.035, 0.248, -0.13],
          [0.048, 0.158, -0.08],
          [0.044, 0.075, -0.165],
          [0.044, 0.014, -0.138],
          [0.044, 0.008, -0.108],
        ],
        parent: "Hips",
        steps: true,
      },
      {
        bones: ["Arm", "Fore", "Hand", "Fingers"],
        joints: [
          [0.034, 0.235, 0.09],
          [0.046, 0.14, 0.055],
          [0.042, 0.048, 0.088],
          [0.042, 0.014, 0.1],
          [0.042, 0.008, 0.128],
        ],
        parent: "Chest",
        steps: true,
      },
    ],
  },
  skin: [
    {
      color: COAT,
      rings: [
        ["Rump", 0.035, 0.038],
        ["Hips", 0.058, 0.058],
        ["Spine1", 0.054, 0.057],
        ["Spine2", 0.056, 0.064],
        ["Chest", 0.058, 0.074],
        ["Neck1", 0.043, 0.054],
        ["Neck2", 0.036, 0.04],
        ["Head", 0.036, 0.038],
      ],
    },
    {
      color: COAT,
      rings: [
        ["Head", 0.038, 0.038],
        ["Head", 0.055, 0.047, { along: 0.3 }],
        ["Head", 0.046, 0.038, { along: 0.55 }],
      ],
      end: [0.012, 0.01],
    },
    { color: PALE, rings: [["Muzzle", 0.027, 0.02]], end: [0.017, 0.013] },
    { color: PINK, rings: [["Nose", 0.008, 0.005]], end: [0.004, 0.003] },
    { color: PALE, rings: [["Jaw", 0.022, 0.009]], end: [0.012, 0.005] },
    { color: EYE, rings: [["Eye", 0.011, 0.01]], end: [0.007, 0.007] },
    { color: PUPIL, rings: [["Pupil", 0.0028, 0.0075]], end: [0.0015, 0.0045] },
    { color: BACK, rings: [["Ear", 0.025, 0.017]], end: [0.002, 0.003] },
    { color: COAT, rings: [["Blade", 0.016, 0.02]], end: [0.01, 0.012] },
    {
      color: BACK,
      rings: [
        ["Tail1", 0.022, 0.022],
        ["Tail2", 0.019, 0.019],
        ["Tail3", 0.018, 0.018],
        ["Tail4", 0.018, 0.018],
        ["Tail5", 0.017, 0.017],
        ["Tail6", 0.016, 0.016],
      ],
      end: [0.009, 0.009],
    },
    {
      color: COAT,
      rings: [
        ["Thigh", 0.027, 0.04, { along: -0.12, out: 0.01 }],
        ["Thigh", 0.031, 0.05, { along: 0.3, out: 0.012 }],
        ["Thigh", 0.028, 0.042, { along: 0.65, out: 0.006 }],
        ["Shin", 0.024, 0.032],
        ["Shin", 0.019, 0.023, { along: 0.5 }],
        ["Foot", 0.016, 0.018],
        ["Toes", 0.019, 0.015],
      ],
    },
    paw("Toes"),
    {
      color: COAT,
      rings: [
        ["Arm", 0.025, 0.043],
        ["Fore", 0.022, 0.028],
        ["Hand", 0.017, 0.018],
        ["Fingers", 0.019, 0.015],
      ],
    },
    paw("Fingers"),
    ...MANE.flatMap(mane),
    ...BRUSH.flatMap(brush),
  ],
});
