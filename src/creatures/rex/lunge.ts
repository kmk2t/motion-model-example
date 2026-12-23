import { Pose, track, wave } from "../../lib/pose.ts";
import type { Rig } from "../../lib/rig.ts";
import { bump, foot, move, NECK, NECK_REACH, TAIL_ARCH, TAILS } from "./shared.ts";

/** The pose `now` seconds into the three second lunge. */
export function lunge(now: number, rig: Rig): Pose {
  const p = new Pose();
  const t = now / 3;
  const crouch = track(now, [[0, 0], [0.8, 1], [1.1, 1], [1.32, 0]]);
  const dive = track(now, [[1.08, 0], [1.5, 1], [1.8, 1], [2.45, 0]]);
  const sink = track(now, [[1.2, 0], [1.55, 1], [1.8, 0.9], [2.4, 0]]);
  move(p, rig, -0.28 * crouch + 0.9 * dive, 0, -0.18 - 0.42 * crouch - 0.22 * sink + 0.1 * bump(now, 1.32, 0.12));
  p.add("Hips", -0.02 + 0.02 * crouch + 0.155 * dive);
  p.add("Spine1", 0.05 * dive);
  p.add("Chest", 0.05 * dive);
  const ahead = track(now, [[0, -0.42], [1.1, -0.42], [1.5, 1.3], [1.9, 1.3], [2.4, -0.42], [3, -0.42]]);
  const high = 0.5 * bump(now, 1.3, 0.12) + 0.22 * bump(now, 2.15, 0.13);
  const heel = 0.1 + 0.5 * bump(now, 1.18, 0.12) - 0.2 * bump(now, 1.5, 0.1);
  p.feet = {
    ThighR: foot(rig, ahead, high, heel, 0.4 * bump(now, 1.25, 0.1), 0, 0.16),
    ThighL: foot(rig, 0.42, 0, -0.05 + 0.65 * dive, 0, 0, 0.12),
  };
  NECK.forEach((name, i) => p.add(name, NECK_REACH[i]! + (0.09 - 0.05 * i) * crouch + (0.02 + 0.01 * i) * dive));
  p.add("Head", -0.1 * crouch - 0.47 * dive);
  TAILS.forEach((name, i) => {
    p.add(name, TAIL_ARCH[i]! + 0.02 * crouch - (i < 5 ? 0.03 * dive : 0), 0.015 * wave(t, 0.05 * i, 2) * Math.sin(Math.PI * t));
  });
  for (const side of ["L", "R"]) {
    p.add("Arm" + side, -0.25 * dive + 0.2 * crouch);
    p.add("Fore" + side, -0.3 * dive);
  }
  return p;
}
