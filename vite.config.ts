import { defineConfig } from "vite";
import { bundleLicenses } from "./scripts/bundle-licenses.mjs";

export default defineConfig({
  // Relative, so the build works in any folder, such as /motion-model-example/ on GitHub Pages.
  base: "./",
  plugins: [bundleLicenses({ allowlist: "license-allowlist.json", root: import.meta.dirname })],
});
