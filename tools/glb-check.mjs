// Exports a creature as GLB in the browser, reads it back with three's GLTFLoader
// and compares the animations and bones with what the creature has.
// usage: node tools/glb-check.mjs [creature]
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { createServer } from "vite";

const id = process.argv[2] ?? "rex";
const root = fileURLToPath(new URL("..", import.meta.url));
const motions = readdirSync(`${root}src/creatures/${id}/motions`)
  .filter((file) => file.endsWith(".ts"))
  .map((file) => file.slice(0, -".ts".length))
  .sort();

const server = await createServer({ root, server: { port: 0 }, logLevel: "error" });
let browser;
let ok = false;
try {
  await server.listen();
  browser = await chromium.launch({ args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage();
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(() => window.exportGlb);
  const found = await page.evaluate(async (creature) => {
    const buffer = await window.exportGlb(creature);
    return { ...(await window.readGlb(buffer)), bytes: buffer.byteLength, expectedBones: window.boneCount(creature) };
  }, id);
  console.log(JSON.stringify({ id, ...found, expectedAnimations: motions }));
  ok = JSON.stringify([...found.animations].sort()) === JSON.stringify(motions) && found.bones === found.expectedBones;
} finally {
  await browser?.close();
  await server.close();
}
console.log(ok ? "glb check passed" : "glb check FAILED");
process.exitCode = ok ? 0 : 1;
