import { Quaternion, Vector3 } from "three";
import { apply, solve, type Solved } from "./gait.ts";
import type { Creature, Motion } from "./motion.ts";
import { createRig, type Rig } from "./rig.ts";
import { createSkin } from "./skin.ts";

export const CHECK_IDS = ["finite", "reach", "seam", "seamSpeed", "slip", "ground", "bend", "sway", "weight"] as const;

export type CheckId = (typeof CHECK_IDS)[number];

export interface CheckResult {
  id: CheckId;
  label: string;
  /** Passes when `value <= limit`. */
  value: number;
  limit: number;
}

const MAX_TRIANGLES = 3000;
const MAX_BONES = 64;
const BEND_RANGE_DEGREES = [5, 175] as const;
const HINGES = [
  ["Thigh", "Shin", 1],
  ["Arm", "Fore", -1],
] as const;

/** Runs every check on a motion, sampling `samples` points per cycle. */
export function checkMotion(creature: Creature, motion: Motion, samples = 120): CheckResult[] {
  const rig = createRig(creature.rig);
  const scale = rig.leg || rig.length;
  return [
    ...finiteAndReach(rig, motion, samples),
    ...(motion.loop ? [...seam(rig, motion, scale), seamSpeed(rig, motion, samples)] : []),
    slip(rig, motion, samples, scale),
    ground(rig, motion, samples, scale),
    ...bend(rig, motion, samples),
    ...sway(creature, rig, motion, samples),
    ...weight(creature, rig),
  ];
}

function finite(solved: Solved): boolean {
  const numbers = [...solved.turns.values()].flatMap((q) => q.toArray()).concat(solved.shift.toArray(), solved.short);
  return numbers.every(Number.isFinite);
}

function finiteAndReach(rig: Rig, motion: Motion, samples: number): CheckResult[] {
  let bad = 0;
  let short = 0;
  for (let i = 0; i <= samples; i++) {
    const solved = apply(rig, motion.pose(i / samples, rig));
    if (!finite(solved)) bad++;
    short = Math.max(short, solved.short);
  }
  return [
    { id: "finite", label: "samples with non-finite numbers", value: bad, limit: 0 },
    { id: "reach", label: "distance a foot could not be reached (m)", value: short, limit: 0 },
  ];
}

function seam(rig: Rig, motion: Motion, scale: number): CheckResult[] {
  const first = apply(rig, motion.pose(0, rig));
  const last = apply(rig, motion.pose(1, rig));
  let turn = 0;
  for (const [name, q] of first.turns) turn = Math.max(turn, q.angleTo(last.turns.get(name)!));
  return [
    { id: "seam", label: "bone turn between t=0 and t=1 (rad)", value: turn, limit: 0.01 },
    { id: "seam", label: "root move between t=0 and t=1 (m)", value: first.shift.distanceTo(last.shift), limit: scale * 0.005 },
  ];
}

function angularVelocityPerCycle(a: Quaternion, b: Quaternion, step: number): Vector3 {
  const d = a.clone().invert().multiply(b);
  if (d.w < 0) d.set(-d.x, -d.y, -d.z, -d.w);
  const axis = new Vector3(d.x, d.y, d.z);
  const half = axis.length();
  return half ? axis.multiplyScalar((2 * Math.atan2(half, d.w)) / half / step) : axis;
}

function seamSpeed(rig: Rig, motion: Motion, samples: number): CheckResult {
  const turns = (t: number) => solve(rig, motion.pose(t, rig)).turns;
  let fastest = 0;
  let previous = turns(0);
  for (let i = 1; i <= samples; i++) {
    const next = turns(i / samples);
    for (const [name, q] of next) fastest = Math.max(fastest, angularVelocityPerCycle(previous.get(name)!, q, 1 / samples).length());
    previous = next;
  }
  const step = 1e-4;
  const [before, end, start, after] = [turns(1 - step), turns(1), turns(0), turns(step)];
  let jump = 0;
  for (const name of rig.bones.keys()) {
    const into = angularVelocityPerCycle(before.get(name)!, end.get(name)!, step);
    jump = Math.max(jump, into.distanceTo(angularVelocityPerCycle(start.get(name)!, after.get(name)!, step)));
  }
  return { id: "seamSpeed", label: "angular velocity jump at the seam (rad/cycle)", value: jump, limit: fastest * 0.2 };
}

