// Things a motion holds or works on, such as a wall, a box or a ball. They lie
// next to the bones in whatever the rig is drawn in, and show only while the
// bones hold the pose of that motion. A game with things of its own can leave
// them out.
import { type BufferGeometry, Group, Mesh, MeshStandardMaterial, Quaternion, Vector3 } from "three";
import { solve, type Solved } from "./gait.ts";
import { Foot, type Pose, smooth, turned } from "./pose.ts";
import type { Rig } from "./rig.ts";

/** A thing is gone when a bone is this far from where its motion has it (rad), or the body this far (per rig length). */
const AWAY_RAD = 0.12;
const AWAY_ROOT_PER_LENGTH = 0.02;

/** A mesh of one colour, to build a thing from. */
export function solid(geometry: BufferGeometry, color: string): Mesh {
  return new Mesh(geometry, new MeshStandardMaterial({ color, roughness: 0.85, flatShading: true }));
}

class Prop extends Group {
  private readonly rig: Rig;
  /** The bones whose turns are the pose's alone: the legs are solved and the head may follow a gaze. */
  private readonly compared: string[];
  private pose?: Pose;
  private share = 0;

  constructor(rig: Rig, id: string) {
    super();
    this.rig = rig;
    this.name = `Prop:${id}`;
    const legs = new Set(rig.limbs.filter((l) => l.steps).flatMap((l) => l.bones));
    this.compared = [...rig.bones.keys()].filter((name) => name !== rig.headName && !legs.has(name));
    this.visible = false;
  }

  hold(pose: Pose, share: number): void {
    this.pose = pose;
    this.share = share;
  }

  /** Called before every drawing: the thing is there as far as the bones are in the pose. */
  override updateMatrixWorld(force?: boolean): void {
    const { rig, pose } = this;
    if (pose) {
      const rest = rig.bones.get(rig.rootName)!.head;
      let away = rig.root.position.distanceTo(rest.clone().add(new Vector3(...pose.move))) / (AWAY_ROOT_PER_LENGTH * rig.length);
      for (const name of this.compared) {
        away = Math.max(away, rig.nodes.get(name)!.quaternion.angleTo(turned(...(pose.turn[name] ?? [0, 0, 0]))) / AWAY_RAD);
      }
      const share = this.share * (1 - smooth(away));
      this.visible = share > 0.01;
      this.traverse((part) => {
        if (!(part instanceof Mesh)) return;
        const paint = part.material as MeshStandardMaterial;
        paint.transparent = share < 0.99;
        paint.opacity = share;
      });
    }
    super.updateMatrixWorld(force);
  }
}

const props = new WeakMap<Rig, Map<string, Prop>>();

/**
 * The thing `id` of a motion, made by `build` the first time, for the motion to
 * place. `share` from 0 to 1 is how far it is there in this pose. Nothing is
 * returned until the bones are part of a model.
 */
export function prop(rig: Rig, id: string, pose: Pose, share: number, build: () => Mesh[]): Group | undefined {
  const model = rig.root.parent;
  if (!model) return;
  let made = props.get(rig);
  if (!made) props.set(rig, (made = new Map()));
  let thing = made.get(id);
  if (!thing) {
    thing = new Prop(rig, id);
    thing.add(...build());
    made.set(id, thing);
  }
  if (thing.parent !== model) model.add(thing);
  thing.hold(pose, share);
  return thing;
}

/** How far a solved pose has turned a bone from its rest, in the space of the model. */
export function turnOf(rig: Rig, solved: Solved, bone: string): Quaternion {
  const turn = new Quaternion();
  for (let at: string | null = bone; at; at = rig.bones.get(at)!.parent) turn.premultiply(solved.turns.get(at)!);
  return turn;
}

/** Where a point has got to that moves with `bone` and is at `point` in the rest pose. */
export function carried(rig: Rig, solved: Solved, bone: string, point: Vector3): Vector3 {
  const { parent, head } = rig.bones.get(bone)!;
  const from = parent ? carried(rig, solved, parent, head) : head.clone().add(solved.shift);
  return point.clone().sub(head).applyQuaternion(turnOf(rig, solved, bone)).add(from);
}

/**
 * For legs that `pose` lets go of, as far as `share`: tells their feet where
 * the bones have them, so that a change of motion brings them down from there.
 */
export function liftedFeet(rig: Rig, pose: Pose, thighs: readonly string[], share: number): void {
  for (const thigh of thighs) {
    pose.loose[thigh] = share;
    pose.feet[thigh] = new Foot();
  }
  if (share <= 0) return;
  const solved = solve(rig, pose);
  const turns = new Map([...solved.turns, ...solved.free]);
  for (const thigh of thighs) {
    const [, , heel, toes] = rig.limbs.find((l) => l.bones[0] === thigh)!.bones;
    const bone = rig.bones.get(toes ?? heel!)!;
    const rest = toes ? bone.head : bone.tail;
    const at = carried(rig, { ...solved, turns }, bone.name, rest);
    const sign = thigh.endsWith("L") ? 1 : -1;
    const high = Math.max(at.y - rest.y, 0.01 * rig.leg);
    pose.feet[thigh] = new Foot(share * (at.z - rest.z), share * high, 0, 0, share * sign * (at.x - rest.x));
  }
}
