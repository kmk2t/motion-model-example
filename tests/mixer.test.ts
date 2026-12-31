import { describe, expect, it } from "vitest";
import { creatures } from "../src/creatures/index.ts";
import { blend, Mixer } from "../src/lib/blend.ts";
import { solve } from "../src/lib/gait.ts";
import { smooth } from "../src/lib/pose.ts";
import { createRig } from "../src/lib/rig.ts";
import { hasFeet } from "./changes.ts";

const swimmers = creatures.filter(({ creature }) => !hasFeet(creature));

describe.each(swimmers)("changing the motion of the $id", ({ creature, motions }) => {
  const rig = createRig(creature.rig);
  const a = Object.values(motions).find((motion) => motion.loop)!;
  const b = Object.values(motions).find((motion) => motion !== a)!;

  it("mixes the turns of the bones, as there are no feet to keep", () => {
    const mixer = new Mixer(rig);
    mixer.play(a);
    mixer.update(0.5);
    mixer.play(b);
    mixer.update(0.1);
    const s = smooth(0.1 / mixer.seconds);
    const shares = [b.loop ? mixer.time / b.seconds : (0.6 % a.seconds) / a.seconds, mixer.time / b.seconds];
    const [left, entered] = [a, b].map((m, i) => solve(rig, m.pose(shares[i]!, rig)));
    for (const [name, turn] of mixer.pose!.turns) {
      expect(turn.angleTo(left!.turns.get(name)!.clone().slerp(entered!.turns.get(name)!, s)), name).toBeCloseTo(0);
    }
    expect(blend(rig, left!, entered!, s).shift.distanceTo(mixer.pose!.shift)).toBeCloseTo(0);
  });
});

describe("Mixer", () => {
  const { creature, motions } = creatures.find((c) => c.id === "rex")!;
  const rig = createRig(creature.rig);

  it("returns the distance the motion travels", () => {
    const mixer = new Mixer(rig);
    mixer.play(motions.walk!);
    let moved = 0;
    for (let i = 0; i < 60; i++) moved += mixer.update(motions.walk!.seconds / 60);
    expect(moved).toBeCloseTo(motions.walk!.travel);
  });

  it("is the next motion alone once the change is over", () => {
    const mixer = new Mixer(rig);
    mixer.play(motions.walk!);
    mixer.update(0.4);
    mixer.play(motions.roar!);
    for (let i = 0; i < 90; i++) mixer.update(1 / 60);
    const alone = solve(rig, motions.roar!.pose(mixer.time / motions.roar!.seconds, rig));
    for (const [name, turn] of alone.turns) expect(mixer.pose!.turns.get(name)!.angleTo(turn), name).toBeCloseTo(0);
    expect(mixer.weight).toBe(1);
  });

  it("stops at the end of a motion that does not loop", () => {
    const mixer = new Mixer(rig);
    mixer.play(motions.roar!);
    mixer.update(motions.roar!.seconds + 1);
    expect(mixer.time).toBe(motions.roar!.seconds);
  });
});
