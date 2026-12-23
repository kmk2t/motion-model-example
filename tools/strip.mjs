import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { chromium } from "playwright-core";
import { createServer } from "vite";

const FRAMES = 8;
/** Tabs drawing side by side. */
const PAGES = 4;
const ROWS = ["bones", "body"];
const CELL = { width: 400, height: 300 };
const VIEWS = ["side", "front", "top", "quarter"];

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    view: { type: "string", default: "side" },
    from: { type: "string" },
    to: { type: "string" },
  },
});
const part = values.from !== undefined || values.to !== undefined;
const [from, to] = [Number(values.from ?? 0), Number(values.to ?? 1)];
if (!(from >= 0 && from < to && to <= 1)) throw new Error("--from and --to take 0 to 1, from below to");
const [creature, motion] = positionals;
const views = values.view.split(",");
if (!views.every((v) => VIEWS.includes(v))) throw new Error(`--view takes ${VIEWS.join(", ")}`);
const root = fileURLToPath(new URL("..", import.meta.url));
const out = `${root}.artifacts/strips`;

const server = await createServer({ root, server: { port: 0 }, logLevel: "error" });
let browser;
try {
  await server.listen();
  const { creatures } = await server.ssrLoadModule("/src/creatures/index.ts");
  const wanted = creatures
    .filter((c) => !creature || c.id === creature)
    .flatMap((c) => Object.entries(c.motions).map(([id, m]) => ({ creature: c.id, id, loop: m.loop })))
    .filter((w) => !motion || w.id === motion)
    .flatMap((w) => views.map((view) => ({ ...w, view })));
  if (!wanted.length) throw new Error(`no motion matches ${creature ?? ""} ${motion ?? ""}`);

  browser = await chromium.launch({ args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const pages = await Promise.all(Array.from({ length: PAGES }, () => browser.newPage({ viewport: CELL })));
  const sheet = await browser.newPage({ viewport: { width: CELL.width * FRAMES, height: CELL.height * ROWS.length } });
  const errors = [];
  for (const page of pages) page.on("pageerror", (error) => errors.push(error.message));
  mkdirSync(out, { recursive: true });

  const drawCell = async (page, { creature, id, view, show, t }) => {
    const url = new URL(server.resolvedUrls.local[0]);
    url.search = new URLSearchParams({ t: String(t), view, show, ui: "0" }).toString();
    url.hash = `/${creature}/${id}`;
    await page.goto(url.href);
    await page.waitForSelector('body[data-still="ready"]');
    return `data:image/png;base64,${(await page.screenshot()).toString("base64")}`;
  };

  for (const w of wanted) {
    const wantedCells = ROWS.flatMap((show) =>
      Array.from({ length: FRAMES }, (_, i) => ({ ...w, show, t: from + ((to - from) * i) / (w.loop && !part ? FRAMES : FRAMES - 1) })),
    );
    const cells = [];
    await Promise.all(
      pages.map(async (page, first) => {
        for (let i = first; i < wantedCells.length; i += PAGES) cells[i] = await drawCell(page, wantedCells[i]);
      }),
    );
    await sheet.setContent(
      `<body style="margin:0;display:grid;grid-template-columns:repeat(${FRAMES},${CELL.width}px)">` +
        cells.map((src) => `<img src="${src}" width="${CELL.width}" height="${CELL.height}" alt="" />`).join("") +
        "</body>",
    );
    const name = `${w.creature}-${w.id}${w.view === "side" ? "" : `-${w.view}`}${part ? `-${from}-${to}` : ""}.png`;
    await sheet.screenshot({ path: `${out}/${name}` });
    console.log(`.artifacts/strips/${name}`);
  }
  if (errors.length) throw new Error(`page errors: ${[...new Set(errors)].join("; ")}`);
} finally {
  await browser?.close();
  await server.close();
}
