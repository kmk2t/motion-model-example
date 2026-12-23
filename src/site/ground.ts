// The ground: a grid that runs under the creature and fades out around it.
import { DoubleSide, Mesh, PlaneGeometry, ShaderMaterial } from "three";

const STEPS = [5, 2, 1];
/** Every so many lines one is strong; it can still be followed when the others run too fast. */
const STRONG = 5;

/** A round cell (1, 2 or 5 times a power of ten) that fits about three times into the creature. */
function cellOf(size: number): number {
  const most = size / 3;
  const power = 10 ** Math.floor(Math.log10(most));
  return power * STEPS.find((step) => step * power <= most)!;
}

export function createGround(size: number) {
  const cell = cellOf(size);
  const far = size * 6;
  const uniforms = { cell: { value: cell }, far: { value: far }, moved: { value: 0 }, blur: { value: 0 } };
  const material = new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    vertexShader: `
      varying vec2 at;
      void main() {
        at = position.xy * vec2(1.0, -1.0);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform float cell, far, moved, blur;
      varying vec2 at;
      vec2 lines(float size, float width) {
        vec2 p = (at + vec2(0.0, moved)) / size;
        vec2 pixel = fwidth(at) / size;
        vec2 line = clamp(width - abs(fract(p + 0.5) - 0.5) / pixel + 0.5, 0.0, 1.0);
        return line * (1.0 - smoothstep(0.15, 0.5, pixel));
      }
      void main() {
        vec2 weak = lines(cell, 0.5) * vec2(1.0, 1.0 - blur);
        vec2 strong = lines(cell * ${STRONG}.0, 1.0);
        float line = max(max(weak.x, weak.y) * 0.45, max(strong.x, strong.y) * 0.75);
        gl_FragColor = vec4(vec3(0.5), line * (1.0 - smoothstep(0.3, 1.0, length(at) / far)));
      }`,
  });
  const mesh = new Mesh(new PlaneGeometry(far * 2, far * 2), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = -2;

  return {
    mesh,
    /** `distance` is how far the creature has gone (m), `speed` how fast it goes (m/s). */
    move(distance: number, speed: number) {
      uniforms.moved.value = distance % (cell * STRONG);
      // Lines that jump by a good part of a cell per frame seem to run backwards.
      const jump = Math.abs(speed) / 60 / cell;
      uniforms.blur.value = Math.min(1, Math.max(0, (jump - 0.12) / 0.2));
    },
    dispose() {
      mesh.geometry.dispose();
      material.dispose();
    },
  };
}
