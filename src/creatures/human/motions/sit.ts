import { Euler, Quaternion, Vector3 } from "three";
import { worldTurn } from "../../../lib/aim.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, turned } from "../../../lib/pose.ts";
import type { Rig } from "../../../lib/rig.ts";
import { type Keys, path, SIDES, SINK_PER_LEG } from "../body.ts";

const SECONDS = 9;
/** Hips below and behind where they stand, per leg: on the ground, and in the squat on the way. */
const SEAT = { drop: 0.938, back: 0.54 };
const SQUAT = { drop: 0.64, back: 0.26 };

/** When each hand is down on the ground: [starts to reach, down, starts to leave, gone] (s). The right one takes the weight. */
const HANDS = { R: [1.35, 1.98, 6.5, 7.05], L: [2.45, 3.1, 6.1, 6.6] } as const;
/** When each foot slides out to sit at ease and comes back to stand on, and how far (per leg). */
const FEET = { R: [3.2, 3.6, 5.5, 5.85, 0.2], L: [3.7, 4, 5.9, 6.2, 0.08] } as const;
/** The tips of the fingers on the ground: [out, up, back] per leg, and which way the flat hand points. */
const PLANT = { R: [0.56, 0.026, 1.02], L: [0.54, 0.026, 0.96] } as const;
const FINGERS = new Vector3(0.9, 0, -0.44).normalize();

const DROP: Keys = [[0.3, 0], [0.75, 0.16], [1.7, SQUAT.drop], [2.05, 0.72], [2.45, 0.89], [2.8, SEAT.drop], [6.05, SEAT.drop], [6.5, 0.85], [7, SQUAT.drop], [7.8, 0.1], [8.3, 0]];
/** The weight comes over the feet before the hips come up. */
const BACK: Keys = [[0.3, 0], [1.7, SQUAT.back], [2.1, 0.34], [2.75, SEAT.back], [5.95, SEAT.back], [6.5, 0.35], [7, 0.24], [8, 0]];
/** Lean of the hips and of the chest in space: forward over the feet to squat and to stand up, back to sit. */
const HIPS: Keys = [[0.3, 0], [1.6, 0.42], [2.4, -0.32], [3, -0.42], [5.4, -0.4], [6.2, 0.2], [6.9, 0.5], [7.9, 0.02], [8.5, 0]];
const CHEST: Keys = [[0.3, 0], [0.9, 0.45], [1.6, 0.85], [2.1, -0.24], [2.45, -0.5], [3.05, -0.57], [3.6, -0.48], [5.3, -0.48], [6.2, 0.55], [6.8, 0.92], [7.5, 0.35], [8.1, -0.04], [8.7, 0]];
const HEELS: Keys = [[1.1, 0], [1.75, 0.3], [2.35, 0], [6.3, 0], [6.8, 0.26], [7.3, 0]];

/** Turns of an arm that puts the tips of the fingers on `tip`; the palm is as flat as the arm is long. */
function planted(p: Pose, rig: Rig, side: string, tip: Vector3, fingers: Vector3): Quaternion[] {
  const bones = ["Arm", "Fore", "Hand"].map((name) => rig.bones.get(name + side)!);
  const along = bones.map((b) => b.tail.clone().sub(b.head));
  const [upper, lower, hand] = along.map((v) => v.length()) as [number, number, number];
  const shoulder = new Vector3();
  for (let at = bones[0]!; at.parent; at = rig.bones.get(at.parent)!) {
    shoulder.add(at.head).sub(rig.bones.get(at.parent)!.head).applyQuaternion(turned(...(p.turn[at.parent] ?? [0, 0, 0])));
  }
  shoulder.add(rig.bones.get(rig.rootName)!.head).add(new Vector3(...p.move));

  // The further away the shoulder, the steeper the hand stands on its fingers.
  const reach = (upper + lower) * 0.99;
  let wrist = new Vector3(0, Infinity, 0);
  for (let steep = 0.04; steep < 1.5; steep += 0.01) {
    const next = tip.clone().addScaledVector(fingers, -hand * Math.cos(steep)).setY(tip.y + hand * Math.sin(steep));
    const nearer = next.distanceTo(shoulder) < wrist.distanceTo(shoulder);
    if (wrist.distanceTo(shoulder) < reach || !nearer) break;
    wrist = next;
  }
  const way = wrist.clone().sub(shoulder);
  const d = Math.min(way.length(), reach);
  way.normalize();
  const run = (upper * upper + d * d - lower * lower) / (2 * d);
  const back = new Vector3(0, 0, -1).addScaledVector(way, way.z).normalize();
  const elbow = shoulder.clone().addScaledVector(way, run).addScaledVector(back, Math.sqrt(Math.max(0, upper * upper - run * run)));

  const parent = worldTurn(rig, p, "Chest");
  return [elbow.clone().sub(shoulder), wrist.clone().sub(elbow), tip.clone().sub(wrist)].map((to, i) => {
    const turn = new Quaternion().setFromUnitVectors(along[i]!.normalize(), to.applyQuaternion(parent.clone().invert()).normalize());
    parent.multiply(turn);
    return turn;
  });
}

