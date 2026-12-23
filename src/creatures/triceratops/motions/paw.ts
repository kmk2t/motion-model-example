import { stride } from "../../../lib/gait.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { wave } from "../../../lib/pose.ts";
import { mouth, standing, TAILS } from "../stand.ts";

/** When the hoof meets the ground, and how much of the cycle it scrapes back. */
const LANDS = 0.3;
const SCRAPES = 0.36;
/** Middle of the scrape, when the pull is the strongest. */
const PULL = LANDS + SCRAPES / 2;

/** Scrapes the ground with the right fore foot, head low, weight on the left. */
export default defineMotion({
  name: { ja: "前足でかく", en: "Paw" },
  seconds: 1.1,
  loop: true,
  travel: 0,
  pose(t, rig) {
    const leg = rig.leg;
    const p = standing(0, leg, 0, 0.027);
    const hoof = stride(t - LANDS, 0.24 * leg, SCRAPES, 0.2 * leg, 0.55, 0.7, 0.5, 1);
    hoof.ahead += 0.03 * leg;
    // It grazes the ground instead of standing on it.
    hoof.high += 0.008 * leg;
    p.feet["ArmR"] = hoof;

    // Greatest in the middle of the scrape, smallest while the hoof is in the air.
    const pull = wave(t, PULL - 0.25);
    const after = (late: number) => wave(t, PULL - 0.25 + late);
    p.move = [0.069 * leg, (-0.053 - 0.012 * pull) * leg, (-0.03 + 0.024 * pull) * leg];
    p.add("Hips", 0.05 + 0.012 * pull, -0.015 * pull, -0.045);
    p.add("Spine2", 0.01 * after(0.04), 0.015 * after(0.04));
    p.add("Chest", 0.03 + 0.015 * after(0.06), 0.025 * after(0.06), -0.03 - 0.025 * pull);
    p.add("Neck1", 0.13 + 0.03 * after(0.1), -0.02 * after(0.1));
    p.add("Neck2", 0.13 + 0.03 * after(0.14), -0.02 * after(0.14));
    p.add("Head", 0.2 + 0.05 * after(0.18), -0.03 * after(0.18), 0.04 * after(0.2));
    TAILS.forEach((name, i) => p.add(name, 0.02, (0.05 + 0.01 * i) * wave(t, 0.1 * i)));
    mouth(p, 0.3);
    return p;
  },
});
