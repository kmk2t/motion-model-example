import { Mixer } from "../lib/blend.ts";
import type { Solved } from "../lib/gait.ts";
import type { Motion } from "../lib/motion.ts";
import type { Rig } from "../lib/rig.ts";

const END_HOLD_SECONDS = 1;

export function createPlayer() {
  let mixer: Mixer | undefined;
  let rig: Rig | undefined;
  let pendingPlay: { motion: Motion; how: "mix" | "cut" | "restart" } | undefined;
  let seekTo: number | undefined;
  let waiting = 0;
  let blendSeconds = 0.3;
  let distance = 0;
  let held = 0;

  return {
    /** "cut" keeps the phase between two cycles, "mix" enters a cycle where its feet fit; "restart" is for another creature. */
    play(motion: Motion, how: "mix" | "cut" | "restart") {
      pendingPlay = { motion, how };
      seekTo = undefined;
      if (how === "restart") waiting = 0;
    },
    seek(t: number) {
      seekTo = t;
      waiting = 0;
    },
    setBlendSeconds(seconds: number) {
      blendSeconds = seconds;
    },
    /** Moves the clocks by `dt` seconds; negative steps back. */
    advance(dt: number) {
      waiting += dt;
    },
    pose(body: Rig): Solved | undefined {
      if (pendingPlay?.how === "restart" || body !== rig) mixer = undefined;
      rig = body;
      mixer ??= new Mixer(body);
      mixer.seconds = blendSeconds;
      if (pendingPlay) {
        const { motion, how } = pendingPlay;
        const before = mixer.motion;
        if (how === "mix" && before && blendSeconds > 0) mixer.play(motion);
        else if (before !== motion) mixer.cut(motion, before?.loop && motion.loop ? mixer.time / before.seconds : 0);
        if (before !== motion) held = 0;
        pendingPlay = undefined;
      }
      const motion = mixer.motion;
      if (!motion) return;
      if (seekTo !== undefined) {
        mixer.cut(motion, seekTo);
        distance = seekTo * motion.travel;
        held = 0;
        seekTo = undefined;
      }
      if (!motion.loop && mixer.time >= motion.seconds) {
        held += waiting;
        if (held >= END_HOLD_SECONDS) {
          mixer.cut(motion);
          held = 0;
        }
      }
      distance += mixer.update(waiting);
      waiting = 0;
      return mixer.pose;
    },
    /** How far the ground has moved under the creature (m). */
    distance: () => distance,
    /** How fast it moves (m/s). */
    speed: () => mixer?.speed ?? 0,
    /** How much of the motion on the way in is there, 0 to 1. */
    mixed: () => mixer?.weight ?? 1,
    clock: () => ({ time: mixer?.time ?? 0, seconds: mixer?.motion?.seconds ?? 0 }),
  };
}
