import { Euler, Matrix4, Quaternion, SphereGeometry, Vector3 } from "three";
import { worldTurn } from "../../../lib/aim.ts";
import { solve } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose } from "../../../lib/pose.ts";
import { carried, prop, solid } from "../../../lib/prop.ts";
import type { Rig } from "../../../lib/rig.ts";
import { type Keys, path, stand } from "../body.ts";

const SECONDS = 3;
/** The ball leaves the hand, and flies for this long (s). */
const RELEASE = 1.42;
const FLIGHT = 0.5;
/** Speed of the ball as it leaves (m/s), and what pulls it down (m/s²). */
const SPEED = new Vector3(0, 1.2, 3.4);
const GRAVITY = 9.8;

/** Where the upper arm, the forearm and the hand point at a time (s): [left, up, forward]. */
type Arm = readonly (readonly [number, ...(readonly [number, number, number])[]])[];

const HANG = [[0.08, -1, 0], [0.03, -1, 0.08], [0.02, -1, 0.05]] as const;
const hang = (sign: number) => HANG.map(([x, y, z]) => [x * sign, y, z] as const);

// The throwing arm: back and down, up beside the head with the elbow leading, over the top and across the body.
const RIGHT: Arm = [
  [0, ...hang(-1)],
  [0.25, ...hang(-1)],
  [0.55, [-0.25, -0.5, 0.8], [0.15, 0.25, 0.95], [0.1, 0.3, 0.95]],
  [0.9, [-0.45, -0.35, -0.82], [-0.25, -0.15, -0.96], [-0.1, 0.2, -0.98]],
  [1.18, [-0.85, 0.15, -0.5], [-0.1, 0.9, -0.42], [0, 0.55, -0.84]],
  [1.32, [-0.8, 0.45, 0.15], [-0.15, 0.6, -0.78], [0, 0, -1]],
  [RELEASE, [-0.35, 0.55, 0.76], [-0.1, 0.72, 0.68], [0, 0.45, 0.89]],
  [1.6, [0.1, -0.35, 0.93], [0.45, -0.6, 0.66], [0.5, -0.75, 0.43]],
  [1.85, [0.25, -0.85, 0.45], [0.7, -0.7, 0.05], [0.7, -0.7, -0.1]],
  [2.2, [0.22, -0.9, 0.35], [0.6, -0.75, 0.1], [0.6, -0.78, 0]],
  [2.75, ...hang(-1)],
  [SECONDS, ...hang(-1)],
];

// The other arm points at the target, then is pulled in to turn the trunk.
const LEFT: Arm = [
  [0, ...hang(1)],
  [0.35, ...hang(1)],
  [0.95, [0.25, -0.15, 0.95], [0.05, 0, 1], [0, -0.1, 0.99]],
  [1.2, [0.15, 0, 0.99], [0, 0.1, 0.99], [0, 0, 1]],
  [1.45, [0.8, -0.55, 0.1], [-0.3, -0.35, 0.89], [-0.5, -0.2, 0.84]],
  [1.8, [0.55, -0.75, -0.35], [0.15, -0.6, 0.79], [0, -0.5, 0.87]],
  [2.2, [0.4, -0.88, -0.25], [0.1, -0.85, 0.5], [0, -0.85, 0.5]],
  [2.75, ...hang(1)],
  [SECONDS, ...hang(1)],
];

/** The turn that takes the bone along `a` with its front along `b` to `to` with its front along `front`. */
function facing(a: Vector3, b: Vector3, to: Vector3, front: Vector3): Quaternion {
  const basis = (x: Vector3, y: Vector3) => {
    const side = y.clone().addScaledVector(x, -x.dot(y)).normalize();
    return new Matrix4().makeBasis(x, side, x.clone().cross(side));
  };
  return new Quaternion().setFromRotationMatrix(basis(to, front).multiply(basis(a, b).transpose()));
}

/**
 * Points the arm where `keys` say. The upper arm twists so that the elbow stays
 * a hinge, with the forearm on the side it folds to.
 */
function arm(p: Pose, rig: Rig, side: "L" | "R", keys: Arm, s: number): void {
  const [upper, fore, hand] = [1, 2, 3].map((part) => {
    const axis = (k: 0 | 1 | 2) => path(s, keys.map((key) => [key[0], (key[part] as readonly number[])[k]!] as const));
    return new Vector3(axis(0), axis(1), axis(2)).normalize();
  }) as [Vector3, Vector3, Vector3];
  const ahead = new Vector3(0, 0, 1);
  const chest = worldTurn(rig, p, "Chest");
  const along = ["Arm", "Fore", "Hand"].map((name) => {
    const bone = rig.bones.get(name + side)!;
    return bone.tail.clone().sub(bone.head).normalize();
  }) as [Vector3, Vector3, Vector3];
  // Almost straight, the forearm says little about the twist: the front of the chest helps.
  const front = fore.clone().addScaledVector(upper, -upper.dot(fore));
  const chestFront = ahead.clone().applyQuaternion(chest);
  front.addScaledVector(chestFront.addScaledVector(upper, -upper.dot(chestFront)), 0.08);
  const world = facing(along[0], ahead, upper, front);
  const turns = [chest.clone().invert().multiply(world)];
  for (const [i, to] of [fore, hand].entries()) {
    const local = to.clone().applyQuaternion(world.clone().invert());
    turns.push(new Quaternion().setFromUnitVectors(along[i + 1]!, local));
    world.multiply(turns.at(-1)!);
  }
  ["Arm", "Fore", "Hand"].forEach((name, i) => {
    const e = new Euler().setFromQuaternion(turns[i]!, "YXZ");
    p.turn[name + side] = [e.x, e.y, -e.z];
  });
}

