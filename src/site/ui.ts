import type { Entry } from "../creatures/index.ts";
import { icon } from "./icons.ts";
import { label, t } from "./lang.ts";
import type { Show } from "./model.ts";
import type { Side, View } from "./view.ts";

const SHOWS: Show[] = ["bones", "body", "both"];
const SIDES: Side[] = ["side", "front", "top", "quarter"];

export interface Actions {
  code(entry: Entry, motion: string): void;
  glb(entry: Entry): Promise<void>;
}

export function createUi(
  form: HTMLFormElement,
  stage: HTMLElement,
  entries: Entry[],
  view: View,
  actions: Actions,
) {
  const iconButton = (name: string, content: string, aria: string) =>
    `<button type="button" name="${name}" aria-label="${aria}" title="${aria}">${content}</button>`;
  const choice = (name: string, value: string, text: string, checked = false) =>
    `<label class="choice"><input type="radio" name="${name}" value="${value}" ${checked ? "checked" : ""} />${text}</label>`;
  form.innerHTML = `
    <div class="row">
      <a class="button" href="#/" aria-label="${t("list")}" title="${t("list")}">${icon("list")}</a>
      <select name="creature" aria-label="${t("creature")}"></select>
      <button type="button" name="code">${t("code")}</button>
      ${iconButton("glb", `${icon("save")}GLB`, t("save"))}
    </div>
    <div class="motions" role="radiogroup" aria-label="${t("motion")}"></div>
    <div class="row">
      ${iconButton("back", icon("back"), t("stepBack"))}
      ${iconButton("playing", icon("pause"), t("pause"))}
      ${iconButton("forward", icon("forward"), t("stepForward"))}
      <label class="slider"><span>${t("speed")}</span>
        <input type="range" name="speed" min="0.1" max="2" step="0.1" value="1" /><output name="speedValue"></output></label>
    </div>
    <label class="slider"><span>${t("blend")}</span>
      <input type="range" name="blend" min="0" max="1" step="0.05" value="0.3" /><output name="blendValue"></output></label>
    <fieldset>
      <legend>${t("view")}</legend>
      ${SIDES.map((s) => `<button type="button" name="side" value="${s}">${t(s)}</button>`).join("")}
    </fieldset>
    <fieldset>
      <legend>${t("show")}</legend>
      ${SHOWS.map((s) => choice("show", s, t(s), s === "both")).join("")}
    </fieldset>`;
  const field = <T extends Element>(name: string) => form.elements.namedItem(name) as unknown as T;
  const button = field<HTMLButtonElement>("playing");
  const creatureSelect = field<HTMLSelectElement>("creature");
  const motionChoices = form.querySelector<HTMLElement>(".motions")!;
  const time = document.createElement("span");
  time.className = "time";
  stage.append(time);
  const glbButton = field<HTMLButtonElement>("glb");

  let playing = true;
  function setPlaying(next: boolean) {
    playing = next;
    view.setPlaying(next);
    button.innerHTML = icon(next ? "pause" : "play");
    button.ariaLabel = button.title = next ? t("pause") : t("play");
  }

  function slider(name: "speed" | "blend", text: (value: number) => string, set: (value: number) => void) {
    const input = field<HTMLInputElement>(name);
    const output = field<HTMLOutputElement>(`${name}Value`);
    const sync = () => {
      output.value = text(input.valueAsNumber);
      input.ariaValueText = output.value;
      set(input.valueAsNumber);
    };
    input.addEventListener("input", sync);
    sync();
  }
  slider("speed", (v) => `${v.toFixed(1)}×`, view.setSpeed);
  slider("blend", (v) => `${v.toFixed(2)} s`, view.setBlendSeconds);

  button.addEventListener("click", () => setPlaying(!playing));
  for (const [name, frames] of [["back", -1], ["forward", 1]] as const) {
    field<HTMLButtonElement>(name).addEventListener("click", () => {
      setPlaying(false);
      view.step(frames);
    });
  }
  for (const side of form.querySelectorAll<HTMLButtonElement>('button[name="side"]')) {
    side.addEventListener("click", () => view.setSide(side.value as Side));
  }

  creatureSelect.replaceChildren(...entries.map((e) => new Option(label(e.creature.name), e.id)));
  let current: { entry: Entry; motion: string } | undefined;
  /** The choice of the motion that is being left. */
  let leaving: HTMLElement | undefined;
  const choiceOf = (motion: string) =>
    motionChoices.querySelector<HTMLInputElement>(`input[value="${motion}"]`)!.parentElement!;

  // Replaced, not pushed: one step back leads to the list, however many motions were tried.
  const go = (creature: string, motion: string) => location.replace(`#/${creature}/${motion}`);

  field<HTMLButtonElement>("code").addEventListener("click", () => {
    if (current) actions.code(current.entry, current.motion);
  });
  glbButton.addEventListener("click", async () => {
    if (!current) return;
    glbButton.disabled = true;
    try {
      await actions.glb(current.entry);
    } finally {
      glbButton.disabled = false;
    }
  });

  form.addEventListener("change", (event) => {
    const target = event.target as HTMLInputElement | HTMLSelectElement;
    if (target.name === "show") view.setShow(target.value as Show);
    if (target === creatureSelect) go(target.value, Object.keys(entries.find((e) => e.id === target.value)!.motions)[0]!);
    if (target.name === "motion") go(creatureSelect.value, target.value);
  });
  form.addEventListener("submit", (event) => event.preventDefault());

  return {
    show(entry: Entry, motion: string) {
      if (entry !== current?.entry) {
        motionChoices.innerHTML = Object.entries(entry.motions)
          .map(([key, m]) => choice("motion", key, label(m.name)))
          .join("");
        leaving = undefined;
      } else if (motion !== current.motion) {
        leaving?.style.removeProperty("--on");
        leaving = choiceOf(current.motion);
      }
      current = { entry, motion };
      creatureSelect.value = entry.id;
      const chosen = choiceOf(motion);
      chosen.querySelector("input")!.checked = true;
      chosen.scrollIntoView({ block: "nearest", inline: "center" });
      view.show(entry, motion);
    },
    frame() {
      const clock = view.clock();
      const text = `${clock.time.toFixed(2)} / ${clock.seconds.toFixed(2)} s`;
      if (time.textContent !== text) time.textContent = text;
      if (!leaving || !current) return;
      const mixed = view.mixed();
      const chosen = choiceOf(current.motion);
      if (mixed < 1) {
        chosen.style.setProperty("--on", String(mixed));
        leaving.style.setProperty("--on", String(1 - mixed));
      } else {
        chosen.style.removeProperty("--on");
        leaving.style.removeProperty("--on");
        leaving = undefined;
      }
    },
  };
}
