// Render the picture books' cast sheet: one PNG per cast adapter, every
// emotion and option labelled, with hull / body / mouth / top overlays.
//
//   npm run book:cast              # all adapters -> out/books/_cast/<name>.png
//   npm run book:cast -- puff pip  # just these
//
// The composition is BookCastSheet (src/books/castsheet.tsx); frame N is
// CAST_ADAPTERS[N] (src/books/lib/cast/index.ts).

import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const want = new Set(process.argv.slice(2).filter((a) => !a.startsWith("--")));
const outDir = path.join(root, "out/books/_cast");
mkdirSync(outDir, { recursive: true });

// The adapter keys, in frame order (bundled for node, react/remotion external).
const cacheDir = path.join(root, "node_modules/.cache/books");
mkdirSync(cacheDir, { recursive: true });
const dataFile = path.join(cacheDir, "cast.mjs");
await build({
  entryPoints: [path.join(root, "src/books/lib/cast/index.ts")],
  bundle: true,
  platform: "node",
  format: "esm",
  packages: "external",
  outfile: dataFile,
  logLevel: "error",
});
const { CAST_ADAPTERS } = await import(pathToFileURL(dataFile).href + `?t=${Date.now()}`);
// The last two frames are the props demos (_props: day + night pages;
// _props2: kit 2's Ray / Volcano pages, smoke, shadows, ladybug, tints).
const keys = [...CAST_ADAPTERS.map(([k]) => k), "_props", "_props2"];
for (const k of want) if (!keys.includes(k)) throw new Error(`no cast adapter "${k}" (have: ${keys.join(", ")})`);

const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts"), onProgress: () => undefined });
const browser = await openBrowser("chrome");
const composition = await selectComposition({ serveUrl, id: "BookCastSheet", inputProps: {}, puppeteerInstance: browser });
for (const [i, key] of keys.entries()) {
  if (want.size && !want.has(key)) continue;
  const output = path.join(outDir, `${key}.png`);
  await renderStill({ composition, serveUrl, output, frame: i, imageFormat: "png", puppeteerInstance: browser, logLevel: "error" });
  console.log(path.relative(root, output));
}
await browser.close({ silent: true });
