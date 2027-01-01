import { Quaternion, type Vector3 } from "three";
import { build, type Leg, solve, type Solved } from "./gait.ts";
import type { Motion } from "./motion.ts";
import { Foot, smooth } from "./pose.ts";
import type { Rig } from "./rig.ts";

/**
 * Mixes two solved poses of the same rig: `w` 0 gives `a`, 1 gives `b`. The
 * body is mixed by turns. The feet are mixed by position and the legs solved
 * again, so a foot that is on the ground in both stays on it. `feet` puts the
 * feet somewhere else, `loose` sets how far each leg lets go (keyed like in `Pose`)
 * and `up` holds the body that much higher (m).
 */
export function blend(
  rig: Rig,
  a: Solved,
  b: Solved,
  w: number,
  feet?: Record<string, Foot>,
  loose?: Record<string, number>,
  up = 0,
): Solved {
  const perLeg = <T>(pick: (name: string) => T) => Object.fromEntries(Object.keys(a.legs).map((name) => [name, pick(name)]));
  const shift = a.shift.clone().lerp(b.shift, w);
  shift.y += up;
  return build(
    rig,
    shift,
    feet ?? perLeg((name) => a.legs[name]!.foot.mix(b.legs[name]!.foot, w)),
    loose ?? perLeg((name) => a.legs[name]!.loose + (b.legs[name]!.loose - a.legs[name]!.loose) * w),
    (name) => (a.free.get(name) ?? a.turns.get(name)!).clone().slerp(b.free.get(name) ?? b.turns.get(name)!, w),
  );
}

/** How far the lowest joint of a solved pose is below the ground (m), or 0. */
function depth(rig: Rig, { turns, shift }: Solved): number {
  const placed = new Map<string, { turn: Quaternion; at: Vector3 }>();
  let lowest = 0;
  for (const { name, parent, head, tail } of rig.bones.values()) {
    const from = parent ? placed.get(parent) : undefined;
    const turn = (from?.turn.clone() ?? new Quaternion()).multiply(turns.get(name)!);
    const at = from ? head.clone().sub(rig.bones.get(parent!)!.head).applyQuaternion(from.turn).add(from.at) : head.clone().add(shift);
    placed.set(name, { turn, at });
    lowest = Math.min(lowest, at.y, tail.clone().sub(head).applyQuaternion(turn).y + at.y);
  }
  return -lowest;
}

/** Writes a solved (or blended) pose into the bones of the rig. */
export function write(rig: Rig, solved: Solved): void {
  for (const [name, node] of rig.nodes) node.quaternion.copy(solved.turns.get(name)!);
  rig.root.position.copy(rig.bones.get(rig.rootName)!.head).add(solved.shift);
}

interface Clock {
  motion: Motion;
  time: number;
}

/** Where the mixer has a foot, which is not always where the motion has it. */
interface Plant {
  ahead: number;
  out: number;
  high: number;
  awayFromMotion: boolean;
  /** Above 0 while the foot moves through the air to the motion's foot. */
  airSecondsLeft: number;
  /** Height the mixer adds to that move (m): 0 when the motion lifts the foot itself. */
  arcHeight: number;
  flewInThisChange: boolean;
}

const SAMPLES_PER_MOTION = 24;
/**
 * A foot is on the ground below this height (m), and where the motion has it
 * within this distance. Motions mark a foot as lifted with heights down to 1e-6.
 */
const NEAR = 1e-9;
/** A step to put a foot right takes this long for a leg of 1 m, and less for a shorter one. */
const STEP_SECONDS = 0.3;
const STEP_HEIGHT_PER_LEG = 0.06;
/** The share of a step, at its end, in which the foot only comes down: it lands without skimming. */
const STEP_SHARE_STRAIGHT_DOWN = 0.2;
/** The share of a step, at its end, that waits in the air until the leg reaches the place to land on. */
const STEP_SHARE_TO_LAND = 0.6;
/** A foot goes up this much faster than down, so that a body that jumps takes it along. */
const RISE_SPEEDUP = 3;
/** A leg is held out ahead, as in a sit, when its foot is this far ahead of the hip (per distance between them). */
const HELD_OUT = 0.95;
/** The foot of such a leg rises no nearer to the height of the hip than this (per reach), or the knee would turn over. */
const BELOW_HIP = 0.2;
/** A foot steps when the leg would not reach it this many frames on. */
const REACH_FRAMES_AHEAD = 1.5;
/** Halfway between two poses, a joint may be this far below the ground (per leg) before the body is held up. */
const SINKS_PER_LEG = 0.01;
/** More than 1, as a leg that is half let go comes up by less than the body does. */
const LIFT_PER_SINK = 1.5;
const MOST_LIFTS = 6;
/** A foot waits for the motion to lift it if that happens within this many steps. */
const WAIT_STEPS = 2;

