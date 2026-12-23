import { describe, expect, it } from "vitest";
import { creatures } from "../src/creatures/index.ts";
import { CHECK_IDS, checkMotion, type CheckId } from "../src/lib/check.ts";
import { known } from "./known.ts";

const OPTIONAL: CheckId[] = ["seam", "seamSpeed", "bend", "sway"];

const motions = creatures.flatMap((c) =>
  Object.entries(c.motions).map(([id, motion]) => ({ name: `${c.id}/${id}`, creature: c.creature, motion })),
);

it("lists the rex walking", () => {
  expect(creatures.find((c) => c.id === "rex")?.motions.walk).toBeDefined();
});

it("lists only existing motions as known failures", () => {
  expect(Object.keys(known).filter((name) => !motions.some((m) => m.name === name))).toEqual([]);
});

describe.each(motions)("$name", ({ name, creature, motion }) => {
  const results = checkMotion(creature, motion);

  it.for(CHECK_IDS)("passes the %s check", (id, { skip }) => {
    const found = results.filter((r) => r.id === id);
    if (!OPTIONAL.includes(id)) expect(found.length).toBeGreaterThan(0);
    if (known[name]?.includes(id)) {
      const failed = found.filter((r) => !(r.value <= r.limit));
      if (failed.length) skip(failed.map((r) => `${r.label}: ${r.value} (limit ${r.limit})`).join("; "));
      console.warn(`tests/known.ts: "${id}" of ${name} passes now, so it can be removed`);
    }
    for (const r of found) expect(r.value, `${r.label} (limit ${r.limit})`).toBeLessThanOrEqual(r.limit);
  });
});
