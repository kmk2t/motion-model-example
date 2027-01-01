import { type Aim, aimChain } from "../../../lib/aim.ts";
import { defineMotion } from "../../../lib/motion.ts";
import { Pose, smooth } from "../../../lib/pose.ts";
import { createRig } from "../../../lib/rig.ts";
import creature from "../creature.ts";

/** The share of a cycle in which the flippers drag the body on; the rest brings them forward. */
const PULL = 0.55;
/** Height of the middle of the shell over the sand (m). */
const LOW = 0.17;
const RIG = createRig(creature.rig);
const TRAVEL = 0.38 * RIG.length;
/** A front flipper from shoulder to tip (m), for the sweep that keeps the tip on its spot. */
const FLIPPER = RIG.bones.get("ArmL")!.head.distanceTo(RIG.bones.get("HandL")!.tail);
/** Azimuth of a front flipper as it is set down (rad): forward of straight out. */
const SET = 0.75;

/** Both front flippers heave together, as a turtle does on a beach, and the body slumps in between. */
export default defineMotion({
  name: { ja: "砂の上をはう", en: "Crawl" },
  seconds: 2.4,
  loop: true,
  travel: TRAVEL,
  pose(t, rig) {
    const p = new Pose();
    const pulling = t < PULL;
    const u = pulling ? t / PULL : (t - PULL) / (1 - PULL);
    const gone = pulling ? smooth(u) : 1 - smooth(u);
    const heave = pulling ? Math.sin(Math.PI * u) ** 2 : 0;
    const raised = pulling ? 0 : Math.sin(Math.PI * u) ** 2;
    const rest = rig.bones.get("Body")!.head;

    // The body moves while the flippers pull and waits while they come round.
    p.move = [0, LOW - rest.y + 0.07 * heave, TRAVEL * ((pulling ? smooth(u) : 1) - t)];
    p.add("Body", -0.12 * heave);
    p.add("Neck1", 0.06 - 0.2 * heave - 0.1 * raised);
    p.add("Head", 0.05 - 0.1 * heave);
    p.add("Tail1", -0.1);

    const azimuth = Math.acos(Math.cos(SET) - (TRAVEL / FLIPPER) * gone);
    // The shoulder rises with the heave, so the flipper reaches further down to stay on the sand.
    const low = -0.14 * heave;
    for (const [side, sign] of [["L", 1], ["R", -1]] as const) {
      const front: Aim[] = [
        [sign * (azimuth - 0.25), -0.42 + low + 0.75 * raised],
        [sign * azimuth, -0.25 + low + 0.65 * raised],
        [sign * (azimuth + 0.2), -0.06 + 0.4 * raised],
      ];
      aimChain(p, rig, ["Arm" + side, "Fore" + side, "Hand" + side], front);
      // The hind flippers shove along, half spread behind.
      const back = 2.25 + 0.55 * gone;
      aimChain(p, rig, ["Thigh" + side, "Shin" + side, "Foot" + side], [
        [sign * (back - 0.1), -0.42 - low],
        [sign * back, -0.3 + 0.3 * raised],
        [sign * (back + 0.1), -0.08 + 0.3 * raised],
      ]);
    }
    return p;
  },
});