const placeOf = ({ ahead, out, high }: Foot | Plant) => ({ ahead, out, high });
const apart = (a: Foot | Plant, b: Foot | Plant) => Math.hypot(a.ahead - b.ahead, a.out - b.out, a.high - b.high);

/** The angles of a foot are made for its height: lower down, a hanging heel or toe would dig in. */
function lowered(foot: Foot, high: number): Foot {
  const kept = foot.high > NEAR ? Math.min(1, high / foot.high) : 1;
  const heel = Math.min(foot.heel, 0) * kept + Math.max(foot.heel, 0);
  const toes = Math.max(foot.toes, 0) * kept + Math.min(foot.toes, 0);
  return new Foot(foot.ahead, high, heel, toes, foot.out, foot.yaw);
}

const sideOf = (limb: string) => (limb.endsWith("L") ? 1 : -1);
const wrap = (x: number, length: number) => ((x % length) + length) % length;
const speedOf = (motion: Motion) => motion.travel / motion.seconds;

/**
 * Plays the motions of one creature and changes between them. A foot on the
 * ground stays where the ground is: during a change it is not dragged to where
 * the next motion has it, but waits for that motion to lift it, or takes a step.
 *
 *     const mixer = new Mixer(rig);
 *     mixer.play(walk);
 *     // every frame
 *     model.position.z += mixer.update(delta);
 */
export class Mixer {
  /** How long a change takes. */
  seconds = 0.3;
  /** The pose in the bones of the rig. */
  pose?: Solved;
  /** How fast the ground goes by (m/s). */
  speed = 0;

  private readonly rig: Rig;
  private readonly limbs: string[];
  /** The limbs with a knee, which bends forward, and not an elbow. */
  private readonly kneesAhead: Set<string>;
  private readonly stepSeconds: number;
  private readonly plants = new Map<string, Plant>();
  private now?: Clock;
  /** What is being left: a motion that keeps running, or a still pose. */
  private from?: Clock | Solved;
  private mixed = 0;
  private fromSpeed = 0;
  private liftedAtSample: Set<string>[] = [];

  constructor(rig: Rig) {
    this.rig = rig;
    this.limbs = rig.limbs.filter((l) => l.steps).map((l) => l.bones[0]!);
    const z = (bone: string) => rig.bones.get(bone)!.head.z;
    this.kneesAhead = new Set(rig.limbs.filter(({ bones }) => bones[1] && z(bones[1]) >= z(bones[0]!)).map((l) => l.bones[0]!));
    this.stepSeconds = STEP_SECONDS * Math.sqrt(rig.leg);
  }

  get motion(): Motion | undefined {
    return this.now?.motion;
  }

  /** Seconds into the motion. */
  get time(): number {
    return this.now?.time ?? 0;
  }

  /** How much of the motion on the way in is there, 0 to 1. */
  get weight(): number {
    return this.from ? smooth(Math.max(0, Math.min(1, this.mixed / this.seconds))) : 1;
  }

  /** True when the last change is over for the feet too: the motion plays as it is. */
  get settled(): boolean {
    return !this.from && [...this.plants.values()].every((plant) => !plant.awayFromMotion && plant.airSecondsLeft <= 0);
  }

  /** Changes to `motion` over `seconds`. A cycle starts where its feet are nearest to where they are now. */
  play(motion: Motion): void {
    const before = this.now;
    if (before?.motion === motion) return;
    if (!before || !this.pose || this.seconds <= 0) return this.cut(motion);
    const feet = this.sampleFeet(motion);
    const inStep = motion.loop && before.motion.loop ? before.time / before.motion.seconds : 0;
    let phase = inStep;
    if (motion.loop && this.limbs.length) {
      const distances = feet.map((sample) =>
        this.limbs.reduce((sum, name) => {
          const [is, will] = [this.pose!.legs[name]!.foot, sample[name]!];
          return sum + (is.ahead - will.ahead) ** 2 + (is.out - will.out) ** 2 + (is.high - will.high) ** 2;
        }, 0),
      );
      phase = distances.indexOf(Math.min(...distances)) / SAMPLES_PER_MOTION;
    }
    if (this.from) {
      this.from = this.pose;
      this.fromSpeed = this.speed;
    } else {
      this.from = before;
    }
    for (const plant of this.plants.values()) {
      plant.awayFromMotion = true;
      plant.flewInThisChange = plant.airSecondsLeft > 0;
    }
    this.mixed = 0;
    this.now = { motion, time: phase * motion.seconds };
  }

  /** Shows `motion` at `t` (0 to 1) at once, without mixing. */
  cut(motion: Motion, t = 0): void {
    this.sampleFeet(motion);
    this.now = { motion, time: t * motion.seconds };
    this.from = undefined;
    this.plants.clear();
    this.update(0);
  }

