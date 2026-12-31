import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, track, wave } from "../../../lib/pose.ts";
import { bump } from "../../../lib/quadruped.ts";

const SECONDS = 2.4;
// Seconds. Notice, crouch, spring, bite in the air, land on the hands, chew, step back.
const CROUCHED = 0.65;
const SPRING = 0.84;
const BITE = 1.02;
const LAND = 1.21;
/** How far ahead of where they stood the hands come down, as a ratio of the leg. */
const HANDS_AHEAD = 0.62;

export default defineMotion({
  name: { ja: "虫にかみつく", en: "Snap at an insect" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    const time = t * SECONDS;

    const ahead = flow(time, [[0.2, 0], [CROUCHED, -0.36], [SPRING, -0.38], [BITE, 0.7], [LAND, 0.6], [1.75, 0.42], [2.3, 0]]);
    const low = flow(time, [[0.2, 0], [CROUCHED, 1], [SPRING, 1], [BITE - 0.08, 0], [LAND - 0.04, 0.1], [LAND + 0.08, 0.85], [1.65, 0.1], [1.8, 0]]);
    /** The front of the body off the ground. */
    const rear = flow(time, [[SPRING, 0], [BITE, 1], [BITE + 0.03, 1], [LAND, 0]]);
    p.move = [0, leg * (0.13 * rear - 0.17 * low), leg * ahead];
    p.add("Hips", -0.22 * rear + 0.05 * low);
    p.add("Spine1", -0.1 * rear);
    p.add("Spine2", -0.06 * rear);
    p.add("Chest", -0.03 * rear - 0.04 * low);

    // The neck folds back while crouched and shoots out with the spring.
    const cocked = flow(time, [[0.25, 0], [CROUCHED, 1], [SPRING, 1.05], [BITE - 0.05, -0.2], [LAND, 0]]);
    const notice = track(time, [[0.05, 0], [0.16, 1], [CROUCHED - 0.25, 1], [CROUCHED, 0]]);
    const swallow = track(time, [[1.78, 0], [1.9, 1], [2.02, 1], [2.25, 0]]);
    p.add("Neck1", -0.42 * cocked - 0.12 * notice - 0.2 * swallow, 0.16 * notice);
    p.add("Head", 0.3 * cocked - 0.1 * notice - 0.16 * swallow, 0.14 * notice, 0.22 * notice);

    const chew = track(time, [[LAND, 0], [LAND + 0.08, 1], [1.7, 1], [1.8, 0]]);
    const gape = track(time, [[SPRING - 0.02, 0], [BITE - 0.05, 1], [BITE + 0.03, 0.12], [LAND + 0.1, 0.12], [1.78, 0]]) + chew * 0.22 * (0.5 - 0.5 * Math.cos((2 * Math.PI * (time - LAND)) / 0.15));
    p.add("Head", -0.42 * gape + 0.25 * bump(time, BITE + 0.05, 0.08), 0.1 * chew * Math.sin((2 * Math.PI * time) / 0.3));
    p.add("Jaw", 0.85 * gape);

    // The tail tip twitches before the spring, then the tail is thrown down as a weight.
    const twitch = track(time, [[0.4, 0], [0.6, 1], [SPRING - 0.05, 1], [SPRING, 0]]);
    p.add("Tail1", 0.18 * rear);
    p.add("Tail2", 0.05 * rear + 0.12 * low);
    for (let i = 2; i <= 6; i++) {
      p.add("Tail" + i, 0, 0.09 * i * twitch * wave(time, 0.05 * i, 2.5) + 0.05 * track(time, [[0.1, 0], [0.5, 1], [2.3, 0]]));
    }

    for (const side of ["L", "R"] as const) {
      p.feet["Thigh" + side] = new Foot(0, 0, 0.5 * flow(time, [[SPRING, 0], [BITE, 1], [LAND + 0.1, 0.5], [1.75, 0]]));
      const off = side === "L" ? 0 : 0.02;
      const up = SPRING + 0.03 + off;
      const down = LAND - off;
      const back = side === "L" ? 1.8 : 2.02;
      const reached = track(time, [[up, 0], [down, HANDS_AHEAD], [back, HANDS_AHEAD], [back + 0.2, 0]]);
      const air = Math.max(0, Math.min(1, (time - up) / (down - up)));
      const step = Math.max(0, Math.min(1, (time - back) / 0.2));
      const high = 0.62 * Math.sin(Math.PI * air) ** 1.2 + 0.16 * Math.sin(Math.PI * step);
      p.feet["Arm" + side] = new Foot(reached * leg, high * leg, 0.9 * Math.sin(Math.PI * air), 0);
    }
    return p;
  },
});
