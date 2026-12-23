import { AnimationClip, type KeyframeTrack, Quaternion, QuaternionKeyframeTrack, VectorKeyframeTrack } from "three";
import { solve, type Solved } from "./gait.ts";
import type { Motion } from "./motion.ts";
import type { Rig } from "./rig.ts";

/**
 * Samples a motion into a clip for three's `AnimationMixer` or a GLB file.
 * The motion stays on the spot: `travel` is not baked.
 */
export function bake(rig: Rig, motion: Motion, fps = 30): AnimationClip {
  const frames = Math.max(1, Math.round(motion.seconds * fps));
  const times: number[] = [];
  const poses: Solved[] = [];
  for (let i = 0; i <= frames; i++) {
    times.push((i / frames) * motion.seconds);
    poses.push(solve(rig, motion.pose(i / frames, rig)));
  }

  const tracks: KeyframeTrack[] = [...rig.bones.keys()].map((name) => {
    let before = new Quaternion();
    const values = poses.flatMap((pose) => {
      const q = pose.turns.get(name)!.clone();
      // q and -q are the same turn; keep neighbouring keys on the same side.
      if (before.dot(q) < 0) q.set(-q.x, -q.y, -q.z, -q.w);
      before = q;
      return q.toArray();
    });
    return new QuaternionKeyframeTrack(`${name}.quaternion`, times, values);
  });
  const rest = rig.bones.get(rig.rootName)!.head;
  const roots = poses.flatMap((pose) => rest.clone().add(pose.shift).toArray());
  tracks.push(new VectorKeyframeTrack(`${rig.rootName}.position`, times, roots));

  return new AnimationClip(motion.name.en, motion.seconds, tracks);
}
