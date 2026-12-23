// For creatures without legs: the body follows a curve, the root follows a path.
import type { Pose } from "./pose.ts";
import type { Chain, RigSpec } from "./rig.ts";

/**
 * Lays the spine and the tail along a curve. `offset(s)` is how far the body is
 * off its straight line, in body lengths: to the left for "side", up for "up".
 * `s` runs from 0 at the nose to 1 at the tail tip. The turns are added to the
 * pose, so a heading or a lean can be put on top.
 */
export function alongCurve(p: Pose, spec: RigSpec, plane: "side" | "up", offset: (s: number) => number): void {
  const nose = spec.spine.at(-1)![1][2];
  const root = spec.spine[0]![1][2];
  const length = nose - (spec.tail?.at(-1)?.[1][2] ?? root);
  const at = (z: number) => offset((nose - z) / length) * length;

  const bend = (chain: Chain, straight: number) => {
    let parent = straight;
    for (let i = 0; i + 1 < chain.length; i++) {
      const [a, b] = [chain[i]![1][2], chain[i + 1]![1][2]];
      const angle = Math.atan((at(b) - at(a)) / (b - a));
      if (plane === "side") p.add(chain[i]![0]!, 0, angle - parent);
      else p.add(chain[i]![0]!, parent - angle);
      parent = angle;
    }
  };
  bend(spec.spine, 0);
  const next = spec.spine[1]![1][2];
  bend(spec.tail ?? [], Math.atan((at(next) - at(root)) / (next - root)));

  p.move[plane === "side" ? 0 : 1] += at(root);
}

const PATH_STEPS = 32;

/**
 * Where something that always moves the way it faces has got to at `t`:
 * [left, forward]. `speed` is the distance per unit of `t`.
 */
export function pathTo(t: number, heading: (t: number) => number, speed: (t: number) => number): [number, number] {
  let [left, forward] = [0, 0];
  for (let i = 0; i < PATH_STEPS; i++) {
    const middle = ((i + 0.5) / PATH_STEPS) * t;
    const step = (speed(middle) * t) / PATH_STEPS;
    left += Math.sin(heading(middle)) * step;
    forward += Math.cos(heading(middle)) * step;
  }
  return [left, forward];
}
