import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, track, wave } from "../../../lib/pose.ts";

const SECONDS = 3.2;
/** Beats of the flippers in the whole motion; each one pushes out a call. */
const BEATS = 9;

export default defineMotion({
  name: { ja: "鳴いて羽ばたく", en: "Call and flap" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const bow = track(t, [[0, 0], [0.15, 1], [0.19, 1], [0.32, 0]]);
    const high = track(t, [[0.17, 0], [0.36, 1.08], [0.42, 1], [0.78, 1], [0.93, 0]]);
    // The neck stretches a little after the chest, the bill points last.
    const neck = track(t, [[0.2, 0], [0.39, 1.06], [0.45, 1], [0.76, 1], [0.93, 0]]);
    const bill = track(t, [[0.22, 0], [0.41, 1.05], [0.46, 1], [0.75, 1], [0.92, 0]]);
    const calling = track(t, [[0.34, 0], [0.42, 1], [0.74, 1], [0.82, 0]]);
    const beat = calling * wave(t, 0, BEATS);
    const breath = calling * wave(t, 0.02, BEATS);
    const shake = track(t, [[0.88, 0], [0.92, 1], [0.95, 1], [1, 0]]) * wave(t, 0, 16);

    p.move = [0, rig.leg * (-0.17 * bow + 0.14 * high + 0.04 * beat), rig.leg * (-0.1 * bow + 0.08 * high)];
    p.add("Hips", 0.2 * bow - 0.08 * high, 0.05 * shake);
    p.add("Spine1", 0.14 * bow - 0.05 * high - 0.02 * breath);
    p.add("Chest", 0.16 * bow - 0.07 * high - 0.08 * breath);
    p.add("Neck1", 0.36 * bow - 0.1 * neck + 0.05 * breath);
    p.add("Head", 0.34 * bow - 0.95 * bill - 0.07 * breath, 0.16 * calling * wave(t, 0.4, 3) + 0.1 * shake);
    p.add("Beak", -0.12 * calling * (0.6 + 0.4 * wave(t, 0.02, BEATS)));
    p.add("BeakLow", 0.42 * calling * (0.6 + 0.4 * wave(t, 0.02, BEATS)));
    p.add("Tail1", 0.25 * bow - 0.12 * high, 0.35 * shake);
    for (const [side, sign] of [["L", 1], ["R", -1]] as const) {
      p.feet["Thigh" + side] = new Foot();
      const lift = 0.1 * bow + 0.62 * high + 0.46 * beat;
      p.add("Arm" + side, -0.12 * high - 0.12 * beat, 0, -sign * lift);
      // The tip trails behind the beat.
      p.add("Fore" + side, 0, 0, -sign * 0.22 * calling * wave(t, 0.018, BEATS));
      p.add("Hand" + side, 0, 0, -sign * 0.22 * calling * wave(t, 0.03, BEATS));
    }
    return p;
  },
});
