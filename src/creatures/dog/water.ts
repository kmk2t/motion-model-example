// The water around a swimming dog: a round sheet with a wake, next to the bones
// in whatever the rig is drawn in. A game with water of its own can leave it out.
import { CircleGeometry, DoubleSide, Mesh, ShaderMaterial } from "three";
import { type Pose, smooth, turned } from "../../lib/pose.ts";
import type { Rig } from "../../lib/rig.ts";

/** Radius of the sheet, per leg. */
const FAR = 3.2;
/** The water is gone when a bone is this far from where the swimming pose has it (rad), or the body this far up or down (per leg). */
const AWAY = 0.7;
const AWAY_HEIGHT = 0.2;

const vertexShader = `
  varying vec2 at;
  void main() {
    at = position.xy * vec2(1.0, -1.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

// Lengths are in legs, x to the left and y forward from the middle of the body.
const fragmentShader = `
  uniform float moved, ripple, share;
  varying vec2 at;
  float line(float x, float width) {
    return 1.0 - smoothstep(width, width + 1.5 * fwidth(x), abs(x));
  }
  void main() {
    float away = length(at) / ${FAR.toFixed(1)};
    float shore = 1.0 - smoothstep(0.45, 1.0, away);
    // Small waves that the dog leaves behind.
    float wave = (at.y + moved) / ripple + 0.16 * sin(at.x * 5.0) + 0.1 * sin(at.x * 11.0 + 1.0);
    float crest = line(abs(fract(wave) - 0.5) - 0.02, 0.03) * smoothstep(0.1, 0.8, sin(at.x * 7.0 + floor(wave) * 2.4));
    // Two arms of the wake, from the chest back.
    float behind = 1.15 - at.y;
    float arm = abs(at.x) - 0.3 - 0.36 * behind;
    float wake = line(arm + 0.02 * sin(18.0 * behind), 0.035) * step(0.0, behind) * exp(-0.5 * behind);
    // Where the body meets the water.
    float ring = length(at / vec2(0.4, 1.25)) - 1.0;
    float foam = line(ring + 0.03 * sin(9.0 * atan(at.x, at.y)), 0.05) * 0.6;
    float white = clamp(crest * 0.45 + wake + foam, 0.0, 1.0);
    gl_FragColor = vec4(mix(vec3(0.24, 0.58, 0.74), vec3(0.95, 0.98, 1.0), white), share * shore * mix(0.42, 0.85, white));
  }`;

class Water extends Mesh<CircleGeometry, ShaderMaterial> {
  private readonly rig: Rig;
  private pose?: Pose;

  constructor(rig: Rig) {
    const uniforms = { moved: { value: 0 }, ripple: { value: 1 }, share: { value: 0 } };
    super(
      new CircleGeometry(FAR, 48),
      new ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, side: DoubleSide }),
    );
    this.rig = rig;
    this.name = "Water";
    this.rotation.x = -Math.PI / 2;
    this.scale.setScalar(rig.leg);
    // After the see-through body, before the bones.
    this.renderOrder = 0.5;
    this.visible = false;
  }

  /** `height` above the ground, `moved` how far the dog has swum and `ripple` from wave to wave (m). */
  hold(pose: Pose, height: number, moved: number, ripple: number): void {
    this.pose = pose;
    this.position.y = height;
    this.material.uniforms.moved!.value = moved / this.rig.leg;
    this.material.uniforms.ripple!.value = ripple / this.rig.leg;
  }

  /** Called before every drawing: the water is there as far as the bones swim. */
  override updateMatrixWorld(force?: boolean): void {
    const { rig, pose } = this;
    const height = rig.root.position.y - rig.bones.get(rig.rootName)!.head.y - (pose?.move[1] ?? 0);
    let away = pose ? Math.abs(height) / (AWAY_HEIGHT * rig.leg) : 1;
    for (const [name, turn] of Object.entries(pose?.turn ?? {})) {
      if (name !== rig.headName) away = Math.max(away, rig.nodes.get(name)!.quaternion.angleTo(turned(...turn)) / AWAY);
    }
    const share = 1 - smooth(away);
    this.material.uniforms.share!.value = share;
    this.visible = share > 0.01;
    super.updateMatrixWorld(force);
  }
}

const waters = new WeakMap<Rig, Water>();

/** Lays the water around the dog, once its bones are part of a model. */
export function water(rig: Rig, pose: Pose, height: number, moved: number, ripple: number): void {
  const model = rig.root.parent;
  if (!model) return;
  let sheet = waters.get(rig);
  if (!sheet) waters.set(rig, (sheet = new Water(rig)));
  if (sheet.parent !== model) model.add(sheet);
  sheet.hold(pose, height, moved, ripple);
}
