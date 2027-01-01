import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, smooth, track } from "../../../lib/pose.ts";
import { bump, ears, tail } from "../common.ts";

const SECONDS = 4.3;
/** When the hind paws push off and the fore paws come down: a body that rises 0.22 m is in the air this long. */
const OFF = 0.84;
const DOWN = 1.26;
/** Lengths are per leg. Where it lands, how high the middle of the body rises and how high it is at both ends of the arc. */
const FAR = 2.9;
const TOP = 0.54;
const TALL = 0.15;
/** How deep the landing goes: the middle of the body keeps falling for this long (s). */
const SINK = 0.15;
const CROUCH = 0.42;

type Keys = [number, number][];

const AHEAD: Keys = [[0.15, 0], [0.5, -0.2], [0.68, 0], [OFF, 0.55], [DOWN, 2.6], [1.5, 2.95], [1.95, FAR]];
/** Nose up off the ground, nose down on the way back to it. */
const PITCH: Keys = [[0.2, 0], [0.5, -0.1], [0.74, -0.42], [0.9, -0.3], [1.2, 0.3], [1.38, 0.2], [1.62, -0.06], [1.95, 0]];

/** The way of a paw through the air: [time, ahead, high]. The fore legs fold, then reach; the hind legs trail, then follow under. */
const FORE = [[0.62, 0, 0], [0.76, 0.4, 0.55], [0.94, 1.35, 1.02], [1.1, 2.3, 0.84], [1.26, FAR, 0]] as const;
const HIND = [[OFF, 0, 0], [0.9, 0.44, 0.27], [1, 0.95, 0.68], [1.1, 1.5, 0.86], [1.26, 2.3, 0.76], [1.44, FAR, 0]] as const;
/** The second paw of a pair comes down this much later (s). */
const LATE = 0.05;

/** Steps back to where it began: diagonal pairs by turns, each with the share of the way still to go. */
const RETURN = 2.3;
const STEP = 0.28;
const PAIRS = { ArmL: 0, ThighR: 0, ArmR: 1, ThighL: 1 } as const;
const LEFT_TO_GO = [[0.75, 0.4, 0], [0.58, 0.2, 0]] as const;

/** Gathers itself, leaps forward off the hind legs, lands on the fore paws, gives, and backs up to where it began. */
export default defineMotion({
  name: { ja: "跳んで着地", en: "Jump and land" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const s = t * SECONDS;
    const leg = rig.leg;
    const pitch = flow(s, PITCH);
    const crouch = track(s, [[0.15, 0], [0.52, 1], [OFF, 0]]);
    const gone = Math.max(0, Math.min(1, (s - RETURN) / (6 * STEP)));
    const backing = (gone + smooth(gone)) / 2;

    // The height of the middle of the body: pushed up to the speed it flies off with, and caught at the speed it falls with.
    const speed = (4 * TOP) / (DOWN - OFF);
    let middle: number;
    if (s < OFF) {
      const x = Math.max(0, (s - 0.52) / (OFF - 0.52));
      middle = -CROUCH * crouch * (s < 0.52 ? 1 : 0) + (x ? -CROUCH + (TALL + CROUCH) * x ** ((speed * (OFF - 0.52)) / (TALL + CROUCH)) : 0);
    } else if (s < DOWN) {
      const u = (s - OFF) / (DOWN - OFF);
      middle = TALL + TOP * 4 * u * (1 - u);
    } else {
      const since = s - DOWN;
      middle = TALL * (1 - smooth(since / 0.3)) - speed * since * Math.exp(-since / SINK);
    }
    const chest = (rig.bones.get("Chest")!.head.z - rig.bones.get("Hips")!.head.z) / leg;
    const give = flow(s, [[DOWN - 0.04, 0], [DOWN + 0.16, 1], [1.95, 0]]);
    p.move = [
      0,
      leg * (-0.04 - 0.06 * Math.sin(Math.PI * gone) + middle + (chest / 2) * Math.sin(pitch)),
      leg * (flow(s, AHEAD) - FAR * backing),
    ];

    for (const [name, pair] of Object.entries(PAIRS)) {
      const fore = name.startsWith("Arm");
      const late = name.endsWith("R") === fore ? LATE : 0;
      const way = fore ? FORE : HIND;
      const first = way[0][0];
      const last = way[way.length - 1]![0] + late;
      const at = (i: 1 | 2): Keys => way.map((k, n) => [k[0] + late * (n / (way.length - 1)), k[i]]);
      let ahead = flow(s, at(1));
      const air = Math.sin(Math.PI * Math.max(0, Math.min(1, (s - first) / (last - first))));
      let step = 0;
      LEFT_TO_GO[pair].forEach((to, i) => {
        const from = i ? LEFT_TO_GO[pair][i - 1]! : 1;
        const u = Math.max(0, Math.min(1, (s - RETURN) / STEP - 2 * i - pair));
        ahead -= FAR * (from - to) * smooth(u);
        step += Math.sin(Math.PI * u);
      });
      const push = bump(s, first + 0.02, 0.2);
      // Toes up and ready as the paw comes down.
      const meet = bump(s, last - 0.06, 0.1);
      p.feet[name] = new Foot(
        leg * ahead,
        leg * (flow(s, at(2)) + 0.16 * step),
        (fore ? 0.5 : 0.95) * push + 0.75 * air * (1 - push) - 0.2 * meet + 0.35 * step,
        0.8 * air * (1 - push) - 0.5 * meet + 0.3 * step,
      );
    }

    const fly = track(s, [[OFF - 0.1, 0], [OFF + 0.06, 1], [1.08, 0.2], [DOWN + 0.1, 0]]);
    p.add("Hips", pitch - 0.05 * crouch);
    // The back coils to push, stretches in the air and folds again over the landing.
    p.add("Spine1", 0.14 * crouch - 0.1 * fly + 0.12 * give);
    p.add("Spine2", 0.12 * crouch - 0.08 * fly + 0.1 * give);
    p.add("Chest", -0.06 * crouch - 0.06 * give);
    p.add("Neck1", 0.34 * crouch - 0.05 * fly + 0.3 * give + 0.1 * bump(s, 3.1, 0.9));
    p.add("Neck2", -0.1 * crouch + 0.1 * give);
    p.gaze = [0.12 * crouch + 0.35 * pitch + 0.12 * give, 0, 0, 0.85];
    const happy = track(s, [[1.7, 0], [2.1, 1], [3.7, 0.8], [4.2, 0]]);
    tail(
      p,
      (i) => flow(s - 0.05 * i, [[0.15, 0], [0.5, -0.22], [0.95, -0.1], [1.15, 0.26], [1.42, -0.16], [1.75, 0.05], [2, 0]]),
      (i) => 0.28 * happy * Math.sin(2 * Math.PI * 2.6 * s - 0.6 * i),
    );
    const flap = flow(s, [[0.5, 0], [0.76, 0.5], [0.98, -0.1], [1.2, -0.6], [1.42, 0.45], [1.7, -0.1], [1.95, 0]]);
    ears(p, 0.5 * flap, 0.5 * Math.max(0, -flap), 0.8 * flap, 0.9 * Math.max(0, -flap));
    return p;
  },
});
