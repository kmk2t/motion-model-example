import { describe, expect, it } from "vitest";
import { creatures } from "../src/creatures/index.ts";
import { Mixer } from "../src/lib/blend.ts";
import { type Played, playThrough } from "../src/lib/check.ts";
import type { Creature, Motion } from "../src/lib/motion.ts";
import { createRig, type Rig } from "../src/lib/rig.ts";

const FPS = 60;
/**
 * A motion is left at every third frame. A foot that slips does so for a few
 * frames of the motion only (3 for the shortest one seen), so a wider step
 * depends on luck: it finds a failure or not when the timing of a motion moves.
 */
const FRAMES_BETWEEN_CHANGES = 3;
/** Frames of the motion that is left: whether a foot stands is read from its last places. */
const FRAMES_BEFORE_A_CHANGE = 3;
const STAY_SECONDS = 1.5;
/** As a ratio of the leg, on top of what the two motions do when they play alone. */
const MOST_ADDED_BY_A_CHANGE = { slip: 0.03, slide: 0.05, sink: 0.03 } as const;

/** The number of `changes.*.test.ts` files. They share the work, as vitest runs files side by side. */
const FILES = 6;

type Measure = keyof typeof MOST_ADDED_BY_A_CHANGE;

export const hasFeet = (creature: Creature) => createRig(creature.rig).limbs.some((l) => l.steps);

function playedAlone(rig: Rig, motion: Motion): Played {
  return playThrough(rig, new Mixer(rig), [[motion, 0], [motion, motion.seconds + STAY_SECONDS]]);
}

/** Changes from `a` to `b` once `a` has played for `frame` frames. */
function changeAt(rig: Rig, a: Motion, b: Motion, frame: number): Played {
  const before = Math.min(FRAMES_BEFORE_A_CHANGE, frame);
  const mixer = new Mixer(rig);
  // The same as playing from the start: a motion that plays alone leaves nothing behind in the mixer.
  mixer.cut(a, Math.min(1, (frame - before) / FPS / a.seconds));
  return playThrough(rig, mixer, [[a, before / FPS], [b, STAY_SECONDS]], FPS);
}

function failuresOf(creature: Creature, motions: Record<string, Motion>, from: string): string[] {
  const rig = createRig(creature.rig);
  const a = motions[from]!;
  const own = playedAlone(rig, a);
  const frames = Math.round(a.seconds * FPS);
  const starts = Array.from({ length: Math.ceil(frames / FRAMES_BETWEEN_CHANGES) }, (_, k) => k * FRAMES_BETWEEN_CHANGES);
  if (!a.loop) starts.push(frames);
  return Object.entries(motions).flatMap(([to, b]) => {
    if (a === b) return [];
    const next = playedAlone(rig, b);
    const over: Record<Measure, string[]> = { slip: [], slide: [], sink: [] };
    for (const frame of starts) {
      const got = changeAt(rig, a, b, frame);
      for (const measure of Object.keys(over) as Measure[]) {
        const added = (got[measure] - Math.max(own[measure], next[measure])) / rig.leg;
        if (added > MOST_ADDED_BY_A_CHANGE[measure]) over[measure].push(`${(100 * added).toFixed(1)}% at ${(frame / FPS).toFixed(2)} s`);
      }
    }
    return Object.entries(over).flatMap(([measure, found]) => (found.length ? [`to ${to}: ${measure}, of the leg: ${found.join(", ")}`] : []));
  });
}

const endsLying = (creature: Creature, motion: Motion) =>
  !motion.loop && Object.values(motion.pose(1, createRig(creature.rig)).loose).some((loose) => loose > 0);

const left = creatures
  .filter(({ creature }) => hasFeet(creature))
  .flatMap(({ id, creature, motions }) =>
    Object.keys(motions)
      .filter((from) => !endsLying(creature, motions[from]!))
      .map((from) => ({ id, creature, motions, from, work: motions[from]!.seconds * (Object.keys(motions).length - 1) })),
  )
  .sort((a, b) => b.work - a.work);

/** The changes that file number `file` (from 1) looks after. */
export function testChanges(file: number): void {
  describe.each(left.filter((_, i) => i % FILES === file - 1))("changing the motion of the $id", ({ creature, motions, from }) => {
    it(`keeps the feet where they stand when ${from} is left`, { timeout: 60_000 }, () => {
      expect(failuresOf(creature, motions, from)).toEqual([]);
    });
  });
}
