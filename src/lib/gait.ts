import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import { Foot, Pose, smooth, turned } from "./pose.ts";
import type { Rig } from "./rig.ts";

const mod1 = (t: number) => ((t % 1) + 1) % 1;

/**
 * One cycle of a stepping foot: it lands at 0, stays on the ground until
 * `planted`, then swings forward. `reach` is half of the fore-aft travel (m),
 * `lift` the height (m), `push` the heel lift when kicking off, `tuck` the fold
 * while swinging and `drag` how far the toes hang. `follow` is the share of the
 * ground's speed the foot has as it lifts and lands: 1 lands without a jolt but
 * swings further out at both ends.
 */
export function stride(
  t: number,
  reach: number,
  planted: number,
  lift: number,
  push = 0.75,
  tuck = 0.6,
  drag = 0.9,
  follow = 0.6,
): Foot {
  t = mod1(t);
  if (t < planted) {
    const u = t / planted;
    const rise = smooth((u - 0.5) / 0.5) ** 1.3;
    const settle = 1 - smooth(u / 0.2);
    return new Foot(reach * (1 - 2 * u), 0, push * rise - 0.14 * settle, 0);
  }
  const u = (t - planted) / (1 - planted);
  const groundSpeed = (-2 * reach * (1 - planted)) / planted;
  const h00 = 2 * u ** 3 - 3 * u ** 2 + 1;
  const h10 = u ** 3 - 2 * u ** 2 + u;
  const h01 = -2 * u ** 3 + 3 * u ** 2;
  const h11 = u ** 3 - u ** 2;
  const ahead = h00 * -reach + h10 * groundSpeed * follow + h01 * reach + h11 * groundSpeed * follow;
  const high = lift * Math.sin(Math.PI * u) ** 1.4 * (1.15 - 0.3 * u);
  const heel = push * (1 - smooth(u / 0.45)) + tuck * Math.sin(Math.PI * u) ** 2 - 0.14 * smooth((u - 0.6) / 0.4);
  const toes =
    drag * Math.sin(Math.PI * Math.min(1, u / 0.85)) ** 1.2 * (1 - 0.6 * u) -
    0.22 * smooth((u - 0.6) / 0.25) * (1 - smooth((u - 0.9) / 0.1));
  return new Foot(ahead, high, heel, toes);
}

/** Distance moved forward in one cycle by a gait whose foot is planted for `planted`. */
export function strideLength(reach: number, planted: number): number {
  return (2 * reach) / planted;
}

export interface Leg {
  /** The foot the leg was solved for. */
  foot: Foot;
  /** See `Pose.loose`. */
  loose: number;
  /** From the hip to the ankle it was solved for (m). */
  way: Vector3;
  /** The longest the leg gets from hip to ankle (m). */
  reach: number;
}

export interface Solved {
  /** Rotation of every bone relative to its parent. */
  turns: Map<string, Quaternion>;
  /** Offset of the root bone from its rest position. */
  shift: Vector3;
  /** How far the worst leg could not reach its foot (m). */
  short: number;
  /** The stepping legs, keyed like `Pose.feet`. */
  legs: Record<string, Leg>;
  /** The turn each bone of a stepping leg takes when the leg is let loose. */
  free: Map<string, Quaternion>;
}

function basis(way: Vector3, side: Vector3): Matrix4 {
  const x = way.clone().normalize();
  const z = side.clone().addScaledVector(x, -side.dot(x)).normalize();
  return new Matrix4().makeBasis(x, z.clone().cross(x), z);
}

/** The side the knee points to; a leg that is straight at rest bends forward. */
function kneeBend(rest: Vector3, thigh: Vector3): Vector3 {
  const off = (v: Vector3) => v.addScaledVector(rest, -v.dot(rest));
  const bend = off(thigh);
  return (bend.lengthSq() < 1e-12 ? off(new Vector3(0, 0, 1)) : bend).normalize();
}

/**
 * Puts a skeleton together. `local(name, parent)` gives the turn of a bone
 * (`parent` is the world rotation of its parent). The stepping legs are then
 * solved for `feet`, and take their own `local` turns as far as they are `loose`.
 */
