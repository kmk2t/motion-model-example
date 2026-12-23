import { defineMotion } from "../../../lib/motion.ts";
import { Pose, track } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { fins, JOINTS, strokeWave } from "../spine.ts";

const LENGTH = createRig(creature.rig).length;
/** All in body lengths and seconds. */
const GRAVITY = 9.81 / LENGTH;
const FORWARD = 1.7;
/** Upward speed when leaving the water, and downward speed when coming back. */
const RISE = 1.9;
/** Height of the water surface above the swimming depth. */
const SURFACE = 0.15;
const LEAVE = 0.85;
const ENTER = LEAVE + (2 * RISE) / GRAVITY;
const SECONDS = ENTER + 1.1;

/** [seconds, height, upward speed] of the way under water, before and after the leap. */
const BEFORE = [[0, 0, 0], [0.45, -0.2, 0], [LEAVE, SURFACE, RISE]] as const;
const AFTER = [[ENTER, SURFACE, -RISE], [ENTER + 0.42, -0.24, 0], [SECONDS, 0, 0]] as const;

type Key = readonly [number, number, number];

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
  return at <= b[0] ? between(a, b, at) : between(b, c, at);
}

/** Pitch of the path; positive points down. */
const slope = (time: number) => -Math.atan2(height(time + 0.02) - height(time - 0.02), 0.04 * FORWARD);

/** How much of the path's bend the joints in front of and behind the middle take on. */
const ARCH = { front: 0.32, back: 0.55 };

export default defineMotion({
  name: { ja: "跳ぶ", en: "Jump" },
  seconds: SECONDS,
  loop: false,
  travel: FORWARD * SECONDS * LENGTH,
  pose(t, rig) {
    const p = new Pose();
    const time = t * SECONDS;
    // Quick strokes up to the surface, none in the air, and easy ones after the dive.
    const beat = track(time, [[0, 0], [LEAVE, 2.25], [ENTER, 2.25], [SECONDS, 3.5]]);
    strokeWave(p, beat, track(time, [[0, 0.8], [0.4, 1.3], [LEAVE, 0.6], [LEAVE + 0.2, 0], [ENTER + 0.2, 0], [SECONDS, 0.8]]));

    // Every joint bends to where the path went when it passed there: the head first, the tail last.
    const pitch = (z: number) => slope(time + z / (FORWARD * LENGTH));
    p.add("Body", pitch(0));
    for (const name of JOINTS) {
      const { head, tail, parent } = rig.bones.get(name)!;
      const before = rig.bones.get(parent!)!;
      const middle = parent === rig.rootName ? 0 : (before.head.z + before.tail.z) / 2;
      const arch = head.z > 0 ? ARCH.front : ARCH.back;
      p.add(name, arch * (pitch((head.z + tail.z) / 2) - pitch(middle)));
    }
    p.move[1] += height(time) * LENGTH;

    // Water holds the flippers in; in the air they fall open, a little late.
    const air = track(time, [[LEAVE, 0], [LEAVE + 0.35, 1], [ENTER, 0.6], [ENTER + 0.15, 0]]);
    const press = track(time, [[0.3, 0], [LEAVE, 1], [LEAVE + 0.3, 0], [ENTER, 0], [ENTER + 0.15, 1], [ENTER + 0.6, 0]]);
    fins(p, 0.12 + 0.45 * press, -0.3 * air);
    p.add("FlukeL", 0.3 * air);
    p.add("FlukeR", 0.3 * air);
    return p;
  },
});
