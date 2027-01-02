// The detail screen: one creature, a camera that can be turned and a player.
import { PerspectiveCamera, Timer, Vector3, type WebGLRenderer } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { Entry } from "../creatures/index.ts";
import { write } from "../lib/blend.ts";
import { createModel, createStage, frame, quarter, type Show } from "./model.ts";
import { createPlayer } from "./player.ts";

export type Side = "side" | "front" | "top" | "quarter";

/** How quickly the camera glides to the frame of another motion (1/s). */
const GLIDE = 7;
const UP = new Vector3(0, 1, 0);

interface Shown {
  entry: Entry;
  motion: string;
  stage: ReturnType<typeof createStage>;
  model: ReturnType<typeof createModel>;
  outlines: Map<string, Vector3[]>;
}

export function createView(host: HTMLElement, renderer: WebGLRenderer) {
  const camera = new PerspectiveCamera();
  const controls = new OrbitControls(camera, host);
  // Not below the ground.
  controls.maxPolarAngle = Math.PI / 2;
  const player = createPlayer();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  let shown: Shown | undefined;
  /** Where the camera was put last, or is on its way to. */
  let goal: ReturnType<typeof frame> | undefined;
  let gliding = false;
  /** The visitor zoomed or shifted the view: another motion leaves it alone. */
  let own = false;
  let show: Show = "both";
  let side: Side = "quarter";
  let playing = true;
  let speed = 1;

  function directionOf(next: Side): Vector3 {
    const front = shown?.entry.creature.front ?? 0;
    if (next === "side") return new Vector3(1, 0, 0).applyAxisAngle(UP, front);
    if (next === "front") return new Vector3(0, 0, 1).applyAxisAngle(UP, front);
    // Straight down has no "up" on screen; lean a hair so the way ahead points up or left.
    if (next === "top") return camera.aspect < 1 ? new Vector3(0, 1, -0.001) : new Vector3(0.001, 1, 0);
    return quarter(camera.aspect);
  }

  function fit(back: Vector3, glide = false) {
    if (!shown) return;
    const { model, motion, entry, outlines } = shown;
    let outline = outlines.get(motion);
    if (!outline) outlines.set(motion, (outline = model.outline(entry.motions[motion]!)));
    goal = frame(camera, outline, back);
    own = false;
    gliding = glide && !reduced.matches;
    if (!gliding) follow(1);
  }

  function follow(share: number) {
    if (!goal) return;
    controls.target.lerp(goal.target, share);
    camera.position.lerp(goal.position, share);
    if (camera.position.distanceTo(goal.position) < goal.position.distanceTo(goal.target) / 1000) gliding = false;
  }

  const back = () => camera.position.clone().sub(controls.target);
  controls.addEventListener("start", () => {
    gliding = false;
  });
  controls.addEventListener("end", () => {
    if (!goal) return;
    const distance = goal.position.distanceTo(goal.target);
    own = Math.abs(back().length() / distance - 1) > 0.02 || controls.target.distanceTo(goal.target) > distance * 0.02;
  });

  return {
    show(entry: Entry, motionId: string) {
      if (shown?.entry === entry) {
        shown.motion = motionId;
        if (!own) fit(back(), true);
        // Nothing would seem to happen if a stopped player waited at the start of the mix.
        player.play(entry.motions[motionId]!, playing ? "mix" : "cut");
        return;
      }
      shown?.model.dispose();
      shown?.stage.ground.dispose();
      const stage = createStage(entry.creature);
      const model = createModel(entry.creature);
      model.setShow(show);
      stage.scene.add(model.group);
      shown = { entry, motion: motionId, stage, model, outlines: new Map() };
      camera.fov = stage.camera.fov;
      camera.near = stage.camera.near;
      camera.far = stage.camera.far;
      camera.updateProjectionMatrix();
      controls.minDistance = stage.size / 2;
      controls.maxDistance = stage.size * 12;
      fit(directionOf(side));
      player.play(entry.motions[motionId]!, "restart");
    },
    setShow(next: Show) {
      show = next;
      shown?.model.setShow(next);
    },
    setSide(next: Side) {
      side = next;
      fit(directionOf(next));
    },
    setPlaying(next: boolean) {
      playing = next;
    },
    still(t: number) {
      playing = false;
      player.seek(t);
    },
    setSpeed(next: number) {
      speed = next;
    },
    setBlendSeconds: player.setBlendSeconds,
    step(frames: number) {
      playing = false;
      player.advance(frames / 30);
    },
    clock: player.clock,
    mixed: player.mixed,
    frame(delta: number) {
      if (!shown) return;
      const { clientWidth: w, clientHeight: h } = host;
      if (!w || !h) return;
      const canvas = renderer.domElement;
      if (canvas.clientWidth !== w || canvas.clientHeight !== h || camera.aspect !== w / h) {
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        fit(back());
      }
      if (playing) player.advance(delta * speed);
      if (gliding) follow(1 - Math.exp(-delta * GLIDE));
      const solved = player.pose(shown.model.rig);
      if (solved) write(shown.model.rig, solved);
      shown.stage.ground.move(player.distance(), playing ? player.speed() * speed : 0);
      controls.update();
      renderer.setScissorTest(false);
      renderer.render(shown.stage.scene, camera);
    },
  };
}

export type View = ReturnType<typeof createView>;
export const createTimer = () => {
  const timer = new Timer();
  timer.connect(document);
  return () => {
    timer.update();
    return Math.min(timer.getDelta(), 0.1);
  };
};
