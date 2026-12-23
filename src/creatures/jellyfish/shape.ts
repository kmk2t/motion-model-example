import { Euler, Quaternion, Vector3 } from "three";
import type { Pose } from "../../lib/pose.ts";
import type { ExtraSpec, Point } from "../../lib/rig.ts";
import type { Ring } from "../../lib/skin.ts";

/** Gores of the bell, each with a tentacle on its rim. */
export const ARMS = 8;
export const ORAL_ARMS = 4;
export const RIM_HEIGHT = 0.75;

/** The outline of the bell from the crown to the rim, turned in at the edge: [out, up]. */
const PROFILE = [[0, 0.14], [0.062, 0.128], [0.112, 0.094], [0.143, 0.048], [0.152, 0], [0.144, -0.022]] as const;
/** Where the two bones of a gore start and end, as indexes into the outline (the first starts just off the crown). */
const UPPER_FROM: readonly [number, number] = [0.03, 0.136];
const FOLD_AT = 2;
const RIM_AT = 4;
const TENTACLE_OUT = 0.146;
const TENTACLE_JOINT_HEIGHTS = [0, -0.12, -0.24, -0.36] as const;
const ORAL_JOINTS = [[0.028, 0.03], [0.036, -0.12], [0.03, -0.28]] as const;
const PARTS = ["a", "b", "c"] as const;

export const angleOf = (i: number) => (2 * Math.PI * (i + 0.5)) / ARMS;
const oralAngleOf = (i: number) => (2 * Math.PI * i) / ORAL_ARMS;

const around = (angle: number, out: number, up: number): Point => [out * Math.sin(angle), RIM_HEIGHT + up, out * Math.cos(angle)];
const at = (i: number, out: number, up: number) => around(angleOf(i), out, up);

export const bellBones: ExtraSpec[] = Array.from({ length: ARMS }, (_, i) => [
  { name: `Bell${i}a`, parent: "Body", from: at(i, ...UPPER_FROM), to: at(i, ...PROFILE[FOLD_AT]) },
  { name: `Bell${i}b`, parent: `Bell${i}a`, from: at(i, ...PROFILE[FOLD_AT]), to: at(i, ...PROFILE[RIM_AT]) },
]).flat();

export const tentacleBones: ExtraSpec[] = Array.from({ length: ARMS }, (_, i) =>
  PARTS.map((part, k) => ({
    name: `Tentacle${i}${part}`,
    parent: k ? `Tentacle${i}${PARTS[k - 1]}` : `Bell${i}b`,
    from: at(i, TENTACLE_OUT, TENTACLE_JOINT_HEIGHTS[k]!),
    to: at(i, TENTACLE_OUT, TENTACLE_JOINT_HEIGHTS[k + 1]!),
  })),
).flat();

export const oralBones: ExtraSpec[] = Array.from({ length: ORAL_ARMS }, (_, i) =>
  [0, 1].map((k) => ({
    name: `Oral${i}${PARTS[k]}`,
    parent: k ? `Oral${i}a` : "Body",
    from: around(oralAngleOf(i), ORAL_JOINTS[k]![0], ORAL_JOINTS[k]![1]),
    to: around(oralAngleOf(i), ORAL_JOINTS[k + 1]![0], ORAL_JOINTS[k + 1]![1]),
  })),
).flat();

// A ring of the skin has eight corners. Seen from above a gore fills an eighth
// of the circle, so its four outer corners are put on the circle of the bell:
// two on the borders to the neighbours (which makes the gores meet without a
// gap) and two between. The bell then has 24 sides, not 8.
const HALF_GORE = Math.PI / ARMS;
const CORNER = [Math.cos(Math.PI / 8), Math.sin(Math.PI / 8)] as const;
const WIDTH = Math.sin(HALF_GORE) / CORNER[0];
const INNER_CORNER = Math.asin(CORNER[1] * WIDTH);
const BULGE = (Math.cos(INNER_CORNER) - Math.cos(HALF_GORE)) / (CORNER[0] - CORNER[1]);
const POINT = 0.004;

/** The rings of gore `i`: the crown moves with the body, the rest with the two bones of the gore. */
export function bellRings(i: number, crown: Point): Ring[] {
  const bones = [bellBones[2 * i]!, bellBones[2 * i + 1]!];
  const held = [null, [0, 0.3], [1, 0], [1, 0.5], [1, 1], [1, 1]] as const;
  return PROFILE.map(([out, up], j): Ring => {
    const hold = held[j];
    if (!hold) return ["Head", POINT, POINT, { up: RIM_HEIGHT + up - POINT - crown[1] }];
    const [a, b] = [PROFILE[j - 1]!, PROFILE[Math.min(PROFILE.length - 1, j + 1)]!];
    const slant = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [normalOut, normalUp] = [(a[1] - b[1]) / slant, (b[0] - a[0]) / slant];
    const thick = (BULGE * out) / normalOut;
    const middle = at(i, out * (Math.cos(HALF_GORE) - CORNER[1] * BULGE), up - CORNER[0] * thick * normalUp);
    const bone = bones[hold[0]]!;
    const along = hold[1];
    const from = bone.from.map((v, k) => v + (bone.to[k]! - v) * along);
    return [bone.name, WIDTH * out, thick, { along, out: middle[0] - from[0]!, up: middle[1] - from[1]!, ahead: middle[2] - from[2]! }];
  });
}

const X = new Vector3(1, 0, 0);

function put(p: Pose, name: string, q: Quaternion): void {
  const e = new Euler().setFromQuaternion(q, "YXZ");
  p.add(name, e.x, e.y, -e.z);
}

/** How far a part of something that hangs trails back, and how far it swings in towards the middle (rad). */
export interface Hang {
  back: number;
  inward: number;
}

/** What the body does at one moment. */
export interface Beat {
  /** Lean of the whole animal; positive tips the crown forward. */
  lean: number;
  /** How far the upper and the lower half of the bell have folded in (rad). */
  upper: number;
  lower: number;
  /** One of the three parts of tentacle `i`. */
  tentacle(i: number, part: number): Hang;
  /** One of the two parts of oral arm `i`. */
  oral(i: number, part: number): Hang;
}

export function beat(p: Pose, { lean, upper, lower, tentacle, oral }: Beat): void {
  p.add("Body", lean);
  const body = new Quaternion().setFromAxisAngle(X, lean);
  const hang = (names: string[], angle: number, parent: Quaternion, each: (part: number) => Hang) => {
    const foldAxis = new Vector3(Math.cos(angle), 0, -Math.sin(angle));
    names.forEach((name, part) => {
      const { back, inward } = each(part);
      const aim = new Quaternion().setFromAxisAngle(X, back).multiply(new Quaternion().setFromAxisAngle(foldAxis, inward));
      put(p, name, parent.clone().invert().multiply(aim));
      parent = aim;
    });
  };
  for (let i = 0; i < ARMS; i++) {
    const foldAxis = new Vector3(Math.cos(angleOf(i)), 0, -Math.sin(angleOf(i)));
    const fold = (angle: number) => new Quaternion().setFromAxisAngle(foldAxis, angle);
    put(p, `Bell${i}a`, fold(upper));
    put(p, `Bell${i}b`, fold(lower));
    hang(PARTS.map((part) => `Tentacle${i}${part}`), angleOf(i), body.clone().multiply(fold(upper + lower)), (part) => tentacle(i, part));
  }
  for (let i = 0; i < ORAL_ARMS; i++) {
    hang([`Oral${i}a`, `Oral${i}b`], oralAngleOf(i), body.clone(), (part) => oral(i, part));
  }
}
