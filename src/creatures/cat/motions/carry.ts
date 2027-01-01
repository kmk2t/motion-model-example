import { ConeGeometry, Euler, LatheGeometry, type Mesh, type Object3D, Quaternion, SphereGeometry, Vector2, Vector3 } from "three";
import { solve } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Pose } from "../../../lib/pose.ts";
import { carried, prop, solid, turnOf } from "../../../lib/prop.ts";
import { blades, ears, type Gait, steps, swing, tail, travelOf } from "../common.ts";

const GAIT: Gait = {
  lands: { ThighL: 0, ArmL: 0.25, ThighR: 0.5, ArmR: 0.75 },
  planted: 0.66,
  reach: 0.32,
  lift: 0.16,
  push: 0.5,
  tuck: 0.7,
};
const HIND_MID = GAIT.planted / 2;
const FORE_MID = GAIT.lands.ArmL + GAIT.planted / 2;
/** Either fore foot takes the weight here, and the head dips right after. */
const DIP = GAIT.lands.ArmL + 0.14;

const BACK = "#4f7f9f";
const SIDE = "#8db6cf";
const BELLY = "#e3ebee";
const FIN = "#3f6a88";

/** A piece of a fish's body along X, flat from side to side: [along, half height] of its rings (m). */
const length = (rings: readonly (readonly [number, number])[], color: string, up = 0, slim = 0.55): Mesh => {
  const shape = new LatheGeometry(rings.map(([along, high]) => new Vector2(high, along)), 8);
  return solid(shape.rotateZ(-Math.PI / 2).scale(1, 1, slim).translate(0, up, 0), color);
};
const fin = (wide: number, high: number, x: number, y: number, roll: number): Mesh =>
  solid(new ConeGeometry(wide, high, 4).scale(1, 1, 0.16).rotateZ(roll).translate(x, y, 0), FIN);

/** A fish held crosswise by the middle, in two halves that hang from the mouth: the head on the left, the tail on the right. */
const fish = (): Mesh[] => {
  const front = length([[-0.012, 0], [-0.012, 0.03], [0.03, 0.035], [0.07, 0.031], [0.1, 0.02], [0.116, 0.008], [0.118, 0]], SIDE);
  front.add(
    length([[-0.012, 0], [-0.012, 0.022], [0.03, 0.026], [0.075, 0.021], [0.104, 0.008], [0.106, 0]], BELLY, -0.0115, 0.62),
    length([[-0.012, 0], [-0.012, 0.018], [0.03, 0.021], [0.072, 0.018], [0.1, 0]], BACK, 0.016, 0.66),
    fin(0.02, 0.022, 0.058, 0.036, 0.9),
    fin(0.014, 0.034, 0.04, -0.012, 2.3),
  );
  for (const side of [1, -1]) {
    front.add(solid(new SphereGeometry(0.0095, 8, 6).translate(0.083, 0.007, 0.011 * side), "#f4f1df"));
    front.add(solid(new SphereGeometry(0.0055, 8, 6).translate(0.085, 0.007, 0.0172 * side), "#14202a"));
  }
  const back = length([[-0.112, 0], [-0.11, 0.0085], [-0.085, 0.013], [-0.045, 0.024], [0.012, 0.031], [0.012, 0]], SIDE);
  back.add(
    length([[-0.08, 0], [-0.045, 0.014], [0.012, 0.021], [0.012, 0]], BELLY, -0.0095, 0.62),
    length([[-0.088, 0], [-0.045, 0.013], [0.012, 0.018], [0.012, 0]], BACK, 0.013, 0.66),
    fin(0.02, 0.062, -0.132, 0.02, 0.85 + Math.PI),
    fin(0.02, 0.062, -0.132, -0.02, -0.85),
  );
  return [front, back];
};

function dangle([front, back]: Object3D[], t: number): void {
  const bob = (late: number) => swing(t, DIP + late, 2);
  const sway = (late: number) => swing(t, FORE_MID + late);
  front!.rotation.set(0.1 * bob(0.1), 0.16 * sway(0.18), -0.5 - 0.14 * bob(0.07) - 0.1 * sway(0.1));
  back!.rotation.set(0.14 * bob(0.14), 0.3 * sway(0.24), 0.86 + 0.17 * bob(0.1) - 0.1 * sway(0.14));
}

function body(t: number, rig: Parameters<typeof steps>[1]): Pose {
  const p = new Pose();
  steps(p, rig, t, GAIT);
  for (const foot of Object.values(p.feet)) foot.out = -0.14 * rig.leg;
  const hipsUp = swing(t, HIND_MID, 2);
  const onHindL = swing(t, HIND_MID);
  const onForeL = swing(t, FORE_MID);
  const hipAhead = swing(t, 0.02);
  const shoulderAhead = swing(t, GAIT.lands.ArmL + 0.02);
  const dip = swing(t, DIP, 2);

  p.move = [0.022 * rig.leg * swing(t, 0.4), rig.leg * (-0.055 + 0.022 * hipsUp), 0];
  p.add("Hips", -0.01 + 0.03 * hipsUp, -0.12 * hipAhead, -0.07 * onHindL);
  p.add("Spine1", 0, 0.08 * hipAhead, 0.035 * onHindL);
  p.add("Spine2", 0, 0.05 * hipAhead - 0.05 * shoulderAhead, 0.035 * onHindL);
  p.add("Chest", 0.01 + 0.03 * dip, -0.07 * shoulderAhead, -0.05 * onForeL);
  blades(p, 0.2 + 0.4 * onForeL, 0.2 - 0.4 * onForeL);
  // The neck holds the catch off the ground and gives under it with every step.
  p.add("Neck1", -0.36 + 0.12 * dip, 0.05 * shoulderAhead);
  p.add("Neck2", -0.2 + 0.08 * swing(t, DIP + 0.03, 2));
  p.gaze = [0.2 + 0.1 * swing(t, DIP + 0.05, 2), 0.05 * shoulderAhead, 0.06 * swing(t, FORE_MID + 0.08), 0.95];
  p.add("Jaw", 0.34);
  tail(
    p,
    (i) => [0.9, 0.45, 0.2, 0.05, -0.25, -0.4][i]! + 0.05 * swing(t, HIND_MID + 0.1 + 0.05 * i, 2),
    (i) => 0.07 * (1 + 0.35 * i) * swing(t, 0.3 + 0.08 * i),
  );
  ears(p, -0.05 + 0.08 * swing(t, DIP + 0.1, 2));
  return p;
}

/** Where the fish hangs in the mouth in the rest pose (m). */
const MOUTH = new Vector3(0, 0.297, 0.256);
/** The fish stays upright as far as this while the head turns and nods. */
const LEVEL = 0.5;

/** Walks home with a fish in its mouth: the tail high, the head dipping under the weight, the catch swinging. */
export default defineMotion({
  name: { ja: "くわえて運ぶ", en: "Carry" },
  seconds: 0.95,
  loop: true,
  travel: travelOf(GAIT),
  pose(t, rig) {
    const p = body(t, rig);
    const thing = prop(rig, "carry", p, 1, fish);
    if (thing) {
      const solved = solve(rig, p);
      const head = turnOf(rig, solved, "Head");
      const level = new Quaternion().setFromEuler(new Euler(0, new Euler().setFromQuaternion(head, "YXZ").y, 0));
      thing.position.copy(carried(rig, solved, "Head", MOUTH));
      thing.quaternion.copy(head.slerp(level, LEVEL));
      dangle(thing.children, t);
    }
    return p;
  },
});
