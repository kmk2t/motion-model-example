import { Euler, Quaternion } from "three";
import { worldTurn } from "../../../lib/aim.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { smooth, track, turned as turnedBy, wave } from "../../../lib/pose.ts";
import { bump } from "../../../lib/quadruped.ts";
import { bend, rear, S_SHAPE, TAIL } from "../body.ts";
import { LINK, LINKS } from "../creature.ts";

const SECONDS = 6.2;
const LENGTH = LINK * LINKS;

/** Where the body arches off the ground as it lies on its back: [behind the neck, half width, height] (m). */
const ARCHES = [[0.27, 0.2, 0.085], [0.72, 0.17, 0.06], [LENGTH + 0.03, 0.2, 0.05]] as const;

/**
 * Rears up in pain, writhes, drops flat and rolls onto its back, head first,
 * with its mouth agape. The arched body twitches, goes limp and sags. It turns
 * back over for the replay.
 */
export default defineMotion({
  name: { ja: "腹を上にして倒れる", en: "Die" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const s = t * SECONDS;
    const up = track(s, [[0.3, 0], [0.8, 0.85], [1.1, 0.6], [1.4, 1], [1.95, 0]]);
    const writhe = track(s, [[0.4, 0], [0.9, 1], [2.1, 0.9], [3, 0]]);
    const p = rear(rig, (behind) => S_SHAPE(behind) * up);

    // The roll starts at the head and runs down the body, and the way back likewise.
    const turned = (along: number) =>
      track(s, [[1.85 + 0.6 * along, 0], [2.45 + 0.7 * along, 1], [4.45 + 0.5 * along, 1], [5.2 + 0.75 * along, 0]]);
    const shiver = bump(s, 3.35, 0.3) + 0.6 * bump(s, 3.95, 0.25);
    // Lying still, the body is slacker and less wound than in life.
    const slack = track(s, [[1.9, 0], [2.8, 1], [4.6, 1], [5.9, 0]]);
    const limp = track(s, [[3.5, 0], [4.15, 1]]);
    const start = rig.bones.get(rig.rootName)!.head.z;
    bend(p, rig, (z) => {
      // Bends under a raised front would tilt the rest out of the ground plane.
      const back = Math.max(0, start - z - 0.16 - 0.38 * Math.min(1, 2 * up));
      const ease = Math.min(1, back / 0.2);
      const alive = 0.75 * Math.sin((2 * Math.PI * back) / 0.6) * (1 - slack);
      const thrash = 0.8 * writhe * Math.sin((2 * Math.PI * back) / 0.4 - 13 * s);
      const dead = 0.85 * slack * Math.sin((2 * Math.PI * back) / 0.75 + 0.6);
      return ease * (alive + thrash + dead);
    });
    TAIL.slice(-8).forEach((name, i) => p.add(name, 0, 0.2 * shiver * wave(s, 0.06 * i, 5)));

    const height = (behind: number) => {
      const along = behind / LENGTH;
      const over = turned(along);
      const hump = 0.16 * over * (1 - over) * smooth(behind / 0.12);
      const arched = ARCHES.reduce((sum, [at, wide, high], i) => {
        const sags = 1 - 0.7 * limp;
        return sum + high * sags * bump(behind, at, wide) * (1 + 0.16 * shiver * wave(s, 0.05 * i, 5));
      }, 0);
      return hump + over * arched;
    };

    // Each bone turns over about its own length, which leaves the body where it lies.
    const names = [rig.rootName, ...TAIL];
    const lying = names.map((name) => worldTurn(rig, p, name));
    let above = new Quaternion();
    names.forEach((name, i) => {
      const slope = i ? Math.asin((height((i - 1) * LINK) - height(i * LINK)) / LINK) : 0;
      const world = lying[i]!.multiply(turnedBy(-slope)).multiply(turnedBy(0, 0, Math.PI * turned(i / LINKS)));
      const e = new Euler().setFromQuaternion(above.invert().multiply(world), "YXZ");
      p.turn[name] = [e.x, e.y, -e.z];
      above = world.clone();
    });

    const over = turned(0);
    const gasp = bump(s, 3.35, 0.35);
    p.add("Head", -0.1 * bump(s, 1.1, 0.5), 0.3 * writhe * wave(s, 0, 2.2) + 0.4 * over, 0.15 * over);
    const open = smooth((s - 0.55) / 0.3) * (1 - smooth((s - 4.7) / 0.5));
    p.add("Jaw", (0.6 + 0.35 * over + 0.15 * gasp - 0.12 * limp) * open);
    return p;
  },
});