function slip(rig: Rig, motion: Motion, samples: number, scale: number): CheckResult {
  let worst = 0;
  const samplesAcrossSeam = motion.loop ? samples * 2 : samples;
  const starts = new Map<string, Vector3>();
  for (let i = 0; i <= samplesAcrossSeam; i++) {
    const t = i / samples;
    const pose = motion.pose(motion.loop ? t % 1 : t, rig);
    apply(rig, pose);
    rig.root.updateMatrixWorld(true);
    for (const limb of rig.limbs) {
      if (!limb.steps) continue;
      const name = limb.bones[0]!;
      if ((pose.feet[name]?.high ?? 0) > 1e-9) {
        starts.delete(name);
        continue;
      }
      const tip = footTip(rig, limb.bones);
      tip.z += motion.travel * t;
      const start = starts.get(name);
      if (start) worst = Math.max(worst, start.distanceTo(tip));
      else starts.set(name, tip);
    }
  }
  return { id: "slip", label: "planted foot slip (m)", value: worst, limit: scale * 0.02 };
}

// The three below read the world matrices as they are: update them first.
const headOf = (rig: Rig, name: string) => new Vector3().setFromMatrixPosition(rig.nodes.get(name)!.matrixWorld);

function footTip(rig: Rig, names: string[]): Vector3 {
  const toes = names[3];
  if (toes) return headOf(rig, toes);
  return tipOf(rig, names[2]!);
}

function tipOf(rig: Rig, name: string): Vector3 {
  const bone = rig.bones.get(name)!;
  return bone.tail.clone().sub(bone.head).applyMatrix4(rig.nodes.get(name)!.matrixWorld);
}

function ground(rig: Rig, motion: Motion, samples: number, scale: number): CheckResult {
  let deepest = 0;
  for (let i = 0; i <= samples; i++) {
    apply(rig, motion.pose(i / samples, rig));
    rig.root.updateMatrixWorld(true);
    deepest = Math.max(deepest, depth(rig));
  }
  return { id: "ground", label: "depth of a joint below the ground (m)", value: deepest, limit: scale * 0.02 };
}

function depth(rig: Rig): number {
  const parents = new Set([...rig.bones.values()].map((b) => b.parent));
  let deepest = 0;
  for (const name of rig.nodes.keys()) {
    deepest = Math.max(deepest, -headOf(rig, name).y);
    if (!parents.has(name)) deepest = Math.max(deepest, -tipOf(rig, name).y);
  }
  return deepest;
}

/** Something that plays motions on a rig, like `Mixer`: `update` returns the distance moved forward. */
export interface Playing {
  play(motion: Motion): void;
  update(dt: number): number;
  readonly pose?: { short: number; legs?: Record<string, { loose: number }> };
  /** True when nothing is left of a change: what shows is the motion alone. */
  readonly settled?: boolean;
}

export interface Played {
  /** The furthest a foot on the ground moved over it in one frame (m). */
  slip: number;
  /** The furthest a foot moved over the ground in one stay on it (m). */
  slide: number;
  /** The deepest a joint or a tip got below the ground (m). */
  sink: number;
  /** The furthest a leg could not reach its foot (m). */
  short: number;
}

/** A foot counts as on the ground below this height, as a ratio of the leg. */
const ON_GROUND = 0.01;

/** A foot that moves less than this in a frame stands still (m). */
const STILL = 1e-7;

/**
 * Plays `plan` (motions and how many seconds each stays) frame by frame and
 * measures the feet from the first change on. It stops early once the last
 * motion is there alone and no foot is still in a stay that slid: what follows
 * is what that motion does by itself.
 */
