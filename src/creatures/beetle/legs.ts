import { type Pose, wave } from "../../lib/pose.ts";

export const TRIPODS: readonly (readonly [thigh: string, lands: number])[] = [
  ["FemurFL", 0],
  ["FemurMR", 0],
  ["FemurHL", 0],
  ["FemurFR", 0.5],
  ["FemurML", 0.5],
  ["FemurHR", 0.5],
];

export function feelers(p: Pose, t: number, times: number): void {
  for (const [side, sign] of [["L", 1], ["R", -1]] as const) {
    const late = side === "L" ? 0 : 0.3;
    p.add("Feeler" + side, 0.18 * wave(t, late, times), sign * 0.2 * wave(t, late + 0.2, times));
    p.add("Club" + side, 0.2 * wave(t, late + 0.15, times), sign * 0.2 * wave(t, late + 0.4, times));
  }
}
