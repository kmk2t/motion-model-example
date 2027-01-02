import { Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { creatures } from "../src/creatures/index.ts";
import { apply, solve } from "../src/lib/gait.ts";
import { createRig } from "../src/lib/rig.ts";

/** [creature, motion, loops] */
const ADDED = [
  ["elephant", "walk", true],
  ["elephant", "trumpet", false],
  ["elephant", "shower", false],
  ["crab", "sidle", true],
  ["crab", "wave", true],
  ["crab", "feed", true],
  ["gibbon", "swing", true],
  ["gibbon", "walk", true],
  ["gibbon", "pick", false],
] as const;

const STEPS = 100;
const times = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);

function find(id: string, name: string) {
  const entry = creatures.find((c) => c.id === id)!;
  return { rig: createRig(entry.creature.rig), motion: entry.motions[name]! };
}

/** Where the tip of a bone is when the motion is at `t`, in the space of the model (m). */
function tipAt(id: string, name: string, bone: string, t: number): Vector3 {
  const { rig, motion } = find(id, name);
  apply(rig, motion.pose(t, rig));
  rig.root.updateMatrixWorld(true);
  const { head, tail } = rig.bones.get(bone)!;
  return tail.clone().sub(head).applyMatrix4(rig.nodes.get(bone)!.matrixWorld);
}

const over = (id: string, name: string, bone: string) => times.map((t) => tipAt(id, name, bone, t));

describe.each(ADDED)("%s/%s", (id, name, loop) => {
  it("is listed and named in both languages", () => {
    const { motion } = find(id, name);
    const creature = creatures.find((c) => c.id === id)!.creature;
    for (const label of [creature.name, motion?.name]) {
      expect(label).toEqual({ ja: expect.stringMatching(/\S/), en: expect.stringMatching(/\S/) });
    }
    expect(motion.loop).toBe(loop);
  });

  // The list replays a one-shot, so it has to end where it began.
  it.skipIf(loop)("ends in the pose it starts in", () => {
    const { rig, motion } = find(id, name);
    const [first, last] = [solve(rig, motion.pose(0, rig)), solve(rig, motion.pose(1, rig))];
    for (const [bone, turn] of first.turns) expect(turn.angleTo(last.turns.get(bone)!), bone).toBeLessThan(0.01);
    expect(first.shift.distanceTo(last.shift)).toBeLessThan(0.005 * (rig.leg || rig.length));
  });
});

describe("what the motions show", () => {
  const heights = (id: string, name: string, bone: string) => over(id, name, bone).map((p) => p.y);

  it("the elephant raises its trunk over its head to trumpet", () => {
    const trunk = heights("elephant", "trumpet", "Trunk6");
    expect(trunk[0]!).toBeLessThan(1);
    expect(Math.max(...trunk)).toBeGreaterThan(Math.max(...heights("elephant", "trumpet", "Head")) + 0.5);
  });

  it("the elephant takes water from the ground and puts it over its back", () => {
    const tips = over("elephant", "shower", "Trunk6");
    expect(Math.min(...tips.map((p) => p.y))).toBeLessThan(0.3);
    expect(tips.some((p) => p.y > 2.8 && p.z < 1.6)).toBe(true);
  });

  it("the crab walks sideways: its face is a quarter turn from the way it goes", () => {
    const { motion } = find("crab", "sidle");
    expect(motion.travel).toBeGreaterThan(0);
    const right = tipAt("crab", "sidle", "EyeR", 0.3);
    const left = tipAt("crab", "sidle", "EyeL", 0.3);
    expect(Math.abs(left.z - right.z)).toBeGreaterThan(3 * Math.abs(left.x - right.x));
  });

  it("the crab waves the large claw high and keeps the small one low", () => {
    const large = heights("crab", "wave", "BigTop");
    expect(Math.max(...large) - Math.min(...large)).toBeGreaterThan(0.06);
    expect(Math.max(...large)).toBeGreaterThan(Math.max(...heights("crab", "wave", "SmallTop")) + 0.08);
  });

  it("the crab brings the small claw from the sand to its mouth", () => {
    const claw = heights("crab", "feed", "SmallTop");
    expect(Math.min(...claw)).toBeLessThan(0.015);
    expect(Math.max(...claw)).toBeGreaterThan(0.045);
  });

  it("the gibbon swings with no foot on the ground, one hand at a time holding still", () => {
    const { rig, motion } = find("gibbon", "swing");
    expect(motion.travel).toBeGreaterThan(0);
    for (const t of times) expect(Object.values(motion.pose(t, rig).loose)).toEqual([1, 1]);
    // The holding hand stays where it is in the world while the body goes under it.
    for (const [hand, from] of [["HandL", 0], ["HandR", 0.5]] as const) {
      const at = [0.08, 0.2, 0.32, 0.42].map((d) => {
        const p = tipAt("gibbon", "swing", hand, from + d);
        p.z += motion.travel * (from + d);
        return p;
      });
      for (const p of at) expect(p.distanceTo(at[0]!), hand).toBeLessThan(0.02);
    }
  });

  it("the gibbon walks on two legs with its hands above its shoulders", () => {
    for (const hand of ["HandL", "HandR"]) {
      expect(Math.min(...heights("gibbon", "walk", hand))).toBeGreaterThan(Math.max(...heights("gibbon", "walk", "Chest")));
    }
  });

  it("the gibbon hangs by one hand and brings the other to its mouth", () => {
    const { rig, motion } = find("gibbon", "pick");
    expect(Object.values(motion.pose(0.5, rig).loose)).toEqual([1, 1]);
    const gap = times.map((t) => tipAt("gibbon", "pick", "HandR", t).distanceTo(tipAt("gibbon", "pick", "Muzzle", t)));
    expect(Math.min(...gap)).toBeLessThan(0.1);
    const holding = over("gibbon", "pick", "HandL");
    for (const p of holding) expect(p.distanceTo(holding[0]!)).toBeLessThan(0.03);
  });
});
