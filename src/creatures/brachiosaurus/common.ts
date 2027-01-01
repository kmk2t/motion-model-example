// Parts shared by the motions of this creature.
import { tailOf } from "../../lib/quadruped.ts";
import { createRig } from "../../lib/rig.ts";
import creature from "./creature.ts";

export const REST = createRig(creature.rig);

export const NECK = ["Neck1", "Neck2", "Neck3", "Neck4", "Neck5"];

export const tail = tailOf(REST, ["Tail1", "Tail2", "Tail3", "Tail4", "Tail5", "Tail6"]);