export function playThrough(rig: Rig, player: Playing, plan: readonly (readonly [Motion, number])[], fps = 60): Played {
  const limbs = rig.limbs.filter((l) => l.steps);
  const rest = limbs.map(({ bones }) => (bones[3] ? rig.bones.get(bones[3])!.head.y : rig.bones.get(bones[2])!.tail.y));
  const played: Played = { slip: 0, slide: 0, sink: 0, short: 0 };
  const stays: (Vector3 | undefined)[][] = limbs.map(() => []);
  const slidInThisStay = limbs.map(() => false);
  let distance = 0;
  let measuredFrom = 0;
  plan.forEach(([motion, seconds], part) => {
    player.play(motion);
    if (part === 1) measuredFrom = stays[0]?.length ?? 0;
    const lastChange = part === plan.length - 1 && motion !== plan[part - 1]?.[0];
    for (let frame = 0; frame < Math.round(seconds * fps); frame++) {
      const over = lastChange && frame > 0 && !!player.settled;
      if (over && !slidInThisStay.includes(true)) break;
      distance += player.update(1 / fps);
      rig.root.updateMatrixWorld(true);
      limbs.forEach(({ bones }, i) => {
        const tip = footTip(rig, bones);
        const held = !player.pose?.legs?.[bones[0]!]?.loose;
        const onGround = held && tip.y - rest[i]! < ON_GROUND * rig.leg;
        const before = stays[i]!.at(-1);
        stays[i]!.push(onGround ? tip.setY(0).setZ(tip.z + distance) : undefined);
        if (!onGround) slidInThisStay[i] = false;
        else if (part && !over && before && before.distanceTo(tip) > STILL) slidInThisStay[i] = true;
      });
      if (!part) continue;
      played.sink = Math.max(played.sink, depth(rig));
      played.short = Math.max(played.short, player.pose?.short ?? 0);
    }
  });
  for (const stay of stays) {
    let slid = 0;
    for (let i = Math.max(2, measuredFrom); i + 1 < stay.length; i++) {
      const [before, last, now, next] = stay.slice(i - 2, i + 2);
      const neitherLandsNorLifts = before && last && now && next;
      slid = neitherLandsNorLifts ? slid + last.distanceTo(now) : 0;
      if (slid) played.slip = Math.max(played.slip, last!.distanceTo(now!));
      played.slide = Math.max(played.slide, slid);
    }
  }
  return played;
}

function bend(rig: Rig, motion: Motion, samples: number): CheckResult[] {
  const hinges = rig.limbs.flatMap(({ bones: [upper, lower] }) => {
    const hinge = HINGES.find(([a, b]) => upper?.startsWith(a) && lower?.startsWith(b));
    if (!hinge) return [];
    const bone = rig.bones.get(lower!)!;
    const along = bone.head.clone().sub(rig.bones.get(upper!)!.head).normalize();
    const lowerRest = bone.tail.clone().sub(bone.head);
    const across = (v: Vector3) => v.addScaledVector(along, -v.dot(along));
    const ahead = across(lowerRest.clone()).z;
    const fold = across(new Vector3(0, 0, Math.abs(ahead) > 1e-6 ? Math.sign(ahead) : -hinge[2])).normalize();
    return [{ lower: lower!, along, lowerRest, fold, worst: 0 }];
  });
  for (let i = 0; i <= samples; i++) {
    const { turns } = solve(rig, motion.pose(i / samples, rig));
    for (const h of hinges) {
      const lower = h.lowerRest.clone().applyQuaternion(turns.get(h.lower)!).normalize();
      const side = lower.dot(h.fold) < -1e-3 ? -1 : 1;
      const angle = (h.along.angleTo(lower) * 180 * side) / Math.PI;
      h.worst = Math.max(h.worst, BEND_RANGE_DEGREES[0] - angle, angle - BEND_RANGE_DEGREES[1]);
    }
  }
  return hinges.map((h) => ({
    id: "bend",
    label: `degrees ${h.lower} leaves the ${BEND_RANGE_DEGREES.join(" to ")} degree bend (negative bend = backwards)`,
    value: h.worst,
    limit: 0,
  }));
}

function sway(creature: Creature, rig: Rig, motion: Motion, samples: number): CheckResult[] {
  const last = creature.rig.tail?.at(-2)?.[0];
  if (rig.limbs.length || !last) return [];
  const names = [rig.headName, last];
  const low = names.map(() => new Vector3(Infinity, Infinity, Infinity));
  const high = names.map(() => new Vector3(-Infinity, -Infinity, -Infinity));
  for (let i = 0; i <= samples; i++) {
    apply(rig, motion.pose(i / samples, rig));
    rig.root.updateMatrixWorld(true);
    names.forEach((name, k) => {
      const p = rig.root.worldToLocal(tipOf(rig, name));
      low[k]!.min(p);
      high[k]!.max(p);
    });
  }
  const [head, tail] = names.map((_, k) => Math.hypot(high[k]!.x - low[k]!.x, high[k]!.y - low[k]!.y));
  return [{ id: "sway", label: "head sway (m), at most a third of the tail tip's", value: head!, limit: tail! / 3 }];
}

function weight(creature: Creature, rig: Rig): CheckResult[] {
  const body = createSkin(rig, creature.skin);
  const triangles = body.geometry.index!.count / 3;
  body.geometry.dispose();
  return [
    { id: "weight", label: "triangles", value: triangles, limit: MAX_TRIANGLES },
    { id: "weight", label: "bones", value: rig.bones.size, limit: MAX_BONES },
  ];
}
