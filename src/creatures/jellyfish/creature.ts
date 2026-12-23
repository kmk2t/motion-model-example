import { defineCreature } from "../../lib/motion.ts";
import type { Point } from "../../lib/rig.ts";
import type { TubeSpec } from "../../lib/skin.ts";
import { angleOf, ARMS, bellBones, bellRings, ORAL_ARMS, oralBones, RIM_HEIGHT, tentacleBones } from "./shape.ts";

const BELL = "#bcaae6";
const CORE = "#e886ad";
const TENTACLE = "#ddd2f3";

const HEAD: Point = [0, RIM_HEIGHT + 0.07, 0];

const bell = (i: number): TubeSpec => ({
  color: BELL,
  across: [Math.cos(angleOf(i)), 0, -Math.sin(angleOf(i))],
  rings: bellRings(i, HEAD),
});

const tentacle = (i: number): TubeSpec => ({
  color: TENTACLE,
  rings: [
    [`Tentacle${i}a`, 0.007, 0.007],
    [`Tentacle${i}b`, 0.006, 0.006],
    [`Tentacle${i}c`, 0.005, 0.005],
    [`Tentacle${i}c`, 0.002, 0.002, { along: 1 }],
  ],
});

/** A frilled ribbon hanging from the mouth; wide enough to show below the rim. */
const oral = (i: number): TubeSpec => {
  const angle = (2 * Math.PI * i) / ORAL_ARMS;
  return {
    color: CORE,
    across: [Math.cos(angle), 0, -Math.sin(angle)],
    rings: [
      [`Oral${i}a`, 0.02, 0.012],
      [`Oral${i}a`, 0.03, 0.012, { along: 0.6 }],
      [`Oral${i}b`, 0.026, 0.01, { along: 0.2 }],
      [`Oral${i}b`, 0.008, 0.005, { along: 1 }],
    ],
  };
};

export default defineCreature({
  name: { ja: "クラゲ", en: "Jellyfish" },
  rig: {
    spine: [
      ["Body", [0, RIM_HEIGHT, 0]],
      ["Head", HEAD],
      [null, [0, RIM_HEIGHT + 0.135, 0]],
    ],
    extra: [...bellBones, ...tentacleBones, ...oralBones],
  },
  skin: [
    ...Array.from({ length: ARMS }, (_, i) => bell(i)),
    ...Array.from({ length: ARMS }, (_, i) => tentacle(i)),
    ...Array.from({ length: ORAL_ARMS }, (_, i) => oral(i)),
    {
      // The stomach and the stalk of the mouth the oral arms hang from.
      color: CORE,
      rings: [
        ["Body", 0.03, 0.03, { up: -0.01 }],
        ["Body", 0.05, 0.05, { up: 0.05 }],
        ["Head", 0.03, 0.03, { up: 0.025 }],
      ],
    },
  ],
});
