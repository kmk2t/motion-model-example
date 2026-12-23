import { defineMotion } from "../../../lib/motion.ts";
import { track } from "../../../lib/pose.ts";
import { bow, lay, stand } from "../shared.ts";

const SECONDS = 3.2;

export default defineMotion({
  name: { ja: "ほえる", en: "Roar" },
  seconds: SECONDS,
  loop: false,
  travel: 0,
  pose(t, rig) {
    const now = t * SECONDS;
    // Sinks to draw breath, the chest rises first and the head follows, then a slow settling.
    const drop = track(now, [[0, 0], [0.65, 0.09], [1.2, 0.03], [2.3, 0.055], [SECONDS, 0]]);
    const pitch = track(now, [[0, 0], [0.6, 0.1], [1.15, -0.13], [2.3, -0.09], [SECONDS, 0]]);
    const down = track(now, [[0, 0], [0.7, 0.26], [1.25, -0.16], [2.35, -0.06], [SECONDS, 0]]);
    const head = track(now, [[0, 0], [0.75, 0.14], [1.35, -0.38], [2.3, -0.26], [2.9, 0]]);
    const mouth = track(now, [[0, 0], [0.7, 0.08], [1.25, 1], [2.25, 0.88], [2.75, 0]]);
    const shake = mouth * Math.sin(now * 47) * 0.012;
    return lay(stand(rig), rig, {
      drop,
      pitch,
      neck: bow(down, head + shake),
      mouth,
      twist: mouth * Math.sin((now - 0.7) * 3.6) * 0.14,
      tail: pitch * 0.8,
    });
  },
});
