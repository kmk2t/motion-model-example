import { defineCreature } from "../../lib/motion.ts";

const SKIN = "#d9a57e";
const SHIRT = "#4f7fa8";
const TROUSERS = "#4a4f63";
const SHOES = "#6b4a3a";

export default defineCreature({
  name: { ja: "人間", en: "Human" },
  rig: {
    spine: [
      ["Hips", [0, 0.95, 0]],
      ["Spine1", [0, 1.1, 0]],
      ["Chest", [0, 1.28, 0]],
      ["Neck1", [0, 1.47, 0]],
      ["Head", [0, 1.55, 0]],
      [null, [0, 1.7, 0]],
    ],
    // Short bones that place extra rings of the skin and never turn, but for the seat; the heel marks where the foot rolls.
    extra: [
      { name: "Pelvis", parent: "Hips", from: [0, 0.86, 0], to: [0, 0.95, 0] },
      { name: "SeatL", parent: "Hips", from: [0.09, 0.9, 0], to: [0.09, 0.899, 0] },
      { name: "SeatR", parent: "Hips", from: [-0.09, 0.9, 0], to: [-0.09, 0.899, 0] },
      { name: "Shoulders", parent: "Chest", from: [0, 1.41, -0.005], to: [0, 1.47, 0] },
      { name: "Jaw", parent: "Head", from: [0, 1.5, 0.03], to: [0, 1.555, 0.022] },
      { name: "HeadMid", parent: "Head", from: [0, 1.555, 0.022], to: [0, 1.625, 0.012] },
      { name: "HeadTop", parent: "Head", from: [0, 1.625, 0.012], to: [0, 1.68, 0.004] },
      { name: "Crown", parent: "Head", from: [0, 1.68, 0.004], to: [0, 1.705, 0] },
      { name: "HeelL", parent: "FootL", from: [0.09, 0.04, -0.04], to: [0.09, 0, -0.0675] },
      { name: "HeelR", parent: "FootR", from: [-0.09, 0.04, -0.04], to: [-0.09, 0, -0.0675] },
      { name: "FingersL", parent: "HandL", from: [0.21, 0.77, 0.0156], to: [0.21, 0.725, 0.0181] },
      { name: "FingersR", parent: "HandR", from: [-0.21, 0.77, 0.0156], to: [-0.21, 0.725, 0.0181] },
      { name: "TipsL", parent: "FingersL", from: [0.21, 0.725, 0.0181], to: [0.21, 0.69, 0.02] },
      { name: "TipsR", parent: "FingersR", from: [-0.21, 0.725, 0.0181], to: [-0.21, 0.69, 0.02] },
      { name: "ThumbL", parent: "HandL", from: [0.21, 0.845, 0.018], to: [0.21, 0.785, 0.022] },
      { name: "ThumbR", parent: "HandR", from: [-0.21, 0.845, 0.018], to: [-0.21, 0.785, 0.022] },
    ],
    limbs: [
      {
        bones: ["Thigh", "Shin", "Foot", "Toes"],
        joints: [
          [0.09, 0.9, 0],
          [0.09, 0.48, 0.01],
          [0.09, 0.08, -0.03],
          [0.09, 0.02, 0.12],
          [0.09, 0.02, 0.2],
        ],
        parent: "Hips",
        steps: true,
      },
      {
        bones: ["Arm", "Fore", "Hand"],
        joints: [
          [0.19, 1.42, 0],
          [0.21, 1.13, -0.01],
          [0.21, 0.87, 0.01],
          [0.21, 0.69, 0.02],
        ],
        parent: "Chest",
        steps: false,
      },
    ],
  },
  skin: [
    {
      color: TROUSERS,
      rings: [
        ["Pelvis", 0.135, 0.095],
        ["Hips", 0.16, 0.108],
      ],
    },
    {
      color: SHIRT,
      rings: [
        ["Hips", 0.163, 0.111],
        ["Spine1", 0.135, 0.095],
        ["Chest", 0.158, 0.115],
        ["Shoulders", 0.165, 0.09],
        ["Neck1", 0.065, 0.062],
      ],
    },
    {
      color: SKIN,
      rings: [
        ["Neck1", 0.052, 0.056],
        ["Head", 0.05, 0.056],
      ],
    },
    {
      color: SKIN,
      rings: [
        ["Jaw", 0.05, 0.062],
        ["HeadMid", 0.074, 0.09],
        ["HeadTop", 0.08, 0.1],
        ["Crown", 0.062, 0.078],
      ],
      end: [0.022, 0.028],
    },
    {
      color: TROUSERS,
      rings: [
        ["Thigh", 0.088, 0.095],
        ["Shin", 0.06, 0.063],
        ["Foot", 0.044, 0.048],
      ],
    },
    {
      // Inside the hips and the thigh when standing; turned with the thigh of someone who sits, it fills the fold.
      color: TROUSERS,
      rings: [
        ["Seat", 0.04, 0.04, { along: 0.25, up: 0.085, ahead: 0.03 }],
        ["Seat", 0.066, 0.06, { along: 0.25, up: 0.06, out: -0.014, ahead: 0.02 }],
        ["Seat", 0.068, 0.076, { along: 0.25, up: 0.01, out: -0.012 }],
        ["Seat", 0.06, 0.07, { along: 0.25, up: -0.038 }],
      ],
    },
    {
      color: SHOES,
      rings: [
        ["Heel", 0.04, 0.04],
        ["Toes", 0.05, 0.024],
      ],
      end: [0.04, 0.017],
    },
    {
      color: SHIRT,
      rings: [
        ["Arm", 0.055, 0.058],
        ["Fore", 0.04, 0.042],
      ],
    },
    {
      color: SKIN,
      rings: [
        ["Fore", 0.036, 0.038],
        ["Hand", 0.026, 0.03],
      ],
    },
    {
      color: SKIN,
      rings: [
        ["Hand", 0.02, 0.036],
        ["Fingers", 0.0167, 0.0327],
        ["Tips", 0.0152, 0.0312],
      ],
      end: [0.014, 0.03],
    },
    {
      color: SKIN,
      rings: [["Thumb", 0.011, 0.011]],
      end: [0.007, 0.007],
    },
  ],
});
