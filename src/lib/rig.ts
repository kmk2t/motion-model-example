import { Bone, Skeleton, Vector3 } from "three";

/** [left, up, forward] in metres: the world position in the rest pose. */
export type Point = readonly [number, number, number];

/** Joints along a chain. The last entry has no name and marks the tip of the chain. */
export type Chain = readonly (readonly [string | null, Point])[];

export interface ExtraSpec {
  name: string;
  parent: string;
  from: Point;
  to: Point;
}

export interface LimbSpec {
  /** Bone names from the root of the limb outwards; "L" and "R" are appended. */
  bones: readonly string[];
  /** The left side joints: the head of each bone, then the tip (one more than `bones`). */
  joints: readonly Point[];
  parent: string;
  /** True for a leg that stands on the ground (needs at least three bones). */
  steps: boolean;
}

export interface RigSpec {
  /** From the root bone to the head. The last named bone is the head. */
  spine: Chain;
  /** From the root towards the tail tip. */
  tail?: Chain;
  extra?: readonly ExtraSpec[];
  /** Left side only; the right side is mirrored. */
  limbs?: readonly LimbSpec[];
}

export interface RigBone {
  name: string;
  parent: string | null;
  head: Vector3;
  tail: Vector3;
}

export interface Rig {
  /** Parents come before their children. */
  bones: Map<string, RigBone>;
  /** Stepping and non-stepping limbs, both sides, with full bone names. */
  limbs: { bones: string[]; steps: boolean }[];
  rootName: string;
  headName: string;
  /** Thigh plus shin of the first stepping limb, or 0 without legs. */
  leg: number;
  /** Distance from the rearmost to the frontmost joint. */
  length: number;
  root: Bone;
  nodes: Map<string, Bone>;
  skeleton: Skeleton;
}

export function createRig(spec: RigSpec): Rig {
  const bones = new Map<string, RigBone>();
  const add = (name: string, parent: string | null, head: Point, tail: Point) => {
    bones.set(name, { name, parent, head: new Vector3(...head), tail: new Vector3(...tail) });
  };

  const rootName = spec.spine[0]![0]!;
  const chain = (list: Chain, parent: string | null) => {
    for (let i = 0; i + 1 < list.length; i++) {
      const [name, head] = list[i]!;
      add(name!, parent, head, list[i + 1]![1]);
      parent = name;
    }
  };
  chain(spec.spine, null);
  chain(spec.tail ?? [], rootName);
  // An extra bone on a limb (a heel on a foot) has to come after the limbs.
  const onLimb: ExtraSpec[] = [];
  for (const e of spec.extra ?? []) {
    if (bones.has(e.parent)) add(e.name, e.parent, e.from, e.to);
    else onLimb.push(e);
  }

  const limbs: Rig["limbs"] = [];
  for (const limb of spec.limbs ?? []) {
    if (limb.steps && limb.bones.length < 3) throw new Error(`stepping limb needs 3 bones: ${limb.bones.join(",")}`);
    for (const [side, sign] of [["L", 1], ["R", -1]] as const) {
      const at = limb.joints.map(([x, y, z]): Point => [x * sign, y, z]);
      const names = limb.bones.map((b) => b + side);
      names.forEach((name, i) => add(name, i ? names[i - 1]! : limb.parent, at[i]!, at[i + 1]!));
      limbs.push({ bones: names, steps: limb.steps });
    }
  }
  for (const e of onLimb) add(e.name, e.parent, e.from, e.to);

  const nodes = new Map<string, Bone>();
  for (const b of bones.values()) {
    const node = new Bone();
    node.name = b.name;
    node.position.copy(b.head);
    if (b.parent) {
      node.position.sub(bones.get(b.parent)!.head);
      const parent = nodes.get(b.parent);
      if (!parent) throw new Error(`unknown parent ${b.parent} of ${b.name}`);
      parent.add(node);
    }
    nodes.set(b.name, node);
  }
  const root = nodes.get(rootName)!;
  root.updateMatrixWorld(true);

  const stepping = limbs.find((l) => l.steps);
  let leg = 0;
  if (stepping) {
    const [thigh, shin, heel] = stepping.bones.map((n) => bones.get(n)!);
    leg = thigh!.head.distanceTo(shin!.head) + shin!.head.distanceTo(heel!.head);
  }
  const zs = [...bones.values()].flatMap((b) => [b.head.z, b.tail.z]);

  return {
    bones,
    limbs,
    rootName,
    headName: spec.spine[spec.spine.length - 2]![0]!,
    leg,
    length: Math.max(...zs) - Math.min(...zs),
    root,
    nodes,
    skeleton: new Skeleton([...nodes.values()]),
  };
}