/** Squats, reaches back for the ground, lets the weight down over that hand, rests, and stands up the same way. */
export default defineMotion({
  name: { ja: "座る", en: "Sit" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const s = t * SECONDS;
    const leg = rig.leg;
    const between = (from: number, to: number) => path(s, [[from, 0], [to, 1]]);
    const seated = between(2.5, 2.9) - between(5.4, 6);
    const breath = seated * Math.sin(2.1 * (s - 2.9));
    // Towards the hand that carries the weight, on the way down and again on the way up.
    const aside = path(s, [[1.4, 0], [2.2, 1], [2.8, 0], [6.25, 0], [6.65, 0.6], [7.3, 0]]);

    for (const [side] of SIDES) {
      const [out, outDone, back, backDone, far] = FEET[side];
      const at = between(out, outDone) - between(back, backDone);
      const lifted = Math.sin(Math.PI * between(out, outDone)) + Math.sin(Math.PI * between(back, backDone));
      p.add("Seat" + side, -1.85 * Math.min(1, path(s, DROP) / SQUAT.drop));
      p.feet["Thigh" + side] = new Foot(far * leg * at, 0.008 * leg * Math.max(0, lifted), path(s, HEELS));
    }
    p.move = [-0.045 * leg * aside, (-SINK_PER_LEG - path(s, DROP)) * leg, -path(s, BACK) * leg];
    const [hips, chest] = [path(s, HIPS), path(s, CHEST)];
    const bend = (chest - hips) / 2;
    p.add("Hips", hips, 0.08 * -aside, -0.06 * aside);
    p.add("Spine1", bend + 0.012 * breath, -0.1 * aside, -0.07 * aside);
    p.add("Chest", bend - 0.03 * breath, -0.16 * aside, -0.07 * aside);

    // Looks for the ground behind, then around, then ahead to get up.
    const glance = path(s, [[1.2, 0], [1.75, 1], [2.3, 0.6], [2.7, 0]]);
    const around = path(s, [[3.3, 0], [3.8, 0.7], [4.3, 0.55], [4.8, -0.4], [5.3, 0]]);
    p.gaze = [0.3 * glance + path(s, [[2.6, 0], [3.4, -0.1], [5.2, -0.06], [6.1, 0.3], [7.2, 0]]), -0.75 * glance + around, 0, 0.85];

    // The free arm swings forward against the weight of the hips, and hangs when standing.
    for (const [side, sign] of SIDES) {
      const [reach, down, leave, gone] = HANDS[side];
      const ahead = path(s, [[0.3, 0], [1.3, 1], [6.6, 1], [7.2, 0.8], [8.3, 0]]);
      const swing = path(s, [[7.4, 0], [8.15, 1], [8.8, 0]]);
      const free = [
        turned(-0.95 * ahead - 0.28 * chest * ahead + 0.14 * swing, 0, -0.1 * ahead * sign),
        turned(-0.12 - 0.4 * ahead, 0, 0),
        turned(-0.1 * ahead, 0, 0),
      ];
      const [out, up, behind] = PLANT[side];
      const held = between(reach, down) - between(leave, gone);
      const tip = new Vector3(out * sign, up + 0.3 * (1 - held), -behind).multiplyScalar(leg);
      const fingers = FINGERS.clone().setX(FINGERS.x * sign);
      const turns = held > 0 ? planted(p, rig, side, tip, fingers) : free;
      // On its way between the two the arm goes round the side, clear of the ground.
      free[0]!.premultiply(turned(0, 0, -1.1 * Math.sin(Math.PI * held) * sign));
      ["Arm", "Fore", "Hand"].forEach((name, i) => {
        // The wrist stays bent until the fingers are off the ground.
        const e = new Euler().setFromQuaternion(free[i]!.slerp(turns[i]!, name === "Hand" ? Math.min(1, 2 * held) : held), "YXZ");
        p.turn[name + side] = [e.x, e.y, -e.z];
      });
    }
    return p;
  },
});
