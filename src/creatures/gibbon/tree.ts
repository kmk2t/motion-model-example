import { CylinderGeometry, IcosahedronGeometry, type Mesh, Quaternion, Vector3 } from "three";
import { solid } from "../../lib/prop.ts";

const BARK = "#7a5a3a";
const LEAVES = ["#5f8f3e", "#7bab4c"] as const;
const UP = new Vector3(0, 1, 0);

export function wood(from: Vector3, to: Vector3, startRadius: number, endRadius: number): Mesh {
  const way = to.clone().sub(from);
  const middle = from.clone().addScaledVector(way, 0.5);
  const geometry = new CylinderGeometry(endRadius, startRadius, way.length(), 7)
    .applyQuaternion(new Quaternion().setFromUnitVectors(UP, way.normalize()))
    .translate(middle.x, middle.y, middle.z);
  return solid(geometry, BARK);
}

export function leaf(from: Vector3, way: Vector3, length: number, shade: 0 | 1 = 0): Mesh {
  const along = way.clone().normalize();
  const geometry = new IcosahedronGeometry(1, 0)
    .scale(0.28 * length, 0.5 * length, 0.06 * length)
    .applyQuaternion(new Quaternion().setFromUnitVectors(UP, along))
    .translate(from.x + 0.5 * length * along.x, from.y + 0.5 * length * along.y, from.z + 0.5 * length * along.z);
  return solid(geometry, LEAVES[shade]);
}
