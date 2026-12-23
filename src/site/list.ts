// The list screen: a card per motion, all drawn by one canvas with scissors.
import type { Vector3, WebGLRenderer } from "three";
import type { Entry } from "../creatures/index.ts";
import { apply } from "../lib/gait.ts";
import type { Motion } from "../lib/motion.ts";
import { label, t } from "./lang.ts";
import { createModel, createStage, frame, quarter } from "./model.ts";

const MOVING = 6;
/** Building a creature takes a while: no more are begun in a frame after this long (ms). */
const BUILD_MS = 6;

interface Card {
  entry: Entry;
  motion: Motion;
  link: HTMLAnchorElement;
  box: HTMLElement;
  visible: boolean;
  time: number;
  /** The time of the pose the bones are in. */
  posed?: number;
  drawn?: ReturnType<typeof createStage> & { model: ReturnType<typeof createModel>; outline: Vector3[] };
}

export function createList(host: HTMLElement, entries: Entry[], renderer: WebGLRenderer) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const cards: Card[] = [];
  const title = document.createElement("h1");
  title.textContent = t("title");
  const layer = document.createElement("div");
  layer.className = "layer";
  host.append(title, layer);

  for (const entry of entries) {
    const heading = document.createElement("h2");
    heading.textContent = label(entry.creature.name);
    const row = document.createElement("ul");
    for (const [id, motion] of Object.entries(entry.motions)) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = `#/${entry.id}/${id}`;
      const box = document.createElement("span");
      box.className = "preview";
      const name = document.createElement("span");
      name.textContent = label(motion.name);
      link.append(box, name);
      item.append(link);
      row.append(item);
      cards.push({ entry, motion, link, box, visible: false, time: 0 });
    }
    host.append(heading, row);
  }

  const seen = new IntersectionObserver((changes) => {
    for (const change of changes) {
      const card = cards.find((c) => c.box === change.target);
      if (card) card.visible = change.isIntersecting;
    }
  });
  for (const card of cards) seen.observe(card.box);

  function draw(card: Card) {
    if (!card.drawn) {
      const stage = createStage(card.entry.creature);
      const model = createModel(card.entry.creature);
      stage.scene.add(model.group);
      card.drawn = { ...stage, model, outline: model.outline(card.motion) };
    }
    return card.drawn;
  }

  /** The cards that move: one that is pointed at, then those nearest to the middle of the screen. */
  function pickMoving(shown: { card: Card; box: DOMRect }[], height: number): Set<Card> {
    if (reduced.matches) return new Set();
    const away = ({ card, box }: (typeof shown)[number]) =>
      card.link.matches(":hover, :focus-visible") ? -1 : Math.abs(box.top + box.height / 2 - height / 2);
    const near = shown.map((s) => ({ card: s.card, away: away(s) })).sort((a, b) => a.away - b.away);
    return new Set(near.slice(0, MOVING).map((s) => s.card));
  }

  return {
    frame(delta: number) {
      const canvas = renderer.domElement;
      // The canvas is laid out as tall as the screen without the browser's bars.
      const { clientWidth: width, clientHeight: height } = layer;
      if (canvas.clientWidth !== width || canvas.clientHeight !== height) renderer.setSize(width, height);
      // It scrolls with the page and is moved back here, so a drawing never slips off its card.
      layer.style.translate = `0 ${scrollY}px`;
      const origin = layer.getBoundingClientRect();
      renderer.setScissorTest(false);
      renderer.clear();
      renderer.setScissorTest(true);

      const shown = cards
        .filter((card) => card.visible)
        .map((card) => ({ card, box: card.box.getBoundingClientRect() }))
        .filter(({ box }) => box.width && box.height);
      const moving = pickMoving(shown, innerHeight);
      for (const card of cards) card.link.toggleAttribute("data-moving", moving.has(card));

      const start = performance.now();
      for (const { card, box } of shown) {
        if (!card.drawn && performance.now() - start > BUILD_MS) continue;
        const { scene, camera, ground, model, outline } = draw(card);
        if (camera.aspect !== box.width / box.height) {
          camera.aspect = box.width / box.height;
          camera.updateProjectionMatrix();
          const fitted = frame(camera, outline, quarter(camera.aspect));
          camera.position.copy(fitted.position);
          camera.lookAt(fitted.target);
        }
        const { motion } = card;
        if (moving.has(card)) card.time += delta;
        if (card.posed !== card.time) {
          const length = motion.seconds + (motion.loop ? 0 : 1);
          const speed = motion.travel / motion.seconds;
          apply(model.rig, motion.pose(Math.min(1, (card.time % length) / motion.seconds), model.rig));
          ground.move(speed * card.time, speed);
          card.posed = card.time;
        }
        const left = box.left - origin.left;
        const bottom = height - (box.bottom - origin.top);
        renderer.setViewport(left, bottom, box.width, box.height);
        renderer.setScissor(left, bottom, box.width, box.height);
        renderer.render(scene, camera);
      }
    },
    /** Takes the canvas back from the detail screen. */
    enter() {
      layer.append(renderer.domElement);
    },
  };
}
