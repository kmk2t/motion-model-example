import type { Creature, Motion } from "../lib/motion.ts";

export interface Entry {
  id: string;
  creature: Creature;
  /** Keyed by file name. */
  motions: Record<string, Motion>;
}

const creatureFiles = import.meta.glob<Creature>("./*/creature.ts", { eager: true, import: "default" });
const motionFiles = import.meta.glob<Motion>("./*/motions/*.ts", { eager: true, import: "default" });

export const creatures: Entry[] = Object.entries(creatureFiles)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([path, creature]) => {
    const id = path.split("/")[1]!;
    const prefix = `./${id}/motions/`;
    const motions = Object.fromEntries(
      Object.entries(motionFiles)
        .filter(([file]) => file.startsWith(prefix))
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([file, motion]) => [file.slice(prefix.length, -".ts".length), motion]),
    );
    return { id, creature, motions };
  });
