import { defineMotion } from "../../../lib/motion.ts";
import { flow, Pose } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";
import { front, hind } from "../flippers.ts";

// One cycle: the wings beat down and back (to 0.28), the body slides on with
// them trailing (to about 0.6), then they come up and forward, edge first.
const down = (t: number) => flow(t, [[0, -0.85], [0.28, 0.45], [0.5, 0.3], [0.62, 0.24]], true);
const back = (t: number) => flow(t, [[0, -0.3], [0.3, 0.5], [0.55, 0.62], [0.8, 0.1]], true);
const edge = (t: number) => flow(t, [[0, 0.1], [0.14, 0.5], [0.3, 0.08], [0.55, 0], [0.78, -0.45]], true);
const surge = (t: number) => flow(t, [[0.04, -1], [0.4, 1]], true);
const lift = (t: number) => flow(t, [[0.02, -1], [0.36, 1], [0.6, 0.4]], true);

/** The outer joints give way to the water: they trail behind the shoulder by `late`. */
const trail = (t: number, late: number) => down(t) - down(t - late);

export default defineMotion({
  name: { ja: "泳ぐ", en: "Swim" },
  seconds: 3,
  loop: true,
  travel: 0.9 * createRig(creature.rig).length,
  pose(t, rig) {
    const p = new Pose();
    front(p, down(t), -0.55 * trail(t, 0.07), -0.5 * trail(t - 0.05, 0.08), back(t), edge(t));
    // The rudders fold in while the wings push and open to hold the line in the slide.
    const open = flow(t, [[0.1, 0], [0.5, 1], [0.75, 0.6]], true);
    hind(p, 0, -0.08 + 0.2 * open, -0.1 + 0.16 * lift(t - 0.12), 0);
    p.move[2] += 0.06 * rig.length * surge(t);
    p.move[1] += 0.03 * rig.length * lift(t);
    p.add("Body", -0.06 * lift(t + 0.14));
    p.add("Neck1", 0.05 * lift(t + 0.05));
    p.add("Head", 0.03 * lift(t - 0.05));
    return p;
  },
});
