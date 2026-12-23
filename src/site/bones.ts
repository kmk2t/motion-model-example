// The bones as solid pieces: a ball at every joint and a spike along every bone.
import {
  BufferAttribute,
  type BufferGeometry,
  Color,
  CylinderGeometry,
  MeshLambertMaterial,
  Quaternion,
  SkinnedMesh,
  SphereGeometry,
  Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Rig } from "../lib/rig.ts";

// A hue no creature has, readable on the light and the dark background.
const JOINT = new Color(0xff2d95);
const BONE = new Color(0xff8ac4);
const UP = new Vector3(0, 1, 0);

/** One mesh, so a creature's whole skeleton is one draw call. `radius` is that of a joint (m). */
export function createBones(rig: Rig, radius: number): SkinnedMesh {
  const names = [...rig.bones.keys()];
  const pieces: BufferGeometry[] = [];

  const add = (piece: BufferGeometry, bone: string, color: Color) => {
    const count = piece.attributes.position!.count;
    const colors = new Float32Array(count * 3);
    const index = new Uint16Array(count * 4);
    const weight = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      color.toArray(colors, i * 3);
      index[i * 4] = names.indexOf(bone);
      weight[i * 4] = 1;
    }
    piece.setAttribute("color", new BufferAttribute(colors, 3));
    piece.setAttribute("skinIndex", new BufferAttribute(index, 4));
    piece.setAttribute("skinWeight", new BufferAttribute(weight, 4));
    pieces.push(piece);
  };
  const stick = (from: Vector3, to: Vector3, bone: string, thick: number, thin: number) => {
    const way = to.clone().sub(from);
    const length = way.length();
    if (length < radius / 2) return;
    const piece = new CylinderGeometry(thin, thick, length, 6);
    piece.applyQuaternion(new Quaternion().setFromUnitVectors(UP, way.normalize()));
    piece.translate(...from.clone().add(to).multiplyScalar(0.5).toArray());
    add(piece, bone, BONE);
  };

  for (const bone of rig.bones.values()) {
    const joint = new SphereGeometry(radius, 10, 8);
    joint.translate(...bone.head.toArray());
    add(joint, bone.name, JOINT);
    stick(bone.head, bone.tail, bone.name, radius * 0.75, radius * 0.3);
    // A hip or a shoulder sits away from the end of its parent: join them.
    const parent = bone.parent && rig.bones.get(bone.parent);
    if (parent && parent.tail.distanceTo(bone.head) > radius) {
      stick(parent.head, bone.head, parent.name, radius * 0.3, radius * 0.3);
    }
  }

  const mesh = new SkinnedMesh(
    mergeGeometries(pieces),
    // Counted as transparent only to be drawn after the see-through body.
    new MeshLambertMaterial({ vertexColors: true, transparent: true, emissive: 0x552238 }),
  );
  mesh.bind(rig.skeleton);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  // In front of the body, while the bones still hide each other.
  mesh.onBeforeRender = (renderer) => renderer.clearDepth();
  return mesh;
}
