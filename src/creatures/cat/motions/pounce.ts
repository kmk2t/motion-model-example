import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, Pose, track } from "../../../lib/pose.ts";
import { bump, ears, tail } from "../common.ts";

const SECONDS = 2.6;
/** When the hind feet leave the ground, and when the fore and hind feet land. */
const LEAP = 1.3;
const CATCH = 1.68;
const LANDED = 1.84;
/** How far it jumps (m). */
const FAR = 0.8;

const READY = 0.92;

/** The way forward, measured on the ground: nothing before the leap. */
const way = (time: number) => flow(time, [[LEAP - 0.1, 0], [LEAP, 0.06], [CATCH, FAR - 0.05], [LANDED + 0.12, FAR]]);

export default defineMotion({
  name: { ja: "伏せて飛びかかる", en: "Pounce" },
  seconds: SECONDS,
  loop: false,
  // The ground stays and the cat leaves its place, so it waits without drifting.
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const time = t * SECONDS;
    const leg = rig.leg;

    const crouch = track(time, [[0.05, 0], [0.5, 1], [LEAP - 0.1, 1], [LEAP + 0.08, 0]]);
    const air = track(time, [[LEAP - 0.04, 0], [LEAP + 0.08, 1], [CATCH - 0.08, 1], [CATCH, 0]]);
    const landing = track(time, [[CATCH, 0], [LANDED + 0.04, 1], [LANDED + 0.5, 0]]);
    const ready = bump(time, READY, 0.38);
    const wiggle = ready * Math.sin(2 * Math.PI * 3.2 * (time - READY));
    const hopping = (time - LEAP + 0.05) / (CATCH + 0.08 - LEAP + 0.05);
    const hop = hopping > 0 && hopping < 1 ? Math.sin(Math.PI * hopping) : 0;

    p.move = [
      0.05 * leg * wiggle,
      leg * (-0.04 - 0.42 * crouch - 0.24 * landing) + 0.62 * leg * hop ** 2,
      way(time) - 0.12 * leg * crouch,
    ];

    const rise = bump(time, LEAP + 0.04, 0.2);
    const dive = bump(time, CATCH - 0.03, 0.22);
    p.add("Hips", 0.04 * crouch - 0.4 * rise + 0.28 * dive - 0.1 * landing, 0.16 * wiggle, 0.08 * wiggle);
    p.add("Spine1", -0.04 * crouch - 0.08 * air, -0.07 * wiggle);
    p.add("Spine2", -0.04 * air + 0.14 * landing, -0.07 * wiggle);
    p.add("Chest", 0.04 * crouch - 0.04 * air);
    p.add("Neck1", 0.5 * crouch + 0.2 * air);
    p.add("Neck2", 0.25 * crouch);
    p.gaze = [track(time, [[0.1, 0.05], [0.5, 0.02], [LEAP, -0.1], [CATCH, 0.45], [LANDED + 0.3, 0.3], [LANDED + 0.65, 0.05]]), 0, 0, 0.92];

    const flight = (lift: number, touch: number, name: "Thigh" | "Arm", side: "L" | "R") => {
      const hind = name === "Thigh";
      const up = time > lift && time < touch;
      const u = up ? (time - lift) / (touch - lift) : time >= touch ? 1 : 0;
      const at = u === 0 ? 0 : u === 1 ? FAR : way(time);
      const foot = new Foot(at, up ? leg * 0.5 * Math.sin(Math.PI * u) : 0);
      if (up) p.loose[name + side] = Math.min(air, 2.2 * Math.sin(Math.PI * u));
      if (hind) foot.heel = 0.45 * bump(time, LEAP - 0.02, 0.18);
      const tread = ready * Math.max(0, Math.sin(2 * Math.PI * 1.6 * (time - READY) + (side === "L" ? 0 : Math.PI)));
      if (hind) {
        foot.high += 0.07 * leg * tread;
      }
      p.feet[name + side] = foot;
    };
    for (const side of ["L", "R"] as const) {
      flight(LEAP + 0.04, LANDED, "Thigh", side);
      flight(LEAP - 0.14, side === "L" ? CATCH : CATCH + 0.04, "Arm", side);
      // In the air the fore paws reach ahead and the hind legs trail.
      p.add("Arm" + side, -0.9 * air - 0.3 * dive);
      p.add("Fore" + side, -0.3 * air);
      p.add("Hand" + side, 0.3 * air);
      p.add("Thigh" + side, 0.8 * air);
      p.add("Shin" + side, -0.2 * air);
      p.add("Foot" + side, 0.6 * air);
      p.add("Toes" + side, 0.8 * air);
    }

    // Low and twitching at the tip, then thrown up behind as a balance.
    const twitch = crouch * Math.sin(2 * Math.PI * 2.4 * time);
    tail(
      p,
      (i) => crouch * [-0.25, -0.1, -0.15, -0.28, -0.3, -0.3][i]! + air * [0.1, 0, -0.1, -0.2, -0.25, -0.3][i]! + 0.1 * landing,
      (i) => (i > 2 ? 0.22 * twitch : 0),
    );
    ears(p, 0.25 * air, 0.15 * crouch);
    return p;
  },
});
