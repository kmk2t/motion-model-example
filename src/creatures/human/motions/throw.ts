import { Euler, IcosahedronGeometry, Matrix4, Quaternion, Vector3 } from "three";
import { worldTurn } from "../../../lib/aim.ts";
import { solve } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, smooth } from "../../../lib/pose.ts";
import { carried, prop, solid } from "../../../lib/prop.ts";
import type { Rig } from "../../../lib/rig.ts";
import { type Keys, path, stand } from "../body.ts";

const SECONDS = 3.6;
/** The ball leaves the hand, and flies out of sight for this long (s). */
const RELEASE = 1.98;
const FLIGHT = 0.56;
/** Speed of the ball as it leaves (m/s), and what pulls it down (m/s²). */
const SPEED = new Vector3(0.1, 0.7, 8.5);
const GRAVITY = 9.8;
const BALL = 0.045;

/** Where the upper arm, the forearm and the hand point at a time (s): [left, up, forward]. */
type Arm = readonly (readonly [number, ...(readonly [number, number, number])[]])[];

const HANG = [[0.08, -1, 0], [0.03, -1, 0.08], [0.02, -1, 0.05]] as const;
const hang = (sign: number) => HANG.map(([x, y, z]) => [x * sign, y, z] as const);

// The throwing arm: to the chest, down and back, up with the elbow at the height of the shoulder. The forearm
// falls back as the trunk turns, whips over the top and carries on across the body.
const RIGHT: Arm = [
  [0, ...hang(-1)],
  [0.25, ...hang(-1)],
  [0.8, [-0.25, -0.85, 0.45], [0.42, 0.55, 0.72], [0.35, 0.65, 0.68]],
  [1.22, [-0.5, -0.82, -0.1], [-0.25, 0.72, 0.64], [-0.15, 0.8, 0.58]],
  [1.45, [-0.4, -0.85, -0.45], [-0.45, -0.45, -0.77], [-0.4, -0.5, -0.77]],
  [1.66, [-0.5, -0.05, -0.87], [-0.25, 0.3, -0.92], [0, 0.45, -0.89]],
  [1.8, [-0.85, 0.12, -0.4], [-0.12, 0.95, -0.3], [0, 0.65, -0.76]],
  [1.9, [-0.93, 0.22, 0.15], [-0.15, 0.45, -0.88], [0, 0, -1]],
  [RELEASE, [-0.78, 0.35, 0.52], [-0.2, 0.8, 0.56], [-0.1, 0.72, 0.68]],
  [2.06, [-0.35, 0.05, 0.93], [0.15, -0.05, 0.98], [0.2, -0.5, 0.84]],
  [2.2, [0.1, -0.5, 0.86], [0.5, -0.7, 0.5], [0.5, -0.85, 0.15]],
  [2.4, [0.25, -0.85, 0.45], [0.65, -0.75, 0.1], [0.6, -0.8, -0.05]],
  [2.75, [0.1, -0.93, 0.35], [0.35, -0.85, 0.4], [0.3, -0.9, 0.3]],
  [3.35, ...hang(-1)],
  [SECONDS, ...hang(-1)],
];