export function build(
  rig: Rig,
  shift: Vector3,
  feet: Record<string, Foot>,
  loose: Record<string, number>,
  local: (name: string, parent?: Quaternion) => Quaternion,
): Solved {
  const world = new Map<string, Quaternion>();
  const at = new Map<string, Vector3>();
  const turns = new Map<string, Quaternion>();
  const free = new Map<string, Quaternion>();
  const legs: Record<string, Leg> = {};
  let short = 0;

  const offset = (name: string) => {
    const b = rig.bones.get(name)!;
    return b.head.clone().sub(rig.bones.get(b.parent!)!.head);
  };
  const place = (name: string) => {
    const b = rig.bones.get(name)!;
    const p = b.parent!;
    return offset(name).applyQuaternion(world.get(p)!).add(at.get(p)!);
  };
  const put = (name: string, turn: Quaternion) => {
    const b = rig.bones.get(name)!;
    turns.set(name, turn);
    if (b.parent) {
      world.set(name, world.get(b.parent)!.clone().multiply(turn));
      at.set(name, place(name));
    } else {
      world.set(name, turn.clone());
      at.set(name, b.head.clone().add(shift));
    }
  };
  const own = (name: string) => {
    const parent = rig.bones.get(name)!.parent;
    return local(name, parent ? world.get(parent) : undefined);
  };

  const leg = (names: string[]) => {
    const [thigh, shin, heel, ...toes] = names as [string, string, string, ...string[]];
    const parent = rig.bones.get(thigh)!.parent!;
    const hip0 = rig.bones.get(thigh)!.head;
    const knee0 = rig.bones.get(shin)!.head;
    const ankle0 = rig.bones.get(heel)!.head;
    const ball0 = toes.length ? rig.bones.get(toes[0]!)!.head : rig.bones.get(heel)!.tail;
    const sign = thigh.endsWith("L") ? 1 : -1;
    const foot = feet[thigh] ?? new Foot();
    const ball = ball0.clone().add(new Vector3(foot.out * sign, foot.high, foot.ahead));
    const hip = place(thigh);
    const turn = turned(foot.heel, foot.yaw * sign);
    const ankle = ankle0.clone().sub(ball0).applyQuaternion(turn).add(ball);
    const a = hip0.distanceTo(knee0);
    const b = knee0.distanceTo(ankle0);
    const way = ankle.clone().sub(hip);
    const reach = (a + b) * 0.998;
    const slack = loose[thigh] ?? 0;
    legs[thigh] = { foot, loose: slack, way: way.clone(), reach };
    if (!slack) short = Math.max(short, way.length() - reach);
    const d = Math.max(Math.abs(a - b) * 1.02, Math.min(way.length(), reach));
    way.normalize();
    const rest = ankle0.clone().sub(hip0).normalize();
    const bend = kneeBend(rest, knee0.clone().sub(hip0));
    const parentYaw = new Euler().setFromQuaternion(world.get(parent)!, "YZX").y;
    const flat = bend.clone().applyQuaternion(turned(0, parentYaw * 0.6 + foot.yaw * sign * 0.5));
    flat.addScaledVector(way, -flat.dot(way)).normalize();
    const run = (a * a + d * d - b * b) / (2 * d);
    const knee = hip.clone().addScaledVector(way, run).addScaledVector(flat, Math.sqrt(Math.max(0, a * a - run * run)));
    const end = hip.clone().addScaledVector(way, d);
    const side0 = rest.clone().cross(bend);
    const side = way.clone().cross(flat);
    const spin = (to: Vector3, from: Vector3) =>
      new Quaternion().setFromRotationMatrix(basis(to, side).multiply(basis(from, side0).transpose()));
    world.set(thigh, spin(knee.clone().sub(hip), knee0.clone().sub(hip0)));
    world.set(shin, spin(end.clone().sub(knee), ankle0.clone().sub(knee0)));
    world.set(heel, turn);
    for (const name of toes) world.set(name, turned(foot.toes, foot.yaw * sign));
    const solved = names.map((name, i) =>
      world.get(i ? names[i - 1]! : parent)!.clone().invert().multiply(world.get(name)!),
    );
    names.forEach((name, i) => {
      const turn = own(name);
      free.set(name, turn);
      put(name, slack ? solved[i]!.slerp(turn, slack) : solved[i]!);
    });
  };

  const stepping = rig.limbs.filter((l) => l.steps);
  const legBones = new Set(stepping.flatMap((l) => l.bones));
  const later: string[] = [];
  for (const name of rig.bones.keys()) {
    const parent = rig.bones.get(name)!.parent;
    if (legBones.has(name) || (parent && (legBones.has(parent) || later.includes(parent)))) {
      if (!legBones.has(name)) later.push(name);
      continue;
    }
    put(name, own(name));
  }
  for (const limb of stepping) leg(limb.bones);
  for (const name of later) put(name, own(name));

  return { turns, shift, short, legs, free };
}

export function solve(rig: Rig, pose: Pose): Solved {
  const turn = (name: string) => turned(...(pose.turn[name] ?? [0, 0, 0]));
  return build(rig, new Vector3(...pose.move), pose.feet, pose.loose, (name, parent) => {
    if (name !== rig.headName || !pose.gaze || !parent) return turn(name);
    const [pitch, yaw, roll, hold] = pose.gaze;
    return turn(name).slerp(parent.clone().invert().multiply(turned(pitch, yaw, roll)), hold);
  });
}

/** Solves the pose and writes it into the bones of the rig. */
export function apply(rig: Rig, pose: Pose): Solved {
  const solved = solve(rig, pose);
  for (const [name, node] of rig.nodes) node.quaternion.copy(solved.turns.get(name)!);
  rig.root.position.copy(rig.bones.get(rig.rootName)!.head).add(solved.shift);
  return solved;
}
