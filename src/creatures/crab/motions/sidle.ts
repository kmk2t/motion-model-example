import { CylinderGeometry, IcosahedronGeometry, type Mesh } from "three";
import { stride, strideLength } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { smooth, wave } from "../../../lib/pose.ts";
import { prop, solid } from "../../../lib/prop.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { facing, PAIRS, posed, raised, restAims, type Side, SIDES } from "../parts.ts";

const REACH = 0.32;
const PLANTED = 0.58;
const LIFT = { L: 0.4, R: 0.52 } as const;
const STRIDE = strideLength(REACH * createRig(creature.rig).leg, PLANTED);
const STRIDES = 2;
const TRAVEL = STRIDES * STRIDE;
/** How much of a stride a print stays once the foot has left it. */
const FADING = 0.14;

const landsAt = (pair: number, side: Side) => 0.5 * ((pair + (side === "L" ? 0 : 1)) % 2) + 0.05 * pair;

const wrapped = (x: number, length: number) => ((x % length) + length) % length;

/** Along the way (m): where a print waits unseen, as the camera makes room for hidden things too. */
const INSIDE_THE_FRAME = 0;

const prints = (): Mesh[] =>
  Array.from({ length: PAIRS.length * SIDES.length }, () => solid(new CylinderGeometry(0.0062, 0.0062, 0.0008, 8), "#8f7448"));

/** [in front of the face, along the way at the start] (m) of a stone and a shell. */
const PASSED = [[0.135, 0.25 * TRAVEL], [0.118, -0.25 * TRAVEL]] as const;
const passed = (): Mesh[] => [
  solid(new IcosahedronGeometry(0.014, 0).scale(1, 0.75, 1.25).translate(0, 0.007, 0), "#6f7d88"),
  solid(new CylinderGeometry(0.002, 0.011, 0.012, 6).translate(0, 0.006, 0), "#c9795f"),
];

export default defineMotion({
  name: { ja: "横歩き", en: "Sidle" },
  seconds: 0.6 * STRIDES,
  loop: true,
  travel: TRAVEL,
  pose(t, rig) {
    const leg = rig.leg;
    const step = STRIDES * t;
    const p = posed(rig, {
      big: { aims: raised(restAims(rig, "Big"), -0.06 + 0.05 * wave(step, 0.2, 2)), open: 0.08 },
      small: { aims: raised(restAims(rig, "Small"), 0.2 + 0.07 * wave(step, 0.25, 2)), open: 0.1 },
      up: leg * (0.02 + 0.045 * wave(step, 0.05, 2)),
      pitch: 0.02 * wave(step, 0.2, 2),
      roll: 0.13 + 0.05 * wave(step, 0.1),
      eyes: (sign) => [0.08 * wave(step, 0.15, 2), 0.12 + 0.05 * sign * wave(step, 0.3)],
      step: (pair, side) => stride(step - landsAt(pair, side), REACH * leg, PLANTED, LIFT[side] * leg, 0, 0, 0),
    });

    const trail = prop(rig, "prints", p, 1, prints);
    trail?.children.forEach((print, k) => {
      const pair = PAIRS[Math.floor(k / SIDES.length)]!;
      const [side] = SIDES[k % SIDES.length]!;
      const age = wrapped(step - landsAt(pair, side), 1);
      const at = facing(rig, rig.bones.get("Tarsus" + pair + side)!.tail);
      const seen = age < PLANTED + FADING;
      print.position.set(at.x, 0.0006, seen ? at.z + REACH * leg - STRIDE * age : INSIDE_THE_FRAME);
      print.scale.setScalar(seen ? Math.max(0.001, 1 - smooth((age - PLANTED) / FADING)) : 0.001);
    });
    const things = prop(rig, "passed", p, 1, passed);
    things?.children.forEach((thing, i) => {
      const [ahead, start] = PASSED[i]!;
      const along = wrapped(start - TRAVEL * t + TRAVEL / 2, TRAVEL);
      thing.position.set(ahead, 0, along - TRAVEL / 2);
      thing.scale.setScalar(Math.max(0.001, smooth(along / 0.02) * smooth((TRAVEL - along) / 0.02)));
    });
    return p;
  },
});
