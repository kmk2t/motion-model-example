import { WebGLRenderer } from "three";
import { creatures, type Entry } from "../creatures/index.ts";
import { createCodePanel } from "./code.ts";
import { lang, t } from "./lang.ts";
import { createList } from "./list.ts";
import { applyStill } from "./still.ts";
import "./style.css";
import { createUi } from "./ui.ts";
import { createTimer, createView } from "./view.ts";

declare global {
  interface Window {
    /** For `tools/glb-check.mjs`. */
    exportGlb(id: string): Promise<ArrayBuffer>;
    readGlb(buffer: ArrayBuffer): Promise<{ animations: string[]; bones: number }>;
    boneCount(id: string): number | undefined;
  }
}

document.documentElement.lang = lang;
document.title = t("title");

const element = <T extends HTMLElement>(id: string) => document.querySelector<T>(`#${id}`)!;
const entries = creatures.filter((c) => Object.keys(c.motions).length > 0);
const entryOf = (id: string) => entries.find((e) => e.id === id)!;

const renderer = new WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

const stage = element("stage");
const view = createView(stage, renderer);
const list = createList(element("list"), entries, renderer);
const openCode = createCodePanel(element<HTMLDialogElement>("code"));
// The exporter is only loaded when it is asked for.
const glb = () => import("./glb.ts");
const ui = createUi(element<HTMLFormElement>("controls"), stage, entries, view, {
  code: openCode,
  async glb(entry: Entry) {
    const { buildGlb, download } = await glb();
    download(await buildGlb(entry), `${entry.id}.glb`);
  },
});

window.exportGlb = async (id) => (await glb()).buildGlb(entryOf(id));
window.readGlb = async (buffer) => (await glb()).readGlb(buffer);
window.boneCount = (id) => {
  const { rig } = entryOf(id).creature;
  const named = (chain: typeof rig.spine = []) => Math.max(0, chain.length - 1);
  const limbs = (rig.limbs ?? []).reduce((sum, limb) => sum + 2 * limb.bones.length, 0);
  return named(rig.spine) + named(rig.tail) + (rig.extra?.length ?? 0) + limbs;
};

let detail = false;
/** Where the list was left. */
let listScroll = 0;

/** `#/` is the list, `#/<creature>[/<motion>]` a motion. */
function route() {
  const [, creatureId, motionId] = location.hash.split("/");
  const entry = entries.find((e) => e.id === creatureId);
  if (entry && !detail) listScroll = scrollY;
  const back = !entry && detail;
  detail = !!entry;
  document.body.dataset.screen = detail ? "detail" : "list";
  if (detail) stage.append(renderer.domElement);
  else list.enter();
  if (back) scrollTo(0, listScroll);
  element<HTMLDialogElement>("code").close();
  if (!entry) return;
  const motion = motionId && entry.motions[motionId] ? motionId : Object.keys(entry.motions)[0]!;
  history.replaceState(null, "", `#/${entry.id}/${motion}`);
  ui.show(entry, motion);
}
addEventListener("hashchange", route);
route();
const still = applyStill(view);

const delta = createTimer();
renderer.setAnimationLoop(() => {
  const dt = delta();
  if (!detail) return list.frame(dt);
  view.frame(dt);
  ui.frame();
  if (still) document.body.dataset.still = "ready";
});
