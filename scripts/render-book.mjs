// Render a Little Big World picture book to still pages + book.json.
//
//   npm run book -- <slug>              # e.g. who-took-my-puddle
//   npm run book -- <slug> --pages 3,14 # just these pages (book.json still written)
//
// Output: out/books/<slug>/pNN.webp (+ book.json, + contact.png contact sheet).
// The composition is `Book<PascalSlug>` in src/Root.tsx; frame N is page N.
// book.json comes from the book's own page data (`bookJson()` in
// src/books/<slug>/book.tsx) — never hand-written — and its words are checked
// against src/books/<slug>/manuscript.md before anything renders.
//
// One browser for the whole run (the frame-grid.mjs pattern).

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith("--"));
if (!slug) {
  console.error("usage: npm run book -- <slug> [--pages 1,2,3]");
  process.exit(1);
}
const pagesArg = args.indexOf("--pages");
const only =
  pagesArg === -1 ? null : new Set(args[pagesArg + 1].split(",").map((s) => Number(s.trim())));

const compId = "Book" + slug.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("");
const bookDir = path.join(root, "src/books", slug);
const outDir = path.join(root, "out/books", slug);
mkdirSync(outDir, { recursive: true });

// --- 1. page data -> book.json (bundled for node, react/remotion external) ---
const cacheDir = path.join(root, "node_modules/.cache/books");
mkdirSync(cacheDir, { recursive: true });
const dataFile = path.join(cacheDir, `${slug}.mjs`);
await build({
  entryPoints: [path.join(bookDir, "book.tsx")],
  bundle: true,
  platform: "node",
  format: "esm",
  packages: "external",
  outfile: dataFile,
  logLevel: "error",
});
const mod = await import(pathToFileURL(dataFile).href + `?t=${Date.now()}`);
const json = mod.bookJson();

// --- 2. words check against the manuscript ---
checkAgainstManuscript(json, readFileSync(path.join(bookDir, "manuscript.md"), "utf8"));

writeFileSync(path.join(outDir, "book.json"), `${JSON.stringify(json, null, 2)}\n`);

// --- 3. render ---
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts"), onProgress: () => undefined });
const browser = await openBrowser("chrome");
const composition = await selectComposition({ serveUrl, id: compId, inputProps: {}, puppeteerInstance: browser });
if (composition.durationInFrames !== json.pages.length) {
  throw new Error(`${compId} has ${composition.durationInFrames} frames but book.json lists ${json.pages.length} pages`);
}
const { default: sharp } = await import("sharp");
const pngDir = path.join(cacheDir, `${slug}-png`);
mkdirSync(pngDir, { recursive: true });
const pngOf = (i) => path.join(pngDir, `p${String(i).padStart(2, "0")}.png`);
const warnings = [];
const started = Date.now();
let n = 0;
for (let i = 0; i < json.pages.length; i++) {
  if (only && !only.has(i)) continue;
  await renderStill({
    composition,
    serveUrl,
    // Remotion's webp has no quality knob, so render a lossless png into the
    // cache and let sharp write the webp at quality 90.
    output: pngOf(i),
    frame: i,
    imageFormat: "png",
    puppeteerInstance: browser,
    logLevel: "error",
    onBrowserLog: (log) => {
      if (log.text.includes("[book ")) warnings.push(log.text);
    },
  });
  await sharp(pngOf(i)).webp({ quality: 90 }).toFile(path.join(outDir, json.pages[i].file));
  n++;
  process.stdout.write(`\r${n} pages, ${Math.round((Date.now() - started) / 1000)}s`);
}
await browser.close({ silent: true });
process.stdout.write("\n");

// --- 4. contact sheet (not listed in book.json) ---
try {
  const cols = 8;
  const tw = 400;
  const th = 300;
  const gap = 12;
  const rows = Math.ceil(json.pages.length / cols);
  const tiles = await Promise.all(
    json.pages.map(async (p, i) => ({
      input: await sharp(path.join(outDir, p.file)).resize(tw, th).toBuffer(),
      left: gap + (i % cols) * (tw + gap),
      top: gap + Math.floor(i / cols) * (th + gap),
    })),
  );
  await sharp({
    create: {
      width: gap + cols * (tw + gap),
      height: gap + rows * (th + gap),
      channels: 3,
      background: "#5b6573",
    },
  })
    .composite(tiles)
    .png()
    .toFile(path.join(outDir, "contact.png"));
} catch (err) {
  console.warn(`contact sheet skipped: ${err.message}`);
}

for (const w of [...new Set(warnings)]) console.warn(`WARN ${w}`);
console.log(`done: ${n} pages -> ${path.relative(root, outDir)}/ (book.json, contact.png)`);

// -------------------------------------------------------------------------------

/**
 * The manuscript's page table is the source of truth for the words. Each row:
 * | # | staging | puddle | Words |, where Words is "SPEAKER: text / SPEAKER: text",
 * a bare sound word, or empty. Speaker labels are not printed.
 */
function checkAgainstManuscript(book, md) {
  const rows = new Map();
  for (const line of md.split("\n")) {
    const m = line.match(/^\|\s*(\d+)\s*\|(.*)\|\s*$/);
    if (!m) continue;
    const cells = m[2].split("|");
    rows.set(Number(m[1]), cells[cells.length - 1].trim());
  }
  const errors = [];
  if (rows.size !== book.pages.length) errors.push(`manuscript has ${rows.size} pages, book has ${book.pages.length}`);
  book.pages.forEach((p, i) => {
    const words = rows.get(i) ?? "";
    let want;
    if (p.kind !== "page") {
      want = [{ who: null, text: words }];
    } else {
      want = words
        ? words.split(" / ").map((part) => {
            const s = part.match(/^([A-Z]+):\s*(.*)$/);
            return s
              ? { who: s[1][0] + s[1].slice(1).toLowerCase(), text: s[2] }
              : { who: "Sound", text: part };
          })
        : [];
    }
    const got = p.kind === "page" ? p.lines : [{ who: null, text: p.text }];
    if (JSON.stringify(got) !== JSON.stringify(want)) {
      errors.push(`p${i}: book ${JSON.stringify(got)} != manuscript ${JSON.stringify(want)}`);
    }
  });
  if (errors.length) {
    console.error(`words differ from the manuscript:\n  ${errors.join("\n  ")}`);
    process.exit(1);
  }
  console.log(`words match the manuscript (${book.pages.length} pages)`);
}
