// What both screens draw: the creature, its bones, the lights and the camera fit.
import {
  Box3,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  type MeshStandardMaterial,
  type Object3D,
  PerspectiveCamera,
  Scene,
  Vector3,
} from "three";
import { apply } from "../lib/gait.ts";
import type { Creature, Motion } from "../lib/motion.ts";
import { createRig, type Rig } from "../lib/rig.ts";
import { createSkin } from "../lib/skin.ts";
import { createBones } from "./bones.ts";
import { createGround } from "./ground.ts";

export type Show = "bones" | "body" | "both";

const SAMPLES = 8;
/** How solid the body is when the bones show through it. */
const GLASS = 0.55;
const UP = new Vector3(0, 1, 0);

export function createStage(creature: Creature) {
  const size = sizeOf(createRig(creature.rig));
  const scene = new Scene();
  const sun = new DirectionalLight(0xffffff, 2);
  sun.position.set(5, 10, 6);
  const ground = createGround(size);
  scene.add(new HemisphereLight(0xffffff, 0x555566, 1.6), sun, ground.mesh);
  return { scene, ground, size, camera: new PerspectiveCamera(35, 1, size / 50, size * 60) };
}

/** The longest side of the skeleton at rest (m). */
function sizeOf(rig: Rig): number {
  const points = [...rig.bones.values()].flatMap((bone) => [bone.head, bone.tail]);
  const span = (axis: "x" | "y" | "z") =>
    Math.max(...points.map((p) => p[axis])) - Math.min(...points.map((p) => p[axis]));
  return Math.max(span("x"), span("y"), span("z"));
}

export function createModel(creature: Creature) {
  const rig: Rig = createRig(creature.rig);
  const body = createSkin(rig, creature.skin);
  const paint = body.material as MeshStandardMaterial;
  const bones = createBones(rig, sizeOf(rig) * 0.011);

  // Lays down the depth of the body first, so that a see-through body shows its
  // outside only and not the tubes it is made of.
  const shell = createSkin(rig, creature.skin);
  const shellPaint = shell.material as MeshStandardMaterial;
  shellPaint.colorWrite = false;
  shellPaint.transparent = true;
  shell.renderOrder = -1;

  const group = new Group();
  group.add(rig.root, shell, body, bones);

  function setShow(show: Show) {
    const glass = show === "both";
    body.visible = show !== "bones";
    bones.visible = show !== "body";
    shell.visible = glass;
    paint.transparent = glass;
    paint.opacity = glass ? GLASS : 1;
    paint.needsUpdate = true;
  }
  setShow("both");

  // What motions have added next to the bones, see lib/prop.ts.
  const things = (): Object3D[] => group.children.filter((child) => child.name.startsWith("Prop:"));

  return {
    group,
    rig,
    setShow,
    /** Skinned vertices and things held over the whole of a motion, to frame the camera on. */
    outline(motion: Motion): Vector3[] {
      const points: Vector3[] = [];
      // The last pose of a motion that does not loop is held, so it has to fit as well.
      const last = motion.loop ? SAMPLES : SAMPLES - 1;
      for (let i = 0; i < SAMPLES; i++) {
        apply(rig, motion.pose(i / last, rig));
        group.updateMatrixWorld(true);
        for (let v = 0; v < body.geometry.attributes.position!.count; v++) {
          points.push(body.getVertexPosition(v, new Vector3()));
        }
        for (const thing of things()) {
          if (thing.visible) points.push(...corners(new Box3().setFromObject(thing)));
        }
      }
      return points;
    },
    dispose() {
      for (const mesh of [shell, body, bones]) {
        mesh.geometry.dispose();
        (mesh.material as MeshStandardMaterial).dispose();
      }
      for (const thing of things()) {
        thing.traverse((part) => {
          if (!(part instanceof Mesh)) return;
          part.geometry.dispose();
          (part.material as MeshStandardMaterial).dispose();
        });
      }
      rig.skeleton.dispose();
    },
  };
}

/**
 * Where to put the camera so that `points`, seen from the direction `back`,
 * sit in the middle of the frame and fill it.
 */
export function frame(camera: PerspectiveCamera, points: Vector3[], back: Vector3) {
  const margin = 1.06;
  const toEye = back.clone().normalize();
  const right = UP.clone().cross(toEye).normalize();
  const up = toEye.clone().cross(right);
  const tanV = Math.tan((camera.fov * Math.PI) / 360) / margin;
  const tanH = tanV * camera.aspect;

  const middle = new Vector3();
  for (const p of points) middle.add(p);
  middle.divideScalar(points.length);

  // A point is inside the frame when |offset - centre| <= tan * (distance - depth).
  const sides = [
    { axis: right, tan: tanH, high: -Infinity, low: Infinity },
    { axis: up, tan: tanV, high: -Infinity, low: Infinity },
  ];
  const p = new Vector3();
  for (const point of points) {
    p.copy(point).sub(middle);
    const depth = p.dot(toEye);
    for (const side of sides) {
      const at = p.dot(side.axis);
      side.high = Math.max(side.high, at + side.tan * depth);
      side.low = Math.min(side.low, at - side.tan * depth);
    }
  }
  const distance = Math.max(...sides.map((s) => (s.high - s.low) / (2 * s.tan)));
  const target = middle.clone();
  for (const side of sides) target.addScaledVector(side.axis, (side.high + side.low) / 2);
  return { target, position: target.clone().addScaledVector(toEye, distance) };
}

function corners({ min, max }: Box3): Vector3[] {
  return Array.from({ length: 8 }, (_, i) => new Vector3(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z));
}

/** The three-quarter view; a narrow frame looks more from the front, where the body is shorter. */
export function quarter(aspect: number): Vector3 {
  return aspect < 1 ? new Vector3(0.55, 0.22, 0.8) : new Vector3(0.82, 0.16, 0.55);
}
