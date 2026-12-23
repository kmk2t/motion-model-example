import { defineCreature } from "../../lib/motion.ts";
import type { ExtraSpec, Point } from "../../lib/rig.ts";
import type { Ring, TubeSpec } from "../../lib/skin.ts";

const COAT = "#c08a52";
const BACK = "#8f6038";
const PALE = "#ecdcc0";
const DARK = "#2e221b";

// Head parts are placed from the back of the skull: [left, up, forward].
const HEAD = [0, 0.63, 0.38] as const;
const HEAD_SIZE = 1.2;
const head = (left: number, up: number, forward: number): Point => [
  left * HEAD_SIZE,
  HEAD[1] + up * HEAD_SIZE,
  HEAD[2] + forward * HEAD_SIZE,
];
const headRing = (bone: string, width: number, height: number): Ring => [bone, width * HEAD_SIZE, height * HEAD_SIZE];
const headEnd = (width: number, height: number) => [width * HEAD_SIZE, height * HEAD_SIZE] as const;

// A drop ear: it hangs from the top of the skull and folds outwards.
const earBones = (side: "L" | "R", sign: number): ExtraSpec[] => [
  { name: "Ear" + side, parent: "Head", from: head(0.05 * sign, 0.065, 0.04), to: head(0.092 * sign, 0.035, 0.035) },
  { name: "EarTip" + side, parent: "Ear" + side, from: head(0.092 * sign, 0.035, 0.035), to: head(0.1 * sign, -0.05, 0.06) },
];

const eyeBone = (side: "L" | "R", sign: number): ExtraSpec => ({
  name: "Eye" + side,
  parent: "Head",
  from: head(0.042 * sign, 0.036, 0.105),
  to: head(0.052 * sign, 0.034, 0.128),
});

const paw = (bone: string): TubeSpec => ({ color: PALE, rings: [[bone, 0.036, 0.024]], end: [0.032, 0.013] });

// Points are [left, up, forward] in metres. The spine runs through the middle
// of the trunk, so the rings of the body are centred on it.
export default defineCreature({
  name: { ja: "犬", en: "Dog" },
  rig: {
    spine: [
      ["Hips", [0, 0.47, -0.27]],
      ["Spine1", [0, 0.46, -0.13]],
      ["Spine2", [0, 0.44, 0.0]],
      ["Chest", [0, 0.42, 0.13]],
      ["Neck1", [0, 0.47, 0.27]],
      ["Neck2", [0, 0.55, 0.33]],
      ["Head", HEAD],
      [null, head(0, -0.03, 0.225)],
    ],
    tail: [
      ["Tail1", [0, 0.52, -0.33]],
      ["Tail2", [0, 0.58, -0.41]],
      ["Tail3", [0, 0.66, -0.45]],
      ["Tail4", [0, 0.74, -0.44]],
      [null, [0, 0.8, -0.4]],
    ],
    extra: [
      { name: "Rump", parent: "Hips", from: [0, 0.46, -0.36], to: [0, 0.46, -0.38] },
      { name: "Skull", parent: "Head", from: head(0, 0.015, 0.055), to: head(0, -0.005, 0.12) },
      { name: "Snout", parent: "Head", from: head(0, -0.012, 0.105), to: head(0, -0.03, 0.2) },
      { name: "Nose", parent: "Head", from: head(0, -0.02, 0.19), to: head(0, -0.026, 0.218) },
      { name: "Jaw", parent: "Head", from: head(0, -0.04, 0.06), to: head(0, -0.056, 0.178) },
      ...earBones("L", 1),
      ...earBones("R", -1),
      eyeBone("L", 1),
      eyeBone("R", -1),
    ],
    limbs: [
      {
        bones: ["Thigh", "Shin", "Foot", "Toes"],
        joints: [
          [0.068, 0.47, -0.27],
          [0.085, 0.29, -0.2],
          [0.085, 0.14, -0.34],
          [0.085, 0.025, -0.3],
          [0.085, 0.0, -0.24],
        ],
        parent: "Hips",
        steps: true,
      },
      {
        bones: ["Arm", "Fore", "Hand", "Fingers"],
        joints: [
          [0.065, 0.47, 0.19],
          [0.085, 0.29, 0.11],
          [0.085, 0.09, 0.17],
          [0.085, 0.025, 0.18],
          [0.085, 0.0, 0.235],
        ],
        parent: "Chest",
        steps: true,
      },
    ],
  },
  skin: [
    // Trunk and neck: a deep chest, a belly tucked up towards the hips.
    {
      color: COAT,
      rings: [
        ["Rump", 0.055, 0.065],
        ["Hips", 0.098, 0.092],
        ["Spine1", 0.092, 0.095],
        ["Spine2", 0.102, 0.115],
        ["Chest", 0.112, 0.145],
        ["Neck1", 0.082, 0.115],
        ["Neck2", 0.066, 0.08],
        ["Head", 0.058, 0.062],
      ],
    },
    { color: COAT, rings: [headRing("Head", 0.05, 0.052), headRing("Skull", 0.074, 0.068)], end: headEnd(0.056, 0.05) },
    { color: PALE, rings: [headRing("Snout", 0.041, 0.037)], end: headEnd(0.031, 0.028) },
    { color: DARK, rings: [headRing("Nose", 0.02, 0.017)], end: headEnd(0.014, 0.012) },
    { color: PALE, rings: [headRing("Jaw", 0.034, 0.016)], end: headEnd(0.022, 0.01) },
    { color: DARK, rings: [headRing("Eye", 0.012, 0.013)], end: headEnd(0.008, 0.009) },
    { color: BACK, rings: [headRing("Ear", 0.012, 0.03), headRing("EarTip", 0.01, 0.036)], end: headEnd(0.006, 0.014) },
    {
      color: BACK,
      rings: [
        ["Tail1", 0.034, 0.036],
        ["Tail2", 0.036, 0.038],
        ["Tail3", 0.032, 0.034],
        ["Tail4", 0.025, 0.027],
      ],
      end: [0.008, 0.008],
    },
    // The legs take the colour of the trunk so the haunch and shoulder read as part of it.
    {
      color: COAT,
      rings: [
        ["Thigh", 0.05, 0.1],
        ["Shin", 0.042, 0.06],
        ["Foot", 0.029, 0.034],
        ["Toes", 0.032, 0.023],
      ],
    },
    paw("Toes"),
    {
      color: COAT,
      rings: [
        ["Arm", 0.044, 0.07],
        ["Fore", 0.04, 0.05],
        ["Hand", 0.03, 0.032],
        ["Fingers", 0.032, 0.023],
      ],
    },
    paw("Fingers"),
  ],
});