// The other arm meets it at the chest, points at the target, then is pulled in to turn the trunk.
const LEFT: Arm = [
  [0, ...hang(1)],
  [0.25, ...hang(1)],
  [0.8, [0.25, -0.85, 0.45], [-0.42, 0.55, 0.72], [-0.35, 0.65, 0.68]],
  [1.22, [0.05, -0.75, 0.66], [-0.7, 0.66, 0.28], [-0.6, 0.75, 0.28]],
  [1.55, [0.1, 0.05, 0.99], [0, 0.12, 0.99], [0, -0.1, 0.99]],
  [1.72, [0.2, 0, 0.98], [0.05, 0.1, 0.99], [0, 0, 1]],
  [1.94, [0.78, -0.55, 0.3], [-0.3, 0, 0.95], [-0.5, -0.1, 0.86]],
  [2.2, [0.6, -0.72, -0.35], [0.2, -0.45, 0.87], [0, -0.4, 0.92]],
  [2.55, [0.4, -0.9, -0.2], [0.1, -0.85, 0.52], [0, -0.85, 0.52]],
  [3.3, ...hang(1)],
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

// The trunk turns away to wind up; then the hips lead, the chest follows and the arm comes last.
const HIPS: Keys = [[0.25, 0], [0.8, -0.35], [1.25, -1.2], [1.55, -1.05], [1.8, -0.25], [1.98, 0.15], [2.3, 0.5], [2.7, 0.35], [3.3, 0]];
const TWIST: Keys = [[0.25, 0], [0.8, -0.1], [1.25, -0.3], [1.72, -0.6], [1.84, -0.5], [1.98, 0.05], [2.22, 0.42], [2.7, 0.25], [3.3, 0]];
const BEND: Keys = [[0.25, 0], [0.8, 0.1], [1.25, 0.04], [1.7, -0.14], [1.86, -0.24], [1.98, 0.14], [2.28, 0.95], [2.5, 0.85], [3.35, 0]];
const FORWARD: Keys = [[0.25, 0], [1.15, -0.1], [1.35, -0.04], [1.72, 0.3], [1.98, 0.46], [2.4, 0.62], [2.65, 0.5], [2.95, 0.2], [3.35, 0]];
const SIDEWAYS: Keys = [[0.25, 0], [0.8, -0.09], [1.3, -0.1], [1.72, 0.02], [2.2, 0.08], [2.75, 0], [2.9, 0.05], [3.3, 0]];
/** How far the fingers close round the ball, and how far the thumb does. */
const GRIP: Keys = [[0.02, 0], [0.25, 1], [RELEASE - 0.02, 1], [RELEASE + 0.05, 0.1], [2.5, 0.35], [3.35, 0]];

/** A step from `from` to `to`: how far it has got, and how high the foot is (both 0 to 1). */
function step(s: number, from: number, to: number): [done: number, high: number] {
  const u = Math.max(0, Math.min(1, (s - from) / (to - from)));
  return [smooth(u), Math.sin(Math.PI * u) ** 2];
}

function feet(p: Pose, leg: number, s: number): void {
  const up = path(s, [[0.78, 0], [1.2, 1], [1.36, 0.95], [1.72, 0]]);
  const reach = path(s, [[1.25, 0], [1.72, 1]]);
  const [backL, overL] = step(s, 2.5, 2.88);
  p.feet.ThighL = new Foot(
    (0.16 * up * (1 - reach) + 0.78 * (reach - backL)) * leg,
    (0.5 * up + 0.07 * overL) * leg,
    0.25 * up * (1 - reach) - 0.2 * reach * up + 0.15 * overL,
    0.25 * up * (1 - reach),
    (-0.14 * up * (1 - reach) + 0.02 * (reach - backL)) * leg,
    -0.9 * up * (1 - reach) + 0.15 * (reach - backL),
  );
  // The back foot turns out to load, drives off its toes, then is pulled through and catches the fall.
  const [through, overR] = step(s, 2.04, 2.42);
  const [backR, backUp] = step(s, 2.86, 3.24);
  const at = through - backR;
  const pivot = path(s, [[0.3, 0], [0.85, 1], [1.62, 1], [1.95, 0.05], [2.4, 0.2], [3.2, 0]]);
  p.feet.ThighR = new Foot(
    0.66 * at * leg,
    (0.2 * overR + 0.07 * backUp) * leg,
    path(s, [[1.6, 0], [2.02, 1.05], [2.2, 0.9], [2.42, 0], [2.86, 0], [3.05, 0.2], [3.24, 0]]),
    0,
    0.1 * at * leg,
    0.9 * pivot,
  );
}

/** Closes the fingers by `grip`, and the thumb against them by `thumb` (0 to 1). */
function hold(p: Pose, side: "L" | "R", grip: number, thumb: number): void {
  const inwards = side === "L" ? 1 : -1;
  p.add("Fingers" + side, 0, 0, 0.95 * grip * inwards);
  p.add("Tips" + side, 0, 0, 0.95 * grip * inwards);
  p.add("Thumb" + side, -0.95 * thumb, 0, 0.5 * thumb * inwards);
}

function body(s: number, rig: Rig): Pose {
  const p = new Pose();
  const leg = rig.leg;
  feet(p, leg, s);
  p.move = [path(s, SIDEWAYS) * leg, 0, path(s, FORWARD) * leg];
  const [hips, twist, bend] = [path(s, HIPS), path(s, TWIST), path(s, BEND)];
  p.add("Hips", 0.35 * bend, hips);
  p.add("Spine1", 0.35 * bend, 0.5 * twist);
  p.add("Chest", 0.3 * bend, 0.5 * twist);
  stand(p, rig, {
    L: path(s, [[0.25, 0.08], [1.2, 0.2], [1.75, 0.85], [2.05, 0.6], [2.4, 0.5], [3.3, 0.08]]),
    R: path(s, [[0.25, 0.08], [0.8, 0.25], [1.2, 0.35], [1.6, 0.85], [2, 0.5], [2.45, 0.7], [2.8, 0.5], [3.3, 0.08]]),
  });
  // The eyes stay on the target while the trunk turns.
  p.gaze = [0.2 * Math.max(0, bend), 0.1 * hips, 0, 0.9];
  arm(p, rig, "R", RIGHT, s);
  arm(p, rig, "L", LEFT, s);
  const grip = path(s, GRIP);
  hold(p, "R", grip, grip);
  hold(p, "L", path(s, [[0.25, 0], [0.8, 0.5], [3.3, 0]]), 0);
  return p;
}

/** The middle of the ball, against the palm of the right hand and inside its fingers. */
function inHand(rig: Rig, p: Pose): Vector3 {
  const knuckles = rig.bones.get("FingersR")!.head;
  return carried(rig, solve(rig, p), "HandR", knuckles.clone().add(new Vector3(0.016 + BALL, 0.026, 0)));
}

const ball = () => [solid(new IcosahedronGeometry(BALL, 2), "#d94f3d")];

/** Winds up on the back leg, strides at the target and throws a ball overarm, hips first and hand last. */
export default defineMotion({
  name: { ja: "投げる", en: "Throw" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const s = t * SECONDS;
    const p = body(s, rig);
    const flown = s - RELEASE;
    // A ball turns up in the hand as the motion begins and is gone once it has flown away.
    const share = path(s, [[0.04, 0], [0.2, 1], [RELEASE + FLIGHT - 0.06, 1], [RELEASE + FLIGHT, 0]]);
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
