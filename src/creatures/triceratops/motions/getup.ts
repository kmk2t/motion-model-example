import { defineMotion } from "../../../lib/motion.ts";
import { flow, Foot, smooth, track } from "../../../lib/pose.ts";
import { mouth, TAILS } from "../stand.ts";
import lie from "./lie.ts";

const SECONDS = 15.8;
/** From here on it lies down again, slower than in the motion it borrows that from. */
const AGAIN = 10.6;
const AGAIN_SECONDS = 4.8;

/**
 * Each foot: when it leaves its fold and when it is set down to push [s, s],
 * where (ahead and out, per leg), and when it steps to where it stands.
 */
const FEET = {
  ArmL: [1, 1.75, 0.3, 0.07, 7.75],
  ArmR: [2.3, 2.95, 0.36, 0.05, 8.65],
  ThighL: [4.25, 4.8, 0.3, 0.05, 8.2],
  ThighR: [4.65, 5.2, 0.16, 0.05, 9.1],
} as const;
const SHUFFLE = 0.55;

/** How far down the chest and the hips are, from 1 (lying) to 0. Each takes two heaves, and slips back a little between them. */
const CHEST = [[1.6, 1], [2.25, 0.6], [2.5, 0.65], [3, 0.63], [3.85, 0.05], [4.15, 0.11], [5, 0.08], [6, -0.02], [7.1, 0]] as const;
const HIPS = [[5.3, 1], [5.95, 0.62], [6.2, 0.68], [6.4, 0.66], [7.25, -0.03], [7.6, 0.025], [8, 0]] as const;

/**
 * Wakes on its belly, sets one fore foot and then the other and heaves its
 * chest up, gathers the hind feet, throws its weight forward to get the hips
 * off the ground, and shakes its head. Then it lies down, where the replay starts.
 */
export default defineMotion({
  name: { ja: "起き上がる", en: "Get up" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const s = t * SECONDS;
    const leg = rig.leg;
    const resting = lie.pose(1, rig);
    // Resting, it holds the belly just off the ground.
    const clear = 0.04 * leg;
    const shake = track(s, [[9.2, 0], [9.5, 1], [10.1, 1], [10.5, 0]]);
    const swing = shake * Math.sin((s - 9.2) * 9);

    const again = Math.max(0, Math.min(1, (s - AGAIN) / AGAIN_SECONDS));
    const p = lie.pose(again, rig);
    p.move[1] += clear * smooth((again - 0.3) / 0.5);
    // Slower, so the feet are seen to step: they go higher.
    if (again) for (const foot of Object.values(p.feet)) foot.high *= 1.8;

    if (s < AGAIN) {
      const chest = flow(s, CHEST);
      const hips = flow(s, HIPS);
      const sunk = resting.move[1] + clear - p.move[1];
      const long = rig.bones.get("Chest")!.head.z - rig.bones.get("Hips")!.head.z;
      // The chest lies this much lower than it stands; what the hips do not do the pitch has to.
      const bow = Math.asin(Math.max(-0.5, Math.min(0.5, (0.8 * -sunk * (chest - hips)) / long)));
      const upright = 1 - Math.max(0, Math.min(1, hips));

      for (const [name, [leave, down, ahead, out, settle]] of Object.entries(FEET)) {
        const folded = resting.feet[name]!;
        const planted = new Foot(ahead * leg, 0, 0, 0, out * leg);
        const placed = Math.max(0, Math.min(1, (s - leave) / (down - leave)));
        const home = Math.max(0, Math.min(1, (s - settle) / SHUFFLE));
        const foot = folded.mix(planted, smooth(placed)).mix(p.feet[name]!, smooth(home));
        const lifted = Math.sin(Math.PI * placed) + 0.8 * Math.sin(Math.PI * home);
        foot.high += 0.08 * leg * lifted;
        foot.toes += 0.3 * lifted;
        p.feet[name] = foot;
      }

      // Over the foot that stays while the other one moves, and over the feet that push.
      const side = flow(s, [[0.8, 0], [1.4, -0.9], [2.1, 0.9], [2.7, 1], [3.5, 0.2], [4.5, -0.8], [5, 0.8], [5.5, 0.6], [6.1, -0.5], [7.2, 0.2], [7.9, -0.35], [8.45, -0.35], [8.9, 0.35], [9.4, 0.3], [10, 0]]);
      const forward = flow(s, [[1.6, 0], [3.8, -0.06], [4.9, -0.04], [5.9, 0.19], [6.5, 0.17], [7.3, 0.1], [9.6, 0]]);
      p.move = [0.05 * leg * side, p.move[1] + sunk * hips, leg * forward];

      const strain = track(s, [[1.9, 0], [2.3, 1], [3.5, 0.9], [3.9, 0]]) + track(s, [[5.3, 0], [5.8, 1], [6.9, 0.9], [7.2, 0]]);
      const tremble = strain * Math.sin(2 * Math.PI * 6.5 * s);
      const breath = Math.sin(2 * Math.PI * 0.45 * s) * (1 - strain) * track(s, [[0, 0], [0.5, 1], [9.5, 1], [AGAIN, 0]]);

      // First the head, which then works as a weight: down and forward to lift the hips, back up as they come.
      const look = track(s, [[0.15, 0], [0.9, 1], [1.5, 0.6], [2.2, 1], [3, 0.4], [3.8, 0.8], [4.8, 0.3], [5.3, 0]]);
      const nod = flow(s, [[4.8, 0], [5.5, 1], [6.2, 0.75], [6.45, 0.9], [7.2, -0.2], [7.8, 0.15], [8.4, 0]]);
      p.add("Hips", bow + 0.006 * breath, 0.02 * side, 0.045 * side);
      p.add("Spine1", 0.03 * upright * nod, 0, -0.01 * side);
      p.add("Spine2", 0.004 * tremble - 0.008 * breath);
      p.add("Chest", 0.006 * tremble - 0.01 * breath, 0, -0.025 * side);
      p.add("Neck1", -0.45 * bow - 0.09 * look + 0.16 * nod, 0.05 * swing - 0.02 * side);
      p.add("Neck2", -0.35 * bow - 0.07 * look + 0.14 * nod, 0.08 * swing);
      p.add("Head", -0.1 * bow - 0.08 * look + 0.1 * nod, 0.14 * swing, 0.2 * swing);
      // The tail stays on the ground until the hips take it along.
      TAILS.forEach((name, i) => {
        const late = flow(s - 0.12 * i, [[5.4, 0], [6.3, 0.06], [7.5, -0.05], [8.3, 0.02], [9, 0]]);
        p.add(name, [-0.75, -0.25, 0, 0, 0][i]! * bow + late, 0.03 * flow(s - 0.2 * i, [[1, 0], [2.4, 1], [4.6, -1], [6.2, 1], [8, -0.8], [9.6, 0]]));
      });
      const down = Math.max(0, Math.min(1, hips));
      for (const name of ["Neck1", "Neck2", "Head", ...TAILS]) {
        const [pitch, yaw, roll] = resting.turn[name] ?? [0, 0, 0];
        const [atPitch, atYaw, atRoll] = lie.pose(0, rig).turn[name] ?? [0, 0, 0];
        p.add(name, (pitch - atPitch) * down, (yaw - atYaw) * down, (roll - atRoll) * down);
      }
      mouth(p, 0.5 * look * (1 - strain) + 0.9 * track(s, [[3.7, 0], [4, 1], [4.5, 0]]) + 0.8 * track(s, [[7.2, 0], [7.5, 1], [8.1, 0]]));
    }
    return p;
  },
});
