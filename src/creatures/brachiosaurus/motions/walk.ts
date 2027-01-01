import { defineMotion } from "../../../lib/motion.ts";
import { Pose, wave } from "../../../lib/pose.ts";
import { type Gait, steps, swing, travelOf } from "../../../lib/quadruped.ts";
import { NECK, REST, tail } from "../common.ts";

// Four slow beats with three feet on the ground nearly all the time: each fore
// foot lifts just before the hind foot behind it comes down.
const GAIT: Gait = {
  lands: { ThighL: 0.05, ArmL: 0.27, ThighR: 0.55, ArmR: 0.77 },
  planted: 0.72,
  reach: 0.29,
  lift: 0.15,
  push: 0.35,
  tuck: 0.5,
};

/** Dips just after each heavy foot of a pair comes down, and drops faster than it rises. */
const thud = (t: number, lands: number) => -swing(t, lands + 0.1, 2) - 0.3 * swing(t, lands + 0.1, 4);

/** The neck leaves the chest low and curves up to the head. */
const CARRIED = [0.24, 0.12, 0.02, -0.05, -0.09];

export default defineMotion({
  name: { ja: "歩く", en: "Walk" },
  seconds: 3.2,
  loop: true,
  travel: travelOf(GAIT, REST.leg),
  pose(t, rig) {
    const p = new Pose();
    steps(p, rig, t, GAIT);
    const hind = thud(t, GAIT.lands.ThighL);
    const fore = thud(t, GAIT.lands.ArmL);
    // The trunk rolls from one side to the other, over the feet that carry it.
    p.move = [0.055 * rig.leg * wave(t, 0.1), rig.leg * (-0.06 + 0.006 * (hind + fore)), 0];
    p.add("Hips", 0.012 * (hind - fore), -0.07 * swing(t, 0.07), -0.06 * wave(t, 0.08));
    p.add("Spine2", 0, 0.05 * swing(t, 0.07), 0.04 * wave(t, 0.2));
    p.add("Chest", -0.014 * fore, 0.035 * swing(t, 0.3), 0.045 * wave(t, 0.3));
    // The neck dips with every fore step and swings behind the shoulders, each joint a little later.
    NECK.forEach((name, i) => {
      p.add(
        name,
        CARRIED[i]! + (0.022 + 0.004 * i) * swing(t, GAIT.lands.ArmL + 0.12 + 0.06 * i, 2),
        (0.04 + 0.01 * i) * wave(t, 0.32 + 0.07 * i),
        -0.01 * wave(t, 0.3),
      );
    });
    p.add("Head", -0.12);
    // The head stays nearly level on the moving neck.
    p.gaze = [0.05, 0, 0, 0.6];
    // The heavy tail swings as a counterweight, further towards the tip.
    tail(
      p,
      (i) => 0.03 + 0.02 * swing(t, GAIT.lands.ThighL + 0.15 + 0.07 * i, 2),
      (i) => (0.04 + 0.028 * i) * wave(t, 0.5 + 0.08 * i),
    );
    return p;
  },
});
