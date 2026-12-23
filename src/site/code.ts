// The code panel: the motion file and how to play it in a game.
import type { Entry } from "../creatures/index.ts";
import { icon } from "./icons.ts";
import { t } from "./lang.ts";

const sources = import.meta.glob<string>("../creatures/*/motions/*.ts", { query: "?raw", import: "default" });

/** How long the button says that it copied (ms). */
const SAID_MS = 2000;

const sample = (creature: string, motion: string, loop: boolean) => `import { Group } from "three";
import { createRig } from "./lib/rig.ts";
import { createSkin } from "./lib/skin.ts";
import { apply } from "./lib/gait.ts";
import creature from "./creatures/${creature}/creature.ts";
import motion from "./creatures/${creature}/motions/${motion}.ts";

const rig = createRig(creature.rig);
const model = new Group();
model.add(rig.root, createSkin(rig, creature.skin));
scene.add(model);

let time = 0;
function update(delta: number) {
  time += delta;
  const t = ${loop ? "(time / motion.seconds) % 1" : "Math.min(1, time / motion.seconds)"};
  apply(rig, motion.pose(t, rig));
}
`;

export function createCodePanel(dialog: HTMLDialogElement) {
  dialog.innerHTML = `
    <form method="dialog">
      <h2 id="code-title">${t("code")}</h2>
      <button aria-label="${t("close")}" title="${t("close")}">${icon("close")}</button>
    </form>
    ${["file", "usage"]
      .map(
        (key) => `<section data-part="${key}">
          <header><h3></h3><button type="button" aria-live="polite">${t("copy")}</button></header>
          <pre tabindex="0"><code></code></pre>
        </section>`,
      )
      .join("")}`;

  const part = (key: string) => {
    const section = dialog.querySelector(`[data-part="${key}"]`)!;
    const code = section.querySelector("code")!;
    const button = section.querySelector("button")!;
    let timer = 0;
    const say = (word: "copy" | "copied" | "copyFailed") => {
      clearTimeout(timer);
      button.textContent = t(word);
      button.dataset.state = word;
      if (word !== "copy") timer = window.setTimeout(say, SAID_MS, "copy");
    };
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(code.textContent ?? "");
        say("copied");
      } catch {
        say("copyFailed");
      }
    });
    return (heading: string, text: string) => {
      section.querySelector("h3")!.textContent = heading;
      code.textContent = text;
      say("copy");
    };
  };
  const file = part("file");
  const usage = part("usage");

  return async (entry: Entry, motion: string) => {
    const path = `creatures/${entry.id}/motions/${motion}.ts`;
    file(path, (await sources[`../${path}`]?.()) ?? "");
    usage(t("usage"), sample(entry.id, motion, entry.motions[motion]!.loop));
    dialog.showModal();
    for (const pre of dialog.querySelectorAll("pre")) pre.scrollTo(0, 0);
  };
}