  /** Moves on by `dt` seconds, writes the pose into the rig and returns the distance moved forward (m). */
  update(dt: number): number {
    const { rig, now } = this;
    if (!now) return 0;
    this.mixed += dt;
    if (this.from && this.mixed >= this.seconds) this.from = undefined;
    const from = this.from;
    const w = from ? Math.max(0, this.mixed / this.seconds) : 1;

    const running = from && "motion" in from ? [from, now] : [now];
    if (running.every((clock) => clock.motion.loop)) {
      const first = running[0]!.motion.seconds;
      const length = first + (now.motion.seconds - first) * w;
      for (const clock of running) clock.time = wrap(clock.time + (dt / length) * clock.motion.seconds, clock.motion.seconds);
    } else {
      for (const clock of running) {
        const { loop, seconds } = clock.motion;
        clock.time = loop ? wrap(clock.time + dt, seconds) : Math.max(0, Math.min(seconds, clock.time + dt));
      }
    }

    const at = (clock: Clock) => solve(rig, clock.motion.pose(clock.time / clock.motion.seconds, rig));
    const b = at(now);
    const a = from ? ("motion" in from ? at(from) : from) : b;
    const s = smooth(w);
    const leaving = from && "motion" in from ? speedOf(from.motion) : this.fromSpeed;
    this.speed = from ? leaving + (speedOf(now.motion) - leaving) * s : speedOf(now.motion);
    const moved = this.speed * dt;

    const feet = this.placeFeet(a, b, s, moved, dt);
    this.pose = this.aboveGround(a, b, (up) => blend(rig, a, b, s, feet, this.letLoose(a, b, s), up));
    this.startSteps(b, moved);
    write(rig, this.pose);
    return moved;
  }

  /** Holds the body up where the way from `a` to `b` would take a joint through the ground, as when it turns over. */
  private aboveGround(a: Solved, b: Solved, mix: (up: number) => Solved): Solved {
    let mixed = mix(0);
    if (this.settled) return mixed;
    const most = Math.max(depth(this.rig, a), depth(this.rig, b)) + SINKS_PER_LEG * this.rig.leg;
    let up = 0;
    for (let tries = 0; tries < MOST_LIFTS; tries++) {
      const sunk = depth(this.rig, mixed) - most;
      if (sunk <= 0) break;
      up += LIFT_PER_SINK * sunk;
      mixed = mix(up);
    }
    return mixed;
  }

  /** Where the feet go: with the next motion in the air, with the ground on the ground. Only their angles are mixed. */
  private placeFeet(a: Solved, b: Solved, s: number, moved: number, dt: number): Record<string, Foot> {
    const feet: Record<string, Foot> = {};
    const bodyAhead = a.shift.clone().lerp(b.shift, s).sub(b.shift);
    for (const name of this.limbs) {
      const goal = b.legs[name]!.foot;
      const plant = this.plants.get(name) ?? { ...placeOf(goal), awayFromMotion: false, airSecondsLeft: 0, arcHeight: 0, flewInThisChange: false };
      this.plants.set(name, plant);
      const lifted = goal.high > NEAR || plant.high > NEAR;
      if (lifted && plant.awayFromMotion && plant.airSecondsLeft <= 0) this.takeOff(plant, goal);
      const motionLandedFirst = !lifted && !plant.arcHeight;
      if (motionLandedFirst) plant.airSecondsLeft = 0;

      if (plant.airSecondsLeft > 0) this.fly(name, plant, b.legs[name]!, bodyAhead, dt);
      else if (!lifted && (this.from || plant.awayFromMotion)) plant.ahead -= moved;
      else Object.assign(plant, placeOf(goal));
      plant.awayFromMotion = apart(plant, goal) > NEAR;
      if (plant.airSecondsLeft <= 0) plant.arcHeight = 0;

      const arc = plant.arcHeight * Math.sin((Math.PI * plant.airSecondsLeft) / this.stepSeconds);
      const foot = lowered(a.legs[name]!.foot.mix(goal, s), Math.max(plant.high, arc));
      feet[name] = Object.assign(foot, { ahead: plant.ahead, out: plant.out });
    }
    return feet;
  }

  /** A foot that flew is held by its leg again by the time it lands. */
  private letLoose(a: Solved, b: Solved, s: number): Record<string, number> {
    const looseOf = (name: string) => {
      const [leaving, entering] = [a.legs[name]!.loose, b.legs[name]!.loose];
      const plant = this.plants.get(name)!;
      const most = plant.flewInThisChange ? smooth(plant.airSecondsLeft / (STEP_SHARE_TO_LAND * this.stepSeconds)) : 1;
      return entering + Math.min(most, (leaving - entering) * (1 - s));
    };
    return Object.fromEntries(this.limbs.map((name) => [name, looseOf(name)]));
  }

