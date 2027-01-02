import { CylinderGeometry, IcosahedronGeometry, type Mesh, TorusGeometry, Vector3 } from "three";
import { solve } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, track, wave } from "../../../lib/pose.ts";
import { carried, prop, solid } from "../../../lib/prop.ts";
import type { Rig } from "../../../lib/rig.ts";
import { ears, HANGING, trunk, type Trunk } from "../parts.ts";

const SECONDS = 6.8;
const DRINKING: Trunk = [-1.3, -1.46, -1.5, -1.45, -1.2, -0.8];
const CARRYING: Trunk = [-0.5, -1.0, -1.7, -2.4, -2.9, -3.2];
const THROWN: Trunk = [0.95, 1.4, 1.75, 2.15, 2.65, 3.1];

const SPRAY_S = [2.85, 4.4] as const;
const DROPS = 80;
const GRAVITY = 9.8;
const MOST_FLIGHT_S = 4;
const STEP_S = 0.02;

const water = (): Mesh[] => [
  solid(new CylinderGeometry(0.75, 0.8, 0.03, 20), "#5fa6c9"),
  solid(new TorusGeometry(0.3, 0.022, 4, 20).rotateX(Math.PI / 2), "#d3eef8"),
  ...Array.from({ length: DROPS }, (_, i) => solid(new IcosahedronGeometry(0.06 + 0.025 * (i % 4), 0), i % 3 ? "#6fbbe2" : "#b9e4f5")),
];

function body(time: number, rig: Rig): Pose {
  const p = new Pose();
  const up = HANGING.map((from, i) =>
    flow(time, [
      [0.2, from],
      [0.9, DRINKING[i]!],
      [1.55, DRINKING[i]!],
      [2.1 + 0.03 * i, CARRYING[i]!],
      [2.65 + 0.05 * i, THROWN[i]!],
      [4.4, THROWN[i]! + 0.12],
      [5.3 + 0.05 * i, from],
    ]),
  );
  const blowing = track(time, [[2.75, 0], [2.95, 1], [4.35, 1], [4.7, 0]]);
  const head = flow(time, [[0.2, 0], [1.0, 0.2], [1.55, 0.2], [2.2, 0.08], [2.95, -0.24], [4.3, -0.2], [5.0, -0.03], [5.6, 0]]);
  const sucking = track(time, [[0.95, 0], [1.1, 1], [1.45, 1], [1.6, 0]]);
  p.add("Neck1", 0.4 * head);
  p.add("Head", 0.6 * head + 0.012 * sucking * wave(time, 0, 4), 0.07 * blowing * wave(time, 2.85, 0.6));
  trunk(p, rig, up, (i) => 0.06 * i * blowing * wave(time, 2.85, 0.6));
  const flapping = track(time, [[0.3, 0], [0.8, 1], [5.2, 1], [5.7, 0]]);
  const spread = (late: number) => 0.2 + 0.4 * blowing + 0.13 * flapping * wave(time, late, 1.5);
  ears(p, spread(0), spread(0.08));
  for (const name of ["ThighL", "ThighR", "ArmL", "ArmR"]) p.feet[name] = new Foot();
  const shift = flow(time, [[0.2, 0], [1.1, 0.03], [1.6, 0.03], [2.8, -0.05], [4.3, -0.05], [5.5, 0]]);
  p.move = [0, (-0.025 - 0.05 * Math.max(0, head)) * rig.leg, shift * rig.leg];
  const pleased = track(time, [[2.8, 0], [3.3, 1], [4.8, 1], [5.6, 0]]);
  ["Tail1", "Tail2", "Tail3"].forEach((name, i) => p.add(name, 0.15 * pleased, 0, (0.2 + 0.08 * i) * pleased * wave(time, 0.08 * i, 1)));
  return p;
}

function tip(time: number, rig: Rig): Vector3 {
  return carried(rig, solve(rig, body(time, rig)), "Trunk6", rig.bones.get("Trunk6")!.tail);
}

function backAt(rig: Rig, { x, z }: Vector3): number {
  const { head } = rig.bones.get("Spine1")!;
  const along = (z - head.z) / 1.35;
  const across = x / 0.85;
  const rest = 1 - across * across - along ** 4;
  return rest > 0 ? head.y - 0.05 + 0.85 * Math.sqrt(rest) : -Infinity;
}

interface Drop {
  start: number;
  /** Where it is every STEP_S from the start until it is on the ground. */
  path: Vector3[];
}

function fall(rig: Rig, i: number): Drop {
  const share = i / DROPS;
  const start = SPRAY_S[0] + share * (SPRAY_S[1] - SPRAY_S[0]);
  const vary = (times: number) => ((i * times) % 11) / 10 - 0.5;
  const at = tip(start, rig);
  const speed = new Vector3(1.1 * vary(7), 2.9 + 0.9 * vary(3), -2.3 + 1.5 * vary(5));
  const path = [at.clone()];
  let splashed = false;
  for (let time = 0; time < MOST_FLIGHT_S && at.y > 0.02; time += STEP_S) {
    speed.y -= GRAVITY * STEP_S;
    at.addScaledVector(speed, STEP_S);
    if (!splashed && speed.y < 0 && at.y < backAt(rig, at)) {
      splashed = true;
      speed.set((at.x < 0 ? -1 : 1) * (1.3 + vary(3)), 1.3 + vary(9), 0.5 * vary(5));
    }
    path.push(at.clone());
  }
  return { start, path };
}

const falls = new WeakMap<Rig, Drop[]>();

function fallsOf(rig: Rig): Drop[] {
  let made = falls.get(rig);
  if (!made) falls.set(rig, (made = Array.from({ length: DROPS }, (_, i) => fall(rig, i))));
  return made;
}

const UP = new Vector3(0, 1, 0);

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
    const [puddle, ring, ...drops] = thing.children;
    const sip = tip(1.2, rig);
    puddle!.position.set(0, 0.015, sip.z + 0.25);
    const ripple = (time * 1.6) % 1;
    ring!.position.set(sip.x, 0.035, sip.z);
    ring!.scale.setScalar(0.3 + 1.2 * ripple);
    ring!.visible = time > 0.85 && time < 1.9;
    fallsOf(rig).forEach(({ start, path }, i) => {
      const drop = drops[i]!;
      const at = (time - start) / STEP_S;
      drop.visible = at >= 0 && at < path.length - 1;
      // Hidden drops count for the view too: they wait at the tip.
      const k = drop.visible ? Math.floor(at) : 0;
      const way = path[k + 1]!.clone().sub(path[k]!);
      drop.position.copy(path[k]!).addScaledVector(way, drop.visible ? at - k : 0);
      drop.scale.set(1, 1 + 10 * way.length(), 1);
      drop.quaternion.setFromUnitVectors(UP, way.normalize());
    });
    return p;
  },
});
