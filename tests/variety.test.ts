import { describe, expect, it } from "vitest";
import { creatures } from "../src/creatures/index.ts";

const ADDED = {
  brachiosaurus: ["browse", "swipe", "walk"],
  horse: ["gallop", "trot", "victory", "walk"],
  lizard: ["climb", "pushup", "snap", "walk"],
  penguin: ["call", "slide", "walk"],
  rabbit: ["binky", "crouch", "groom", "hop"],
  spider: ["jump", "threat", "walk"],
};

describe.each(Object.entries(ADDED))("%s", (id, motions) => {
  const found = creatures.find((c) => c.id === id);

  it("is listed with its motions", () => {
    expect(Object.keys(found?.motions ?? {})).toEqual(motions);
  });

  it("is named in both languages", () => {
    const names = [found?.creature, ...Object.values(found?.motions ?? {})].map((n) => n?.name);
    for (const name of names) expect(name).toEqual({ ja: expect.stringMatching(/\S/), en: expect.stringMatching(/\S/) });
  });
});
