import { Vector3 } from "three";
import { worldTurn } from "../../../lib/aim.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, track, wave } from "../../../lib/pose.ts";
import { bump } from "../../../lib/quadruped.ts";
import { ear, SIDES } from "../common.ts";
import { placeOf, point, reachFor } from "../limbs.ts";

const SECONDS = 4.2;

// Licks its paws, then strokes them down the whole face: from the ears over the
// eyes and cheeks to the nose. Two strokes take an ear along, one on each side.
const FIRST = 0.75;
const STROKE = 0.54;
const STROKES = ["face", "face", "L", "R", "face"] as const;
const LAST = FIRST + STROKE * STROKES.length;
/** The share of a stroke in which the paws go back up, off the fur. */
const UP = 0.4;

/** The way of the left paw over the face in the rest pose (m): from the nose (0) up to the ear (1). */
const FACE = [
  [0, [0.013, 0.196, 0.2]],
  [0.35, [0.032, 0.212, 0.176]],
  [0.7, [0.048, 0.236, 0.146]],
  [1, [0.044, 0.262, 0.122]],
] as const;
const onFace = (s: number, sign: number) => {
  const axis = (k: 0 | 1 | 2) => flow(s, FACE.map(([at, p]) => [at, p[k]] as const));
  return new Vector3(axis(0) * sign, axis(1), axis(2));
};

export default defineMotion({
  name: { ja: "顔を洗う", en: "Wash the face" },
  seconds: SECONDS,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    const now = t * SECONDS;
    const washing = track(now, [[FIRST - 0.25, 0], [FIRST + 0.1, 1], [LAST - 0.1, 1], [LAST + 0.25, 0]]);
    const licking = 1 - washing;
    const stroke = Math.max(0, Math.min(STROKES.length - 1e-6, (now - FIRST) / STROKE));
    const part = stroke % 1;
    /** Where the paws are on the face, 0 at the nose and 1 at the ears. */
    const s = track(part, [[0, 0], [UP, 1], [1, 0]]);
    const off = bump(part, UP / 2, UP / 2);
    const earStroke = (side: "L" | "R") => bump(now, FIRST + STROKE * (STROKES.indexOf(side) + 0.6), STROKE * 0.75);
    const tilt = earStroke("L") - earStroke("R");
    const lick = licking * wave(t, 0, 21);

    // Sits up on its hind feet, and leans into every stroke.
    p.move = [0.03 * leg * tilt, leg * (-0.2 - 0.02 * s), leg * (-0.06 - 0.02 * s)];
    p.add("Hips", -0.72, 0, 0.05 * tilt);
    p.add("Spine1", -0.12);
    p.add("Spine2", 0.1 + 0.04 * s);
    p.add("Chest", 0.16 + 0.04 * s, 0, 0.06 * tilt);
    // The head ducks to the paws and pushes up against them as they come down.
    p.add("Neck1", 0.25 + 0.08 * licking + 0.1 * s, 0, 0.1 * tilt);
    p.add("Neck2", 0.2 + 0.08 * s, 0, 0.12 * tilt);
    p.add("Head", 0.3 + 0.12 * licking + 0.16 * s + 0.06 * lick, 0.15 * tilt, 0.3 * tilt);
    p.add("Tail1", 0.6);

    const head = worldTurn(rig, p, "Head");
    for (const [side, sign] of SIDES) {
      p.feet["Thigh" + side] = new Foot();
      p.feet["Arm" + side] = new Foot(0, 0.5 * leg);
      p.loose["Arm" + side] = 1;
      // The palms lie on the fur going down and swing out around the face going up.
      const palm = onFace(s, sign).add(new Vector3(sign * (0.008 + 0.018 * off), -0.004 * licking, 0.012 + 0.016 * off));
      const fingers = new Vector3(-0.25 * sign, 0.75 + 0.2 * s, -0.35 - 0.5 * s).applyQuaternion(head).normalize();
      const hand = rig.bones.get("Hand" + side)!;
      const wrist = placeOf(rig, p, "Head", palm).addScaledVector(fingers, -1.5 * hand.head.distanceTo(hand.tail));
      reachFor(rig, p, [`Arm${side}`, `Fore${side}`], wrist, new Vector3(0.7 * sign, -1, -0.2));
      point(rig, p, "Hand" + side, fingers);
      point(rig, p, "Fingers" + side, fingers.clone().add(new Vector3(0, 0, -0.3).applyQuaternion(head)));
      // The paw folds the ear down over the cheek and lets it spring back.
      const pulled = earStroke(side);
      ear(p, side, 0.25 - 2 * pulled + 0.06 * lick, 0.12 + 0.1 * pulled, 0.1 - 0.8 * pulled);
    }
    return p;
  },
});