// The trunk turns away to wind up and snaps round to throw.
const HIPS: Keys = [[0.25, 0], [0.95, -0.85], [1.18, -0.75], [1.42, 0.05], [1.75, 0.4], [2.2, 0.35], [2.8, 0]];
const TWIST: Keys = [[0.25, 0], [1, -0.5], [1.22, -0.6], [1.45, 0.15], [1.75, 0.35], [2.2, 0.3], [2.8, 0]];
const BEND: Keys = [[0.25, 0], [0.55, 0.12], [1.15, -0.2], [1.42, 0.22], [1.75, 0.75], [2.1, 0.62], [2.8, 0]];
const FORWARD: Keys = [[0.25, 0], [0.9, -0.12], [1.1, -0.04], [1.5, 0.32], [1.8, 0.4], [2.25, 0.34], [2.8, 0]];

function body(s: number, rig: Rig): Pose {
  const p = new Pose();
  const leg = rig.leg;
  // A long step towards the target with the left foot, and back again at the end.
  const out = path(s, [[0.75, 0], [1.2, 1]]) - path(s, [[2.25, 0], [2.7, 1]]);
  const lifted = Math.sin(Math.PI * path(s, [[0.75, 0], [1.2, 1]])) + Math.sin(Math.PI * path(s, [[2.25, 0], [2.7, 1]]));
  p.feet.ThighL = new Foot(0.62 * out * leg, 0.11 * Math.max(0, lifted) * leg, 0, 0, 0.05 * out * leg, 0.15 * out);
  // The back foot turns out to load, then rolls over its toes.
  const pivot = path(s, [[0.3, 0], [0.75, 1], [1.4, 0.4], [2.3, 0.4], [2.8, 0]]);
  p.feet.ThighR = new Foot(0, 0, path(s, [[1.25, 0], [1.65, 0.85], [2.2, 0.75], [2.6, 0]]), 0, 0, 0.6 * pivot);
  p.move = [path(s, [[0.3, 0], [0.9, -0.08], [1.6, 0.04], [2.8, 0]]) * leg, 0, path(s, FORWARD) * leg];
  const [hips, twist, bend] = [path(s, HIPS), path(s, TWIST), path(s, BEND)];
  p.add("Hips", 0.35 * bend, hips);
  p.add("Spine1", 0.35 * bend, 0.5 * twist);
  p.add("Chest", 0.3 * bend, 0.5 * twist);
  const flex = (keys: Keys) => path(s, keys);
  stand(p, rig, {
    L: flex([[0.25, 0.08], [1.2, 0.35], [1.6, 0.75], [2.2, 0.7], [2.8, 0.08]]),
    R: flex([[0.25, 0.08], [0.95, 0.6], [1.45, 0.35], [2.2, 0.3], [2.8, 0.08]]),
  });
  // The eyes stay on the target while the trunk turns.
  p.gaze = [0.25 * Math.max(0, bend), 0, 0, 0.9];
  arm(p, rig, "R", RIGHT, s);
  arm(p, rig, "L", LEFT, s);
  return p;
}

/** The middle of the ball in the right hand. */
function inHand(rig: Rig, p: Pose): Vector3 {
  const hand = rig.bones.get("HandR")!;
  return carried(rig, solve(rig, p), "HandR", hand.tail.clone().add(new Vector3(0.045, 0, 0.02)));
}

const ball = () => [solid(new SphereGeometry(0.065, 12, 8), "#d94f3d")];

/** Winds up away from the target, steps into it and throws a ball overarm. */
export default defineMotion({
  name: { ja: "投げる", en: "Throw" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const s = t * SECONDS;
    const p = body(s, rig);
    const flown = s - RELEASE;
    // A ball turns up in the hand as the wind-up begins and is gone at the end of its flight.
    const share = path(s, [[0.1, 0], [0.4, 1], [RELEASE + 0.3, 1], [RELEASE + FLIGHT, 0]]);
    const thing = prop(rig, "throw", p, share, ball);
    if (thing) {
      if (flown <= 0 || flown > FLIGHT) thing.position.copy(inHand(rig, p));
      else {
        thing.position.copy(inHand(rig, body(RELEASE, rig))).addScaledVector(SPEED, flown);
        thing.position.y -= (GRAVITY * flown * flown) / 2;
      }
    }
    return p;
  },
});
