import { Group, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { creatures } from "../src/creatures/index.ts";
import { apply, solve } from "../src/lib/gait.ts";
import { createRig, type Rig } from "../src/lib/rig.ts";

const ADDED = [
  ["lizard", "climb", true],
  ["triceratops", "push", true],
  ["cat", "carry", true],
  ["human", "throw", false],
  ["rabbit", "crouch", false],
  ["turtle", "crawl", true],
  ["snake", "die", false],
  ["horse", "victory", false],
] as const;

function find(id: string, name: string) {
  const entry = creatures.find((c) => c.id === id)!;
  return { rig: createRig(entry.creature.rig), motion: entry.motions[name]! };
}

const STEPS = 100;
const times = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);

/** Where the tip of a bone is when the motion is at `t`, in the space of the model (m). */
function tipAt(id: string, name: string, bone: string, t: number): Vector3 {
  const { rig, motion } = find(id, name);
  apply(rig, motion.pose(t, rig));
  rig.root.updateMatrixWorld(true);
  const { head, tail } = rig.bones.get(bone)!;
  return tail.clone().sub(head).applyMatrix4(rig.nodes.get(bone)!.matrixWorld);
}

const over = (id: string, name: string, bone: string) => times.map((t) => tipAt(id, name, bone, t));

/** Height of the root bone over the motion, as a ratio of its height in the rest pose. */
function heights(id: string, name: string): number[] {
  const { rig, motion } = find(id, name);
  const rest = rig.bones.get(rig.rootName)!.head.y;
  return times.map((t) => 1 + solve(rig, motion.pose(t, rig)).shift.y / rest);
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
    expect(first.shift.distanceTo(last.shift)).toBeLessThan(0.005 * (rig.leg || rig.length));
  });
});

describe("what the motions show", () => {
  it("the lizard climbs upright, head above the tail and no foot standing", () => {
    const { rig, motion } = find("lizard", "climb");
    expect(tipAt("lizard", "climb", "Head", 0).y - tipAt("lizard", "climb", "Tail1", 0).y).toBeGreaterThan(0.2);
    expect(Object.values(motion.pose(0.3, rig).loose)).toEqual([1, 1, 1, 1]);
  });

  it("the triceratops pushes forward with its head held low", () => {
    expect(find("triceratops", "push").motion.travel).toBeGreaterThan(0);
    expect(Math.max(...over("triceratops", "push", "Neck2").map((p) => p.y))).toBeLessThan(1.8);
  });

  it("the cat carries with its head held higher than when it walks", () => {
    expect(find("cat", "carry").motion.travel).toBeGreaterThan(0);
    const low = (name: string) => Math.min(...over("cat", name, "Neck2").map((p) => p.y));
    expect(low("carry")).toBeGreaterThan(low("walk") + 0.03);
  });

  it("the human draws the right hand back and then throws it far ahead", () => {
    const z = over("human", "throw", "HandR").map((p) => p.z);
    const back = z.indexOf(Math.min(...z));
    expect(z[back]!).toBeLessThan(-0.3);
    expect(Math.max(...z.slice(back))).toBeGreaterThan(0.4);
  });

  it("the rabbit drops low with its ears laid back", () => {
    expect(heights("rabbit", "crouch")[STEPS / 2]!).toBeLessThan(0.7);
    const ear = (t: number) => tipAt("rabbit", "crouch", "EarTipL", t).y;
    expect(ear(0.5)).toBeLessThan(0.6 * ear(0));
  });

  it("the turtle crawls along the ground", () => {
    expect(find("turtle", "crawl").motion.travel).toBeGreaterThan(0);
    for (const y of heights("turtle", "crawl")) expect(y).toBeLessThan(0.15);
  });

  it("the snake ends up on its back", () => {
    const { rig, motion } = find("snake", "die");
    apply(rig, motion.pose(0.6, rig));
    rig.root.updateMatrixWorld(true);
    const up = new Vector3(0, 1, 0).transformDirection(rig.nodes.get("Neck")!.matrixWorld);
    expect(up.y).toBeLessThan(-0.9);
  });

  it("the horse rears up with its fore feet off the ground and its hind feet down", () => {
    const head = over("horse", "victory", "Head").map((p) => p.y);
    const top = head.indexOf(Math.max(...head));
    expect(head[top]!).toBeGreaterThan(head[0]! + 0.6);
    const { rig, motion } = find("horse", "victory");
    const { feet } = motion.pose(top / STEPS, rig);
    expect(feet.ArmL!.high).toBeGreaterThan(0.3 * rig.leg);
    expect(feet.ThighL!.high).toBe(0);
  });
});

/** The things a motion holds lie next to the bones, in whatever the rig is drawn in. */
describe.each([
  ["lizard", "climb", "walk"],
  ["triceratops", "push", "idle"],
  ["cat", "carry", "sit"],
  ["human", "throw", "idle"],
])("the prop of %s/%s", (id, name, other) => {
  const shown = (rig: Rig) => rig.root.parent!.children.filter((child) => child.name === `Prop:${name}` && child.visible).length;

  it("is there during the motion and gone in another one", () => {
    const { rig, motion } = find(id, name);
    const model = new Group();
    model.add(rig.root);
    apply(rig, motion.pose(0.3, rig));
    model.updateMatrixWorld(true);
    expect(shown(rig)).toBe(1);
    apply(rig, find(id, other).motion.pose(0.3, rig));
    model.updateMatrixWorld(true);
    expect(shown(rig)).toBe(0);
  });
});
