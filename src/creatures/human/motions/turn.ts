import { defineMotion } from "../../../lib/motion.ts";
import { Foot, Pose, smooth } from "../../../lib/pose.ts";
import { path, SIDES, SINK_PER_LEG } from "../body.ts";

const QUARTER = Math.PI / 2;
/** When each foot is in the air: the left one leads the turn to the left. */
const STEPS = { L: [0.24, 0.52], R: [0.56, 0.84] } as const;

/** How far round (rad) a part is at time `t`, turning between `from` and `to`. */
const round = (t: number, from: number, to: number) => path(t, [[from, 0], [to, QUARTER]]);

export default defineMotion({
  name: { ja: "振り向く", en: "Turn" },
  seconds: 1.2,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const p = new Pose();
    const leg = rig.leg;
    for (const [side, sign] of SIDES) {
      const [from, to] = STEPS[side];
      const u = Math.max(0, Math.min(1, (t - from) / (to - from)));
      const angle = QUARTER * smooth(u);
      const high = Math.sin(Math.PI * u);
      // The ball of the foot moves on a circle around the upright axis of the body.
      const ball = rig.bones.get("Toes" + side)!.head;
      const x = ball.x * Math.cos(angle) + ball.z * Math.sin(angle);
      const z = -ball.x * Math.sin(angle) + ball.z * Math.cos(angle);
      // The heel peels off first and the toes hang while the foot is carried round.
      const peel = Math.sin(Math.PI * Math.min(1, u * 1.4)) ** 2;
      p.feet["Thigh" + side] = new Foot(z - ball.z, 0.09 * leg * high, 0.5 * peel, 0.3 * peel, (x - ball.x) * sign, angle * sign);
    }
    // The eyes go first, then the chest, then the hips as the feet follow.
    const head = round(t, 0, 0.4);
    const chest = round(t, 0.1, 0.64);
    const hips = round(t, 0.2, 0.84);
    // The weight goes over the right foot to free the left one, then across to the left.
    const weight = path(t, [[0, 0], [0.24, -1], [0.44, -0.9], [0.6, 1], [0.8, 0.9], [1, 0]]);
    const side = 0.075 * leg * weight;
    const dip = path(t, [[0, 0], [0.26, 1], [0.52, 0.55], [0.62, 1], [0.84, 0.6], [1, 0]]);
    p.move = [side * Math.cos(hips), (-SINK_PER_LEG - 0.03 * dip) * leg, -side * Math.sin(hips)];
    // The hips drop on the side of the lifted foot and the trunk leans back over the standing one.
    p.add("Hips", 0.03 * dip, hips, 0.05 * weight);
    p.add("Spine1", 0.02 * dip, (chest - hips) / 2, -0.04 * weight);
    p.add("Chest", 0, (chest - hips) / 2, -0.03 * weight);
    p.add("Neck1", 0, (head - chest) / 2);
    p.add("Head", 0.05 * Math.sin(Math.PI * smooth(t / 0.5)), (head - chest) / 2);
    // The hanging arms lag behind the turning chest and swing out a little.
    const lag = path(t, [[0, 0], [0.3, 1], [0.64, 0.4], [0.8, -0.5], [1, 0]]);
    for (const [s, sign] of SIDES) {
      p.add("Arm" + s, 0.14 * lag * sign, 0, (-0.05 - 0.09 * Math.abs(lag)) * sign);
      p.add("Fore" + s, -0.12 - 0.22 * dip);
    }
    return p;
  },
});
