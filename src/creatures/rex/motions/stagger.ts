import { defineMotion } from "../../../lib/motion.ts";
import { track } from "../../../lib/pose.ts";
import { bow, foot, lay, move, legScale, stand, TAILS } from "../shared.ts";

const SECONDS = 2.4;

/** Hit on the right side: thrown to the left, catches itself with a wide step and gathers the foot again. */
export default defineMotion({
  name: { ja: "よろける", en: "Stagger" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const now = t * SECONDS;
    const side = track(now, [[0, 0], [0.45, 0.62], [0.8, 0.5], [1.15, 0.58], [1.9, -0.06], [SECONDS, 0]]);
    const back = track(now, [[0, 0], [0.4, 1], [1.1, 0.8], [2.1, 0]]);
    const sink = track(now, [[0, 0], [0.25, 0.02], [0.62, 0.13], [1.1, 0.07], [1.5, 0.08], [SECONDS, 0]]);
    const lean = track(now, [[0, 0], [0.3, 1], [0.75, -0.35], [1.2, 0.25], [1.8, 0]]);
    // The neck is left behind by the hit and swings after the body.
    const whip = track(now, [[0, 0], [0.22, -1], [0.7, 0.8], [1.15, -0.45], [1.6, 0.15], [2.0, 0]]);
    const daze = track(now, [[0, 0], [0.25, 1], [1.2, 0.5], [2.0, 0]]);

    const p = stand(rig);
    move(p, rig, -0.32 * back, side, p.move[1] / legScale(rig));
    p.add("Hips", 0, 0.05 * lean, 0.15 * lean);
    p.add("Spine1", 0, 0.04 * whip, 0.04 * whip);
    p.add("Chest", 0, 0.05 * whip, 0.05 * whip);
    TAILS.forEach((name, i) => {
      const late = track(now - 0.05 * i, [[0, 0], [0.35, 1], [0.95, -0.7], [1.5, 0.3], [2.0, 0]]);
      p.add(name, 0, 0.055 * late);
    });

    // The left foot flies out to where the weight is falling, and comes back at the end.
    const out = track(now, [[0.1, 0], [0.5, 1], [1.45, 1], [1.95, 0]]);
    const lift = Math.sin(Math.PI * out);
    const outward = now < 1 ? lift : 0.8 * lift;
    p.feet["ThighL"] = foot(rig, 0.42 - 0.5 * out, 0.3 * outward, -0.05 + 0.4 * outward, 0.25 * outward, 0.75 * out, 0.12 + 0.12 * out);

    for (const arm of ["L", "R"]) p.add("Arm" + arm, -0.25 * daze, 0, arm === "L" ? 0.2 * daze : -0.2 * daze);
    return lay(p, rig, {
      drop: sink,
      pitch: -0.08 * back + 0.1 * sink,
      neck: bow(-0.24 * daze + 0.16 * Math.abs(whip), 0.12 * daze),
      mouth: 0.55 * daze,
      twist: 0.3 * whip,
    });
  },
});
