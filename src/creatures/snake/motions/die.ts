import { Euler, Quaternion } from "three";
import { worldTurn } from "../../../lib/aim.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { smooth, track, turned as turnedBy, wave } from "../../../lib/pose.ts";
import { bump } from "../../../lib/quadruped.ts";
import { bend, rear, S_SHAPE, TAIL } from "../body.ts";
import { LINKS } from "../creature.ts";

const SECONDS = 7;

/**
 * Rears up in pain, writhes, drops flat and rolls onto its back, head first,
 * then lies still. It turns back over for the replay.
 */
export default defineMotion({
  name: { ja: "腹を上にして倒れる", en: "Die" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const s = t * SECONDS;
    const up = track(s, [[0.3, 0], [0.9, 0.85], [1.25, 0.65], [1.55, 0.95], [2.15, 0]]);
    const writhe = track(s, [[0.4, 0], [0.9, 1], [2.1, 0.8], [2.9, 0]]);
    const p = rear(rig, (behind) => S_SHAPE(behind) * up);

    // The roll starts at the head and runs down the body, and the way back likewise.
    const turned = (along: number) =>
      track(s, [[2.05 + 0.5 * along, 0], [2.75 + 0.7 * along, 1], [5.2 + 0.5 * along, 1], [6.1 + 0.7 * along, 0]]);
    // The last shivers run to the tip of the tail.
    const shiver = bump(s, 3.9, 0.35) + 0.6 * bump(s, 4.55, 0.25);
    // Lying still, the body is slacker and less wound than in life.
    const slack = track(s, [[2.1, 0], [3, 1], [5.4, 1], [6.6, 0]]);
    const start = rig.bones.get(rig.rootName)!.head.z;
    bend(p, rig, (z) => {
      // Bends under a raised front would tilt the rest out of the ground plane.
      const back = Math.max(0, start - z - 0.16 - 0.38 * Math.min(1, 2 * up));
      const ease = Math.min(1, back / 0.2);
      const alive = 0.75 * Math.sin((2 * Math.PI * back) / 0.6) * (1 - slack);
      const thrash = 0.8 * writhe * Math.sin((2 * Math.PI * back) / 0.4 - 13 * s);
      const dead = 0.55 * slack * Math.sin((2 * Math.PI * back) / 0.85 + 0.6);
      return ease * (alive + thrash + dead);
    });
    TAIL.slice(-8).forEach((name, i) => p.add(name, 0, 0.16 * shiver * wave(s, 0.06 * i, 5)));

    // Each bone turns over about its own length, which leaves the body where it lies.
    const names = [rig.rootName, ...TAIL];
    const lying = names.map((name) => worldTurn(rig, p, name));
    let above = new Quaternion();
    names.forEach((name, i) => {
      const world = lying[i]!.multiply(turnedBy(0, 0, Math.PI * turned(i / LINKS)));
      const e = new Euler().setFromQuaternion(above.invert().multiply(world), "YXZ");
      p.turn[name] = [e.x, e.y, -e.z];
      above = world.clone();
    });

    const over = turned(0);
    // The head lolls to one side, with the mouth hanging open.
    p.add("Head", -0.1 * bump(s, 1.2, 0.5), 0.3 * writhe * wave(s, 0, 2.2) + 0.35 * over, 0.25 * over);
    p.add("Jaw", 0.55 * smooth((s - 0.6) / 0.3) * (1 - smooth((s - 5.6) / 0.6)) - 0.12 * over);
    return p;
  },
});
