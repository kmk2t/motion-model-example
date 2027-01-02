import { CylinderGeometry, IcosahedronGeometry, type Mesh, Vector3 } from "three";
import { solve } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { flow, Pose, track, wave } from "../../../lib/pose.ts";
import { carried, liftedFeet, prop, solid } from "../../../lib/prop.ts";
import type { Rig } from "../../../lib/rig.ts";
import { reachArm, SIDES } from "../arms.ts";

const SECONDS = 5;
const GRIP = new Vector3(0.11, 1.4, 0);
const FRUIT = new Vector3(-0.22, 1.13, 0.36);
/** When the hand has the fruit, and when the last of it is eaten (s). */
const TAKEN = 1.4;
const EATEN = 3.9;
/** The twig the fruit hangs from runs from the branch to the top of the fruit. */
const ROOT = new Vector3(FRUIT.x, GRIP.y + 0.06, 0);
const TWIG = FRUIT.clone().add(new Vector3(0, 0.04, 0)).sub(ROOT);

const tree = (): Mesh[] => [
  solid(new CylinderGeometry(0.022, 0.028, 0.6, 7).rotateZ(Math.PI / 2), "#7a5a3a"),
  solid(new IcosahedronGeometry(0.045, 1), "#e0742e"),
  solid(new CylinderGeometry(0.006, 0.009, TWIG.length(), 5), "#6a8a3a"),
];

export default defineMotion({
  name: { ja: "ぶら下がって実を食べる", en: "Hang and eat" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig: Rig) {
    const p = new Pose();
    const time = t * SECONDS;
    // Whole cycles, so that it ends as it starts.
    const sway = wave(t, 0, 2);
    const drawn = track(time, [[1.6, 0], [2.2, 1], [4.0, 1], [4.6, 0]]);
    p.add("Hips", 0.08 * sway - 0.1 * drawn, 0.2 * sway - 0.25 * track(time, [[0.4, 0], [1.3, 1], [2.2, 0]]), 0);
    p.add("Chest", 0.04 * drawn, 0, 0);
    const chewing = track(time, [[2.3, 0], [2.5, 1], [3.8, 1], [4.0, 0]]);
    const looking = track(time, [[0.2, 0], [0.8, 1], [1.5, 1], [2.1, 0]]);
    p.add("Head", 0.2 * drawn + 0.06 * chewing * wave(time, 0, 3), -0.35 * looking, 0.1 * chewing * wave(time, 0.1, 1.5));
    for (const [side, s] of SIDES) {
      // The legs hang loosely drawn up, and kick a little.
      p.add("Thigh" + side, -0.75 + 0.2 * wave(t, 0.2 + 0.1 * s, 2) - 0.25 * drawn, 0, -0.22 * s);
      p.add("Shin" + side, 1.35 + 0.25 * wave(t, 0.35 + 0.1 * s, 2));
      p.add("Foot" + side, 0.25);
    }

    // The body hangs with the left shoulder under the grip, swinging about it.
    const swing = 0.09 * wave(t, 0.25, 2);
    const shoulder = carried(rig, solve(rig, p), "ArmL", rig.bones.get("ArmL")!.head);
    const under = GRIP.clone().add(new Vector3(0, -0.49 * Math.cos(swing), 0.49 * Math.sin(swing)));
    p.move = [under.x - shoulder.x, under.y - shoulder.y, under.z - shoulder.z];
    reachArm(p, rig, "L", GRIP, new Vector3(1, 0, -0.3), new Vector3(0, 1, 0.35));

    // The right hand: hanging, out to the fruit, back to the mouth, and down again.
    const solved = solve(rig, p);
    const right = carried(rig, solved, "ArmR", rig.bones.get("ArmR")!.head);
    const mouth = carried(rig, solved, "Muzzle", rig.bones.get("Muzzle")!.tail).add(new Vector3(-0.06, -0.06, 0.02));
    const hanging = right.add(new Vector3(-0.09, -0.46, 0.08));
    const out = track(time, [[0.5, 0], [TAKEN, 1]]);
    const back = track(time, [[TAKEN + 0.25, 0], [2.3, 1]]);
    const down = track(time, [[EATEN, 0], [4.7, 1]]);
    const wrist = hanging.clone().lerp(FRUIT, out).lerp(mouth, back).lerp(hanging, down);
    const bite = flow(time, [[2.3, 0], [2.65, 1], [2.9, 0], [3.25, 1], [3.6, 0]]);
    wrist.y -= 0.035 * bite * (1 - down);
    reachArm(p, rig, "R", wrist, new Vector3(-1, -0.4, -0.3));
    liftedFeet(rig, p, ["ThighL", "ThighR"], 1);

    const thing = prop(rig, "tree", p, 1, tree);
    if (thing) {
      const [branch, fruit, stalk] = thing.children;
      branch!.position.set(GRIP.x - 0.1, GRIP.y + 0.06, 0);
      stalk!.position.copy(ROOT).addScaledVector(TWIG, 0.5);
      stalk!.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), TWIG.clone().normalize());
      const hand = carried(rig, solve(rig, p), "HandR", rig.bones.get("HandR")!.tail);
      // A new fruit grows on the stalk before the next time.
      const grown = track(time, [[4.5, 0], [SECONDS, 1]]);
      const eaten = time < TAKEN ? 0 : track(time, [[2.5, 0], [EATEN, 1]]);
      fruit!.position.copy(time < TAKEN || time > 4.5 ? FRUIT : hand);
      fruit!.scale.setScalar(Math.max(0.001, time > 4.5 ? grown : 1 - eaten));
    }
    return p;
  },
});
