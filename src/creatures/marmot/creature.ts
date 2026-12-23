import { defineCreature } from "../../lib/motion.ts";
import type { ExtraSpec, Point } from "../../lib/rig.ts";

const BODY = "#9b7a50";
const HEAD = "#6d5941";
const MUZZLE = "#cdb994";
const LEG = "#8a6b46";
const DARK = "#362a20";
const EYE = "#120d0a";

const pair = (name: string, from: Point, to: Point): ExtraSpec[] =>
  ([["L", 1], ["R", -1]] as const).map(([side, sign]) => ({
    name: name + side,
    parent: "Head",
    from: [from[0] * sign, from[1], from[2]],
    to: [to[0] * sign, to[1], to[2]],
  }));

// Points are [left, up, forward] in metres.
export default defineCreature({
  name: { ja: "マーモット", en: "Marmot" },
  rig: {
    spine: [
      ["Hips", [0, 0.122, -0.15]],
      ["Spine1", [0, 0.142, -0.075]],
      ["Spine2", [0, 0.146, 0]],
      ["Chest", [0, 0.142, 0.075]],
      ["Neck1", [0, 0.158, 0.145]],
      ["Head", [0, 0.18, 0.195]],
      [null, [0, 0.166, 0.284]],
    ],
    tail: [
      ["Tail1", [0, 0.118, -0.205]],
      ["Tail2", [0, 0.1, -0.255]],
      ["Tail3", [0, 0.08, -0.305]],
      [null, [0, 0.064, -0.36]],
    ],
    extra: [
      { name: "Snout", parent: "Head", from: [0, 0.174, 0.246], to: [0, 0.167, 0.28] },
      { name: "Nose", parent: "Snout", from: [0, 0.18, 0.276], to: [0, 0.179, 0.288] },
      { name: "Jaw", parent: "Head", from: [0, 0.15, 0.215], to: [0, 0.148, 0.268] },
      ...pair("Ear", [0.044, 0.212, 0.2], [0.056, 0.226, 0.196]),
      ...pair("Eye", [0.042, 0.195, 0.236], [0.05, 0.198, 0.24]),
    ],
    limbs: [
      {
        bones: ["Thigh", "Shin", "Foot"],
        joints: [
          [0.06, 0.122, -0.13],
          [0.09, 0.085, -0.065],
          [0.085, 0.028, -0.135],
          [0.092, 0.009, -0.065],
        ],
        parent: "Hips",
        steps: true,
      },
      {
        bones: ["Arm", "Fore", "Hand"],
        joints: [
          [0.052, 0.125, 0.11],
          [0.074, 0.07, 0.068],
          [0.07, 0.026, 0.115],
          [0.072, 0.008, 0.152],
        ],
        parent: "Chest",
        steps: true,
      },
    ],
  },
  skin: [
    {
      color: BODY,
      rings: [
        ["Tail1", 0.045, 0.045],
        ["Hips", 0.088, 0.086],
        ["Spine1", 0.11, 0.103],
        ["Spine2", 0.102, 0.099],
        ["Chest", 0.088, 0.09],
        ["Neck1", 0.068, 0.07],
        // Ends inside the head, so the neck stays closed when it bends.
        ["Head", 0.036, 0.03, { up: -0.022, ahead: -0.02 }],
      ],
    },
    {
      color: HEAD,
      rings: [
        ["Neck1", 0.065, 0.067],
        // Far enough along the bone to turn with the head alone, so the ears stay on.
        ["Head", 0.062, 0.055, { along: 0.25, ahead: -0.012 }],
        ["Snout", 0.045, 0.037],
      ],
    },
    { color: MUZZLE, rings: [["Snout", 0.045, 0.037]], end: [0.03, 0.024] },
    { color: DARK, rings: [["Nose", 0.013, 0.01]], end: [0.009, 0.007] },
    { color: MUZZLE, rings: [["Jaw", 0.036, 0.014]], end: [0.022, 0.009] },
    { color: HEAD, rings: [["Ear", 0.02, 0.01]], end: [0.012, 0.005] },
    { color: EYE, rings: [["Eye", 0.009, 0.009]], end: [0.005, 0.005] },
    {
      color: BODY,
      rings: [
        ["Hips", 0.04, 0.04],
        ["Tail1", 0.036, 0.034],
        ["Tail2", 0.037, 0.034],
        ["Tail3", 0.034, 0.031],
      ],
    },
    { color: DARK, rings: [["Tail3", 0.034, 0.031]], end: [0.014, 0.012] },
    {
      color: LEG,
      rings: [
        ["Thigh", 0.05, 0.066],
        ["Shin", 0.034, 0.042],
        ["Foot", 0.019, 0.018],
      ],
    },
    { color: DARK, rings: [["Foot", 0.02, 0.016]], end: [0.024, 0.008] },
    {
      color: LEG,
      rings: [
        ["Arm", 0.034, 0.042],
        ["Fore", 0.024, 0.027],
        ["Hand", 0.017, 0.015],
      ],
    },
    { color: DARK, rings: [["Hand", 0.019, 0.014]], end: [0.021, 0.007] },
  ],
});