  private reaches(name: string, goal: Foot): boolean {
    const leg = this.pose?.legs[name];
    if (!this.from || !leg) return true;
    const { foot, way, reach } = leg;
    const across = way.x + (goal.out - foot.out) * sideOf(name);
    return Math.hypot(across, way.y + goal.high - foot.high, way.z + goal.ahead - foot.ahead) <= reach;
  }

  private highest(name: string): number {
    const leg = this.pose?.legs[name];
    if (!this.from || !leg || leg.way.z < HELD_OUT * leg.way.length() || !this.kneesAhead.has(name)) return Infinity;
    return leg.foot.high - leg.way.y - BELOW_HIP * leg.reach;
  }

  private fly(name: string, plant: Plant, { foot: goal, loose }: Leg, bodyAhead: Vector3, dt: number): void {
    // A foot that the next motion lets go of has no place to reach.
    const lands = loose > 0 || this.reaches(name, goal);
    const to = placeOf(goal);
    if (!lands) {
      to.ahead += bodyAhead.z;
      to.out += bodyAhead.x * sideOf(name);
      to.high += Math.max(0, bodyAhead.y);
    }
    const share = Math.max(0, Math.min(1, dt / plant.airSecondsLeft));
    const secondsToBeOverGoal = plant.airSecondsLeft - STEP_SHARE_STRAIGHT_DOWN * this.stepSeconds;
    const along = secondsToBeOverGoal > dt ? Math.max(0, dt / secondsToBeOverGoal) : 1;
    plant.ahead += (to.ahead - plant.ahead) * along;
    plant.out += (to.out - plant.out) * along;
    if (to.high > plant.high) to.high = Math.max(plant.high, Math.min(to.high, this.highest(name)));
    plant.high += (to.high - plant.high) * (to.high > plant.high ? Math.min(1, RISE_SPEEDUP * share) : share);
    plant.airSecondsLeft = Math.max(plant.airSecondsLeft - dt, lands ? -Infinity : STEP_SHARE_TO_LAND * this.stepSeconds);
  }

  /** A foot on the ground that the leg cannot reach any more, or that the motion leaves down for long, takes a step. */
  private startSteps(b: Solved, moved: number): void {
    const { now, pose } = this;
    if (!now || !pose) return;
    const inAir = (name: string) => pose.legs[name]!.foot.high > NEAR;
    let mayStep = Math.floor(this.limbs.length / 2) - this.limbs.filter(inAir).length;
    for (const name of this.limbs) {
      const plant = this.plants.get(name)!;
      const leg = pose.legs[name]!;
      if (inAir(name) || plant.airSecondsLeft > 0 || leg.loose || !plant.awayFromMotion) continue;
      const soon = leg.way.clone();
      soon.z -= REACH_FRAMES_AHEAD * moved;
      const outOfReach = soon.length() > leg.reach;
      if (outOfReach || (!this.from && mayStep > 0 && !this.motionLiftsSoon(now, name))) {
        this.takeOff(plant, b.legs[name]!.foot);
        mayStep--;
      }
    }
  }

  private motionLiftsSoon({ motion, time }: Clock, name: string): boolean {
    const first = Math.floor((time / motion.seconds) * SAMPLES_PER_MOTION);
    const count = Math.ceil(((WAIT_STEPS * this.stepSeconds) / motion.seconds) * SAMPLES_PER_MOTION);
    for (let i = first; i <= first + count; i++) {
      const sample = motion.loop ? i % SAMPLES_PER_MOTION : Math.min(SAMPLES_PER_MOTION - 1, i);
      if (this.liftedAtSample[sample]!.has(name)) return true;
    }
    return false;
  }

  /** Starts the move of a foot through the air to `goal`, high enough to clear the ground. */
  private takeOff(plant: Plant, goal: Foot): void {
    plant.airSecondsLeft = this.stepSeconds;
    plant.flewInThisChange = true;
    const overGround = Math.hypot(goal.ahead - plant.ahead, goal.out - plant.out) + Math.abs(this.speed) * this.stepSeconds;
    plant.arcHeight = Math.min(STEP_HEIGHT_PER_LEG * this.rig.leg, overGround);
  }

  private sampleFeet(motion: Motion): Record<string, Foot>[] {
    const feet = Array.from({ length: SAMPLES_PER_MOTION }, (_, i) => {
      const pose = motion.pose(i / SAMPLES_PER_MOTION, this.rig);
      return Object.fromEntries(this.limbs.map((name) => [name, pose.feet[name] ?? new Foot()]));
    });
    this.liftedAtSample = feet.map((sample) => new Set(this.limbs.filter((name) => sample[name]!.high > NEAR)));
    return feet;
  }
}
