import { CylinderGeometry, IcosahedronGeometry, type Mesh, type Vector3 } from "three";
import { solve } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, track, wave } from "../../../lib/pose.ts";
import { carried, prop, solid } from "../../../lib/prop.ts";
import type { Rig } from "../../../lib/rig.ts";
import { ears, HANGING, trunk, type Trunk } from "../parts.ts";

const SECONDS = 6;
/** The trunk down in the water, coiled to carry it, and thrown back over the head. */
const DRINKING: Trunk = [-1.3, -1.46, -1.46, -1.26, -0.86, -0.35];
const CARRYING: Trunk = [-0.5, -1.0, -1.7, -2.4, -2.9, -3.2];
const THROWN: Trunk = [1.15, 1.9, 2.45, 2.85, 3.1, 3.3];
/** When the water leaves the trunk (s), and how long each drop flies. */
const SPRAYS = [2.9, 4.1] as const;
const FLIGHT = 0.75;
const DROPS = 18;

const water = (): Mesh[] => [
  solid(new CylinderGeometry(0.55, 0.6, 0.03, 20), "#5fa6c9"),
  ...Array.from({ length: DROPS * SPRAYS.length }, (_, i) => solid(new IcosahedronGeometry(0.05 + 0.015 * (i % 3), 0), "#8fcbe6")),
];

function body(time: number, rig: Rig): Pose {
  const p = new Pose();
  const up = HANGING.map((from, i) =>
    flow(time, [
      [0.2, from],
      [1.0, DRINKING[i]!],
      [1.6, DRINKING[i]!],
      [2.15 + 0.03 * i, CARRYING[i]!],
      [2.75 + 0.06 * i, THROWN[i]!],
      [3.25, THROWN[i]! - 0.08],
      [3.65, CARRYING[i]!],
      [3.95 + 0.06 * i, THROWN[i]!],
      [4.55, THROWN[i]! - 0.08],
      [5.4 + 0.04 * i, from],
    ]),
  );
  const head = flow(time, [[0.2, 0], [1.1, 0.2], [1.6, 0.2], [2.3, 0.1], [3.0, -0.2], [3.6, 0], [4.2, -0.2], [4.8, -0.05], [5.6, 0]]);
  const sucking = track(time, [[1.0, 0], [1.15, 1], [1.5, 1], [1.65, 0]]);
  p.add("Neck1", 0.4 * head);
  p.add("Head", 0.6 * head + 0.012 * sucking * wave(time, 0, 4));
  trunk(p, rig, up);
  const thrown = track(time, [[2.4, 0], [3.0, 1], [4.4, 1], [5, 0]]);
  const flapping = track(time, [[0.3, 0], [0.8, 1], [5.2, 1], [5.7, 0]]);
  ears(p, 0.2 + 0.25 * thrown + 0.1 * flapping * wave(time, 0, 1.5));
  for (const name of ["ThighL", "ThighR", "ArmL", "ArmR"]) p.feet[name] = new Foot();
  p.move = [0, (-0.02 - 0.075 * Math.max(0, head)) * rig.leg, 0];
  p.add("Tail1", 0, 0, 0.25 * wave(time, 0, 1) * track(time, [[2.6, 0], [3.2, 1], [4.8, 1], [5.5, 0]]));
  return p;
}

/** Where the tip of the trunk is (m). */
function tip(time: number, rig: Rig): Vector3 {
  return carried(rig, solve(rig, body(time, rig)), "Trunk6", rig.bones.get("Trunk6")!.tail);
}

export default defineMotion({
  name: { ja: "鼻で水を浴びる", en: "Shower" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const time = t * SECONDS;
    const p = body(time, rig);
    const thing = prop(rig, "water", p, 1, water);
    if (!thing) return p;
    const [puddle, ...drops] = thing.children;
    puddle!.position.set(0, 0.015, tip(1.2, rig).z + 0.1);
    SPRAYS.forEach((at, spray) => {
      const from = tip(at, rig);
      drops.slice(spray * DROPS, (spray + 1) * DROPS).forEach((drop, i) => {
        const flown = (time - at - 0.02 * i) / FLIGHT;
        drop.visible = flown > 0 && flown < 1;
        // Hidden drops count for the view too: they wait at the tip.
        const age = Math.max(0, Math.min(1, flown));
        const fan = ((i * 7) % DROPS) / DROPS - 0.5;
        drop.position.set(
          from.x + 1.3 * fan * age,
          from.y + (0.9 + (0.5 * ((i * 5) % 4)) / 4) * age - 1.9 * age * age,
          from.z - (0.5 + (1.2 * ((i * 11) % 6)) / 6) * age,
        );
      });
    });
    return p;
  },
});
