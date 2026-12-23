import { describe, expect, it } from "vitest";
import { creatures } from "../src/creatures/index.ts";
import { bake } from "../src/lib/bake.ts";
import { blend } from "../src/lib/blend.ts";
import { solve, type Solved } from "../src/lib/gait.ts";
import { createRig } from "../src/lib/rig.ts";

const { creature, motions } = creatures.find((c) => c.id === "rex")!;
const motion = motions.walk!;
const rig = createRig(creature.rig);

function expectSame(actual: Solved, expected: Solved) {
  for (const [name, q] of expected.turns) expect(actual.turns.get(name)!.angleTo(q), name).toBeCloseTo(0);
  expect(actual.shift.distanceTo(expected.shift)).toBeCloseTo(0);
}

describe("blend", () => {
  const a = solve(rig, motion.pose(0.1, rig));
  const b = solve(rig, motion.pose(0.6, rig));

  it("gives the first pose at 0 and the second at 1", () => {
    expectSame(blend(rig, a, b, 0), a);
    expectSame(blend(rig, a, b, 1), b);
  });
});

describe("bake", () => {
  const clip = bake(rig, motion);

  it("has one track per bone and one for the root position", () => {
    expect(clip.tracks).toHaveLength(rig.bones.size + 1);
  });

  it("ends at the length of the motion", () => {
    for (const track of clip.tracks) expect(track.times.at(-1), track.name).toBeCloseTo(motion.seconds);
    expect(clip.duration).toBe(motion.seconds);
  });
});
