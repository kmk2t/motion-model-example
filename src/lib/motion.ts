import type { Pose } from "./pose.ts";
import type { Rig, RigSpec } from "./rig.ts";
import type { SkinSpec } from "./skin.ts";

export interface Label {
  ja: string;
  en: string;
}

export interface Creature {
  name: Label;
  /**
   * Which way the creature faces in its motions, as a turn to the left from the
   * way it goes (rad). Left out by all that go where they look.
   */
  front?: number;
  rig: RigSpec;
  skin: SkinSpec;
}

export interface Motion {
  name: Label;
  seconds: number;
  loop: boolean;
  /** Distance moved forward in one cycle (m); 0 for a motion on the spot. */
  travel: number;
  /** The pose at time `t` from 0 to 1. */
  pose(t: number, rig: Rig): Pose;
}

export function defineCreature(creature: Creature): Creature {
  return creature;
}

export function defineMotion(motion: Motion): Motion {
  return motion;
}
