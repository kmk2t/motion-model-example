import { Vector3 } from "three";
import { defineCreature } from "../../lib/motion.ts";
import { turned } from "../../lib/pose.ts";
import type { ExtraSpec, Point } from "../../lib/rig.ts";
import type { Ring } from "../../lib/skin.ts";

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

/** The turn of the bone of a lid that closes the eye [pitch, yaw], for the left one. */
export const SHUT = [-0.45, 0.72] as const;
const SKULL: Point = [0, 0.18, 0.195];
const EYE_AT: Point = [0.042, 0.195, 0.236];
const OUT = new Vector3(0.85, 0.32, 0.42).normalize();
const FORWARD = new Vector3(-0.44, 0, 0.9).normalize();
const UP = FORWARD.clone().cross(OUT);

/** A ring of a closed lid, `ahead`, `up` and `out` of the eye, put where it waits until the lid shuts. */
function lid(size: number, ahead: number, up: number, out: number): Ring {
  const at = new Vector3(...EYE_AT)
    .addScaledVector(FORWARD, ahead)
    .addScaledVector(UP, up)
    .addScaledVector(OUT, out)
    .sub(new Vector3(...SKULL))
    .applyQuaternion(turned(...SHUT).invert());
  return ["Lid", size, size, { along: 1, out: at.x, up: at.y, ahead: at.z }];
}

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
      ["Head", SKULL],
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
      ...pair("Eye", EYE_AT, [0.05, 0.198, 0.24]),
      ...pair("Lid", SKULL, [0, 0.18, 0.196]),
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
      // The lid, drawn back into the head while the eye is open, and the dark line of its edge.
      color: HEAD,
      rings: [lid(0.0125, 0, 0, -0.003), lid(0.0118, 0, 0, 0.0055), lid(0.0065, 0, 0, 0.0108)],
    },
    {
      color: EYE,
      rings: [lid(0.0014, 0.0115, 0.001, 0.0076), lid(0.0026, 0.0045, -0.0035, 0.0107), lid(0.0026, -0.0045, -0.0035, 0.0107), lid(0.0014, -0.0115, 0.001, 0.0076)],
    },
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
