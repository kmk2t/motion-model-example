import { describe, expect, it } from "vitest";
import { creatures } from "../src/creatures/index.ts";
import { apply, solve } from "../src/lib/gait.ts";
import { createRig } from "../src/lib/rig.ts";

const ADDED = [
  ["cat", "startle", false],
  ["gallimimus", "lookback", false],
  ["dog", "jump", false],
  ["gull", "drink", false],
  ["marmot", "sleep", false],
  ["triceratops", "getup", false],
  ["human", "sit", false],
  ["dog", "swim", true],
] as const;

function find(id: string, name: string) {
  const entry = creatures.find((c) => c.id === id)!;
  return { rig: createRig(entry.creature.rig), motion: entry.motions[name]! };
}

describe.each(ADDED)("%s/%s", (id, name, loop) => {
  it("is listed and named in both languages", () => {
    const { motion } = find(id, name);
    expect(motion?.name).toEqual({ ja: expect.stringMatching(/\S/), en: expect.stringMatching(/\S/) });
    expect(motion.loop).toBe(loop);
  });

  // The list replays a one-shot, so it has to end where it began.
  it.skipIf(loop)("ends in the pose it starts in", () => {
    const { rig, motion } = find(id, name);
    const [first, last] = [solve(rig, motion.pose(0, rig)), solve(rig, motion.pose(1, rig))];
    for (const [bone, turn] of first.turns) expect(turn.angleTo(last.turns.get(bone)!), bone).toBeLessThan(0.01);
    expect(first.shift.distanceTo(last.shift)).toBeLessThan(0.005 * rig.leg);
  });
});

const STEPS = 100;

/** Height of the root bone over the motion, as a ratio of its height in the rest pose. */
function heights(id: string, name: string): number[] {
  const { rig, motion } = find(id, name);
  const rest = rig.bones.get(rig.rootName)!.head.y;
  return Array.from({ length: STEPS + 1 }, (_, i) => 1 + solve(rig, motion.pose(i / STEPS, rig)).shift.y / rest);
}

describe("the order of the new motions", () => {
  it.each([
    ["marmot", "sleep"],
    ["human", "sit"],
  ])("%s/%s goes down from standing", (id, name) => {
    const y = heights(id, name);
    expect(y[0]!).toBeGreaterThan(0.85);
    expect(y[STEPS / 2]!).toBeLessThan(0.75);
  });

  it("the triceratops gets up from lying", () => {
    const y = heights("triceratops", "getup");
    expect(y[0]!).toBeLessThan(0.8);
    expect(y[STEPS / 2]!).toBeGreaterThan(0.9);
  });

  it("the dog crouches, leaves the ground and gives on landing", () => {
    const y = heights("dog", "jump");
    const top = y.indexOf(Math.max(...y));
    expect(y[top]!).toBeGreaterThan(1.3);
    expect(Math.min(...y.slice(0, top))).toBeLessThan(0.85);
    expect(Math.min(...y.slice(top))).toBeLessThan(0.85);
  });

  it("the gull puts its bill to the ground", () => {
    const { rig, motion } = find("gull", "drink");
    const bill = rig.bones.get("Bill")!;
    const tips = Array.from({ length: STEPS + 1 }, (_, i) => {
      apply(rig, motion.pose(i / STEPS, rig));
      rig.root.updateMatrixWorld(true);
      return bill.tail.clone().sub(bill.head).applyMatrix4(rig.nodes.get("Bill")!.matrixWorld).y;
    });
    expect(Math.min(...tips)).toBeLessThan(0.15 * bill.head.y);
  });

  it("the dog swims without standing on any foot", () => {
    const { rig, motion } = find("dog", "swim");
    for (let i = 0; i < 20; i++) expect(Object.values(motion.pose(i / 20, rig).loose)).toEqual([1, 1, 1, 1]);
  });
});
