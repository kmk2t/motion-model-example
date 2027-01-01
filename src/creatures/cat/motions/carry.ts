import { ConeGeometry, type Mesh, SphereGeometry, Vector3 } from "three";
import { solve } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Pose } from "../../../lib/pose.ts";
import { carried, prop, solid } from "../../../lib/prop.ts";
import { blades, ears, type Gait, steps, swing, tail, travelOf } from "../common.ts";

// A quick, high-stepping walk.
const GAIT: Gait = {
  lands: { ThighL: 0, ArmL: 0.25, ThighR: 0.5, ArmR: 0.75 },
  planted: 0.64,
  reach: 0.34,
  lift: 0.17,
  push: 0.5,
  tuck: 0.7,
};
const HIND_MID = GAIT.planted / 2;
const FORE_MID = GAIT.lands.ArmL + GAIT.planted / 2;

/** A fish held crosswise by the middle: both ends hang. */
const fish = (): Mesh[] => {
  const part = (x: number, y: number, long: number, thick: number, roll: number, color: string) => {
    const mesh = solid(new SphereGeometry(1, 10, 6), color);
    mesh.scale.set(long, thick, thick * 0.6);
    mesh.position.set(x, y, 0);
    mesh.rotation.z = roll;
    return mesh;
  };
  const fin = solid(new ConeGeometry(0.034, 0.06, 4), "#4f7896");
  fin.scale.z = 0.25;
  fin.position.set(-0.115, -0.062, 0);
  fin.rotation.z = -0.75;
  return [
    part(0.04, -0.012, 0.062, 0.031, -0.42, "#8fb4cc"),
    part(-0.043, -0.018, 0.058, 0.025, 0.62, "#8fb4cc"),
    part(0.078, -0.022, 0.006, 0.008, 0, "#14202a"),
    fin,
  ];
};

function body(t: number, rig: Parameters<typeof steps>[1]): Pose {
  const p = new Pose();
  steps(p, rig, t, GAIT);
  for (const foot of Object.values(p.feet)) foot.out = -0.14 * rig.leg;
  const hipsUp = swing(t, HIND_MID, 2);
  const onHindL = swing(t, HIND_MID);
  const onForeL = swing(t, FORE_MID);
  const hipAhead = swing(t, 0.02);
  const shoulderAhead = swing(t, GAIT.lands.ArmL + 0.02);

  p.move = [0.018 * rig.leg * swing(t, 0.4), rig.leg * (-0.05 + 0.02 * hipsUp), 0];
  p.add("Hips", -0.04 + 0.02 * hipsUp, -0.12 * hipAhead, -0.07 * onHindL);
  p.add("Spine1", 0, 0.08 * hipAhead, 0.035 * onHindL);
  p.add("Spine2", 0, 0.05 * hipAhead - 0.05 * shoulderAhead, 0.035 * onHindL);
  p.add("Chest", -0.04, -0.07 * shoulderAhead, -0.04 * onForeL);
  blades(p, 0.15 + 0.35 * onForeL, 0.15 - 0.35 * onForeL);
  // Head held high to keep the catch off the ground, nodding with its weight.
  p.add("Neck1", -0.42 + 0.04 * swing(t, FORE_MID + 0.1, 2), 0.04 * shoulderAhead);
  p.add("Neck2", -0.2);
  p.gaze = [0.12 + 0.03 * swing(t, FORE_MID + 0.15, 2), 0, 0, 0.95];
  p.add("Jaw", 0.25);
  // Proudly upright.
  tail(
    p,
    (i) => [0.9, 0.45, 0.2, 0.05, -0.25, -0.4][i]!,
    (i) => 0.06 * (1 + 0.3 * i) * swing(t, 0.3 + 0.08 * i),
  );
  ears(p, -0.05);
  return p;
}

/** Trots home with a fish in its mouth, head and tail held high. */
export default defineMotion({
  name: { ja: "くわえて運ぶ", en: "Carry" },
  seconds: 0.85,
  loop: true,
  travel: travelOf(GAIT),
  pose(t, rig) {
    const p = body(t, rig);
    const thing = prop(rig, "carry", p, 1, fish);
    if (thing) {
      thing.position.copy(carried(rig, solve(rig, p), "Head", new Vector3(0, 0.292, 0.262)));
      thing.rotation.z = 0.08 * swing(t, FORE_MID + 0.12, 2);
    }
    return p;
  },
});
