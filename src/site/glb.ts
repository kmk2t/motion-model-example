// A creature with its bones and every motion as one GLB file.
import { Group, SkinnedMesh } from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import type { Entry } from "../creatures/index.ts";
import { bake } from "../lib/bake.ts";
import { createRig } from "../lib/rig.ts";
import { createSkin } from "../lib/skin.ts";

export async function buildGlb({ id, creature, motions }: Entry): Promise<ArrayBuffer> {
  const rig = createRig(creature.rig);
  const group = new Group();
  group.name = id;
  group.add(rig.root, createSkin(rig, creature.skin));
  const animations = Object.entries(motions).map(([name, motion]) => {
    const clip = bake(rig, motion);
    clip.name = name;
    return clip;
  });
  return (await new GLTFExporter().parseAsync(group, { binary: true, animations })) as ArrayBuffer;
}

/** Reads a GLB back, to check what went into it. */
export async function readGlb(buffer: ArrayBuffer) {
  const { scene, animations } = await new GLTFLoader().parseAsync(buffer, "");
  let bones = 0;
  scene.traverse((o) => {
    if (o instanceof SkinnedMesh) bones = o.skeleton.bones.length;
  });
  return { animations: animations.map((a) => a.name), bones };
}

export function download(buffer: ArrayBuffer, name: string): void {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([buffer], { type: "model/gltf-binary" }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}
