import { defineMotion } from "../../../lib/motion.ts";
import { flow, Pose, smooth } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { fin, JOINTS, strokeWave } from "../spine.ts";

const LENGTH = createRig(creature.rig).length;
const GRAVITY = 9.81;
/** Metres a second, all the way through. */
const FORWARD = 0.22 * LENGTH;
/** How high the middle of the body gets above the water (m). */
const APEX = 0.36 * LENGTH;
/** Upward speed when leaving the water, and downward speed when falling back in. */
const RISE = Math.sqrt(2 * GRAVITY * APEX);
/** Height of the water surface above the swimming depth (m). */
const SURFACE = 0.2 * LENGTH;
const LEAVE = 2.6;
const ENTER = LEAVE + (2 * RISE) / GRAVITY;
const SECONDS = ENTER + 4;

type Key = readonly [seconds: number, height: number, speed: number];

/** The way under water: a shallow dive and a charge up, then the body is stopped by the water and floats back. */
const BEFORE: readonly Key[] = [[0, 0, 0], [1.5, -0.09 * LENGTH, 0], [LEAVE, SURFACE, RISE]];
const AFTER: readonly Key[] = [[ENTER, SURFACE, -RISE], [ENTER + 0.9, -0.2 * LENGTH, 0], [SECONDS, 0, 0]];

function between([t0, y0, v0]: Key, [t1, y1, v1]: Key, time: number): number {
  const span = t1 - t0;
  const u = (time - t0) / span;
  return (
    y0 * (1 + 2 * u) * (1 - u) ** 2 +
    v0 * span * u * (1 - u) ** 2 +
    y1 * u * u * (3 - 2 * u) -
    v1 * span * u * u * (1 - u)
  );
}

function height(time: number): number {
  const at = Math.max(0, Math.min(SECONDS, time));
  if (at > LEAVE && at < ENTER) return SURFACE + RISE * (at - LEAVE) - (GRAVITY * (at - LEAVE) ** 2) / 2;
  const [a, b, c] = at <= LEAVE ? BEFORE : AFTER;
  return at <= b![0] ? between(a!, b!, at) : between(b!, c!, at);
}

/** Pitch of the path; positive points down. */
const slope = (time: number) => -Math.atan2(height(time + 0.02) - height(time - 0.02), 0.04 * FORWARD);
const STEEPEST = slope(LEAVE - 0.02);

export default defineMotion({
  name: { ja: "跳ぶ", en: "Breach" },
  seconds: SECONDS,
  loop: false,
  travel: FORWARD * SECONDS,
  pose(t) {
    const p = new Pose();
    const time = t * SECONDS;
    // Hard strokes on the way up, none in the air, slow ones again once the body has settled.
    const beat = flow(time, [[0, 0], [LEAVE, 2.25], [ENTER + 0.8, 2.25], [SECONDS, 3]]);
    const size = flow(time, [[0, 1], [0.7, 1.5], [LEAVE - 0.2, 1.3], [LEAVE + 0.3, 0], [ENTER + 0.8, 0], [SECONDS, 1]]);
    strokeWave(p, beat, size);
    p.move[1] += height(time);

    // Under water the body points along its path. In the air nothing holds it up:
    // it topples forward, slowly at first, and lands flat.
    const toppling = flow(time, [
      [LEAVE, STEEPEST],
      [LEAVE + 0.5, STEEPEST + 0.06],
      [ENTER - 0.3, -0.5],
      [ENTER + 0.15, -0.12],
      [ENTER + 1.1, 0.1],
      [SECONDS, 0],
    ]);
    const free = smooth((time - LEAVE + 0.15) / 0.3);
    const pitch = slope(time) * (1 - free) + toppling * free;
    // The twist starts as the flippers clear the water and lays the animal on its back and side.
    const roll = flow(time, [[LEAVE - 0.4, 0], [ENTER, 1.9], [ENTER + 0.5, 2.05], [SECONDS - 0.5, 0]]);
    p.add("Body", pitch, 0, roll);

    // The back hollows in the air; the water stops the middle first, so the ends whip the other way.
    const arch = flow(time, [[LEAVE - 0.3, 0], [LEAVE + 0.7, 1], [ENTER - 0.1, 0.7], [ENTER + 0.35, -0.7], [ENTER + 1.5, 0]]);
    JOINTS.forEach((name, i) => p.add(name, (i < 2 ? -0.06 : 0.05) * arch));

    // Held to the sides while charging, flung wide in the air, slapped down by the water.
    const tucked = flow(time, [[0, 0], [1.2, 1], [LEAVE - 0.2, 1], [LEAVE + 0.5, 0], [ENTER, 0], [ENTER + 0.3, 0.5], [SECONDS, 0]]);
    const open = flow(time, [[LEAVE - 0.2, 0], [LEAVE + 0.8, 1], [ENTER, 0.8], [ENTER + 0.3, -0.45], [ENTER + 1.6, 0]]);
    const tips = flow(time, [[LEAVE - 0.2, 0], [LEAVE + 0.4, 0.5], [LEAVE + 1.1, -0.3], [ENTER, -0.2], [ENTER + 0.25, -0.6], [ENTER + 1.6, 0]]);
    fin(p, "L", 0.1 + 0.5 * tucked - 0.35 * open, 0.15 * tucked - 0.6 * open, tips);
    fin(p, "R", 0.1 + 0.5 * tucked - 0.5 * open, 0.15 * tucked - 0.95 * open, 1.2 * tips);
    const limp = flow(time, [[LEAVE, 0], [LEAVE + 0.6, 1], [ENTER, 0.6], [ENTER + 0.4, -0.8], [ENTER + 1.5, 0]]);
    p.add("FlukeL", 0.3 * limp);
    p.add("FlukeR", 0.3 * limp);
    return p;
  },
});
