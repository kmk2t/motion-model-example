import { flow, Pose } from "../../lib/pose.ts";
import type { Rig } from "../../lib/rig.ts";
import { LINK, LINKS } from "./creature.ts";

/** The bones behind the neck, in order. */
export const TAIL = Array.from({ length: LINKS }, (_, i) => "Tail" + (i + 1));

/**
 * Gives every bone a heading in the plane of the ground: `heading(z)` is the
 * turn of the body (rad, positive to the left) at `z` metres along it at rest.
 */
export function bend(pose: Pose, rig: Rig, heading: (z: number) => number): void {
  const at = (name: string) => {
    const { head, tail } = rig.bones.get(name)!;
    return heading((head.z + tail.z) / 2);
  };
  let before = at(rig.rootName);
  pose.add(rig.rootName, 0, before);
  for (const name of TAIL) {
    const here = at(name);
    pose.add(name, 0, here - before);
    before = here;
  }
}

/** How many bones behind the neck leave the ground when it rears up. */
const RISING = 12;

/**
 * The slope of the body (rad, positive when the front end is higher) at a
 * distance behind the neck (m).
 */
export type Slope = (behind: number) => number;

const slopeOf =
  (keys: readonly (readonly [number, number])[]): Slope =>
  (behind) =>
    flow(behind, keys);

export const S_SHAPE = slopeOf([[0, 0.15], [0.04, 0.5], [0.12, 1.1], [0.2, 1.42], [0.28, 1.25], [0.36, 0.75], [0.43, 0.25], [RISING * LINK, 0]]);
export const STRUCK = slopeOf([[0, 0], [0.08, 0.06], [0.16, 0.2], [0.26, 0.62], [0.34, 0.92], [0.42, 0.5], [RISING * LINK, 0]]);

/**
 * Lifts the front of the body off the ground along `slope`. The head stays
 * level.
 */
export function rear(rig: Rig, slope: Slope): Pose {
  const p = new Pose();
  const neck = rig.bones.get(rig.rootName)!.head.z;
  const slopes = Array.from({ length: RISING }, (_, i) => slope((i + 0.5) * LINK));
  let ahead = neck - RISING * LINK;
  let up = 0;
  for (const s of slopes) {
    ahead += LINK * Math.cos(s);
    up += LINK * Math.sin(s);
  }
  p.move = [0, up, ahead - neck];
  let before = slope(0);
  p.add(rig.rootName, -before);
  p.add("Head", before);
  [...slopes, 0].forEach((s, i) => {
    p.add(TAIL[i]!, before - s);
    before = s;
  });
  return p;
}

/** Where the part that lies on the ground begins: one bone behind the rising ones. */
const GROUND = 0.32 - (RISING + 1) * LINK;

/** The rest of the body laid in a wide S that props the raised front. */
export function brace(pose: Pose, rig: Rig, w: number, sway = 0): void {
  bend(pose, rig, (z) => {
    const behind = GROUND - z;
    if (behind < 0) return 0;
    return w * 1.15 * Math.sin((2 * Math.PI * behind) / 0.52 + sway * Math.min(1, behind / 0.3)) * Math.min(1, behind / 0.06);
  });
}
