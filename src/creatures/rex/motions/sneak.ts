import { defineMotion } from "../../../lib/motion.ts";
import { lay } from "../shared.ts";
import walk from "./walk.ts";

const STALK = [0.26, 0.18, 0.04, -0.15, -0.29];

export default defineMotion({
  name: { ja: "忍ぶ", en: "Sneak" },
  seconds: 2.4,
  loop: true,
  travel: walk.travel,
  pose(t, rig) {
    return lay(walk.pose(t, rig), rig, { drop: 0.15, neck: STALK, tail: -0.12 });
  },
});
