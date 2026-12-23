import {
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  MeshStandardMaterial,
  SkinnedMesh,
  Uint16BufferAttribute,
  Vector3,
} from "three";
import type { Rig } from "./rig.ts";

const SIDES = 8;

/** Where a ring sits instead of the head of its bone. The offsets are metres in the rest pose. */
export interface RingPlace {
  /** 0 is the head of the bone, 1 its tail. */
  along?: number;
  /** Away from the middle of the body; to the left on a bone without a side. */
  out?: number;
  up?: number;
  ahead?: number;
}

/** A ring at the head of a bone: [bone, half width, half height]. */
export type Ring = readonly [bone: string, width: number, height: number, place?: RingPlace];

export interface TubeSpec {
  color: string;
  rings: readonly Ring[];
  /** The direction of the width of every ring; without it +X, or +Z for a bone along X. */
  across?: readonly [number, number, number];
  /** [half width, half height] of a last ring at the tail of the last bone. */
  end?: readonly [number, number];
}

/** A tube naming bones without a side ("Thigh") is made for both sides. */
export type SkinSpec = readonly TubeSpec[];

export function createSkin(rig: Rig, spec: SkinSpec): SkinnedMesh {
  const position: number[] = [];
  const color: number[] = [];
  const skinIndex: number[] = [];
  const skinWeight: number[] = [];
  const index: number[] = [];
  const bones = [...rig.bones.keys()];

  const tube = (t: TubeSpec, side: string) => {
    const name = (n: string) => (rig.bones.has(n) ? n : n + side);
    const paint = new Color(t.color);
    const rings = t.rings.map(([n, w, h, { along = 0, out = 0, up = 0, ahead = 0 } = {}]) => {
      const bone = rig.bones.get(name(n));
      if (!bone) throw new Error(`unknown bone ${n} in skin`);
      const at = bone.head.clone().lerp(bone.tail, along).add(new Vector3(side === "R" ? -out : out, up, ahead));
      // Past the first quarter of a bone the skin follows that bone alone.
      return { bone, at, w, h, share: bone.parent ? Math.min(1, 0.5 + 2 * along) : 1 };
    });
    if (t.end) {
      const bone = rings[rings.length - 1]!.bone;
      rings.push({ bone, at: bone.tail, w: t.end[0], h: t.end[1], share: 1 });
    }

    const vertex = (p: Vector3, ring: (typeof rings)[number]) => {
      position.push(p.x, p.y, p.z);
      color.push(paint.r, paint.g, paint.b);
      const own = bones.indexOf(ring.bone.name);
      const parent = ring.share < 1 ? bones.indexOf(ring.bone.parent!) : own;
      skinIndex.push(own, parent, 0, 0);
      skinWeight.push(ring.share, 1 - ring.share, 0, 0);
      return position.length / 3 - 1;
    };

    const loops = rings.map((ring, i) => {
      const before = rings[Math.max(0, i - 1)]!.at;
      const after = rings[Math.min(rings.length - 1, i + 1)]!.at;
      const along = after.clone().sub(before).normalize();
      const across = new Vector3(...(t.across ?? [1, 0, 0]));
      if (!t.across && Math.abs(along.x) > 0.99) across.set(0, 0, 1);
      across.addScaledVector(along, -across.dot(along)).normalize();
      const up = along.clone().cross(across);
      return Array.from({ length: SIDES }, (_, k) => {
        const angle = (2 * Math.PI * (k + 0.5)) / SIDES;
        const p = ring.at
          .clone()
          .addScaledVector(across, Math.cos(angle) * ring.w)
          .addScaledVector(up, Math.sin(angle) * ring.h);
        return vertex(p, ring);
      });
    });

    for (let i = 0; i + 1 < loops.length; i++) {
      for (let k = 0; k < SIDES; k++) {
        const a = loops[i]!;
        const b = loops[i + 1]!;
        const n = (k + 1) % SIDES;
        index.push(a[k]!, a[n]!, b[n]!, a[k]!, b[n]!, b[k]!);
      }
    }
    const first = vertex(rings[0]!.at, rings[0]!);
    const last = vertex(rings[rings.length - 1]!.at, rings[rings.length - 1]!);
    for (let k = 0; k < SIDES; k++) {
      const n = (k + 1) % SIDES;
      index.push(first, loops[0]![n]!, loops[0]![k]!);
      index.push(last, loops[loops.length - 1]![k]!, loops[loops.length - 1]![n]!);
    }
  };

  for (const t of spec) {
    const sided = t.rings.some(([n]) => !rig.bones.has(n));
    for (const side of sided ? ["L", "R"] : [""]) tube(t, side);
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(position, 3));
  geometry.setAttribute("color", new Float32BufferAttribute(color, 3));
  geometry.setAttribute("skinIndex", new Uint16BufferAttribute(skinIndex, 4));
  geometry.setAttribute("skinWeight", new Float32BufferAttribute(skinWeight, 4));
  geometry.setIndex(index);
  geometry.computeVertexNormals();

  const mesh = new SkinnedMesh(
    geometry,
    new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9, side: DoubleSide }),
  );
  mesh.bind(rig.skeleton);
  // three computes a skinned mesh's bounding sphere once, from the first drawn pose.
  mesh.frustumCulled = false;
  return mesh;
}
